import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SignupDto } from './dto/signup.dto';
import { CURRENT_CONSENT_VERSION, SIGNUP_REQUIRED_CONSENT_TYPES } from '../me/dto/create-consent.dto';
import { isMinorFromBirthDate } from '../common/age';
import { GuardianConsentService } from '../guardian-consent/guardian-consent.service';

/**
 * Base do link de confirmação de consentimento do responsável, montado
 * como `${FRONTEND_BASE_URL}/consentimento-responsavel?token=...` (ver
 * `src/pages/GuardianConsentPage.tsx` no front). Default aponta pro
 * servidor de dev do Vite (`vite.config.ts`, porta 8080) — configure
 * `FRONTEND_BASE_URL` no `.env` para qualquer outro ambiente.
 */
const DEFAULT_FRONTEND_BASE_URL = 'http://localhost:8080';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly supabaseAdmin: SupabaseAdminService,
    private readonly profiles: ProfilesService,
    private readonly guardianConsent: GuardianConsentService,
  ) {}

  /**
   * Cria o usuário no Supabase Auth e, numa única transação, grava
   * `profiles` + `sensitive_data.birth_date` + `consents` (LGPD).
   *
   * Diferente da reconciliação preguiçosa usada em outros pontos do domínio
   * (ver docs/architecture.md), aqui não toleramos escrita parcial: não há
   * como reconciliar birth_date/consent depois, porque o dado só existe
   * neste request. Se a transação falhar, desfazemos o usuário recém-criado
   * no Supabase Auth (seguro — ainda não existe sessão/JWT emitido pra ele
   * nesse ponto) e devolvemos 5xx, em vez de 201 com dado faltando.
   *
   * `email_confirm: true` porque o ambiente atual não tem infra de e-mail
   * real (Supabase local não envia e-mail de confirmação via Admin API) —
   * sem isso, todo usuário cadastrado ficaria permanentemente incapaz de
   * logar.
   */
  async signup(dto: SignupDto, ipAddress?: string | null) {
    if (dto.acceptedTerms !== true) {
      throw new BadRequestException(
        'É necessário aceitar os Termos de Uso e a Política de Privacidade para se cadastrar.',
      );
    }

    const { data, error } = await this.supabaseAdmin.client.auth.admin.createUser({
      email: dto.email,
      password: dto.password,
      email_confirm: true,
    });

    if (error || !data.user) {
      this.logger.warn(JSON.stringify({ event: 'signup_failed', email: dto.email, error: error?.message }));
      throw new BadRequestException(error?.message ?? 'Não foi possível criar o usuário.');
    }

    const birthDate = new Date(dto.birthDate);
    const isMinor = isMinorFromBirthDate(birthDate);

    try {
      await this.profiles.createProfileWithConsents(data.user.id, {
        name: dto.name,
        birthDate,
        guardianEmail: dto.guardianEmail,
        consents: SIGNUP_REQUIRED_CONSENT_TYPES.map((consentType) => ({
          consentType,
          version: CURRENT_CONSENT_VERSION,
          ipAddress,
        })),
      });
    } catch (domainError) {
      this.logger.error(
        JSON.stringify({ event: 'signup_domain_write_failed', userId: data.user.id }),
        domainError instanceof Error ? domainError.stack : undefined,
      );

      const { error: deleteError } = await this.supabaseAdmin.client.auth.admin.deleteUser(data.user.id);
      if (deleteError) {
        this.logger.error(
          JSON.stringify({
            event: 'signup_compensation_delete_failed',
            userId: data.user.id,
            error: deleteError.message,
          }),
        );
      }

      throw new InternalServerErrorException('Não foi possível concluir o cadastro. Tente novamente.');
    }

    this.logger.log(JSON.stringify({ event: 'signup_succeeded', userId: data.user.id, isMinor }));

    if (!isMinor) {
      return { userId: data.user.id, email: data.user.email };
    }

    // Menor de idade: profile/sensitive_data(guardian_email)/consents já
    // estão gravados e commitados nesse ponto — uma falha aqui não desfaz
    // o signup (diferente do try/catch acima). O pior caso é o responsável
    // não receber o link agora; não há endpoint de reenvio neste corte
    // (fora de escopo — ver docs/architecture.md).
    try {
      const { token, expiresAt } = await this.guardianConsent.issueToken(data.user.id);
      const baseUrl = process.env.FRONTEND_BASE_URL ?? DEFAULT_FRONTEND_BASE_URL;
      const confirmUrl = `${baseUrl}/consentimento-responsavel?token=${encodeURIComponent(token)}`;

      // FURO TEMPORÁRIO, documentado (mesmo padrão já aceito no projeto
      // para a confirmação de e-mail do próprio usuário — ver
      // docs/architecture.md): sem provedor de e-mail transacional
      // configurado, o link de consentimento do responsável é devolvido
      // aqui na resposta da API E logado em JSON. NÃO deixe isso chegar a
      // um client de produção sem essa ressalva — é só um substituto de
      // "enviar e-mail de verdade" até existir infra de e-mail real.
      this.logger.warn(
        JSON.stringify({
          event: 'guardian_consent_link_issued_no_email_infra',
          userId: data.user.id,
          guardianEmail: dto.guardianEmail,
          confirmUrl,
          expiresAt,
        }),
      );

      return {
        userId: data.user.id,
        email: data.user.email,
        guardianConsent: { required: true as const, confirmUrl, expiresAt: expiresAt.toISOString() },
      };
    } catch (tokenError) {
      this.logger.error(
        JSON.stringify({ event: 'guardian_consent_token_issue_failed', userId: data.user.id }),
        tokenError instanceof Error ? tokenError.stack : undefined,
      );

      return {
        userId: data.user.id,
        email: data.user.email,
        guardianConsent: { required: true as const, confirmUrl: null, expiresAt: null },
      };
    }
  }
}
