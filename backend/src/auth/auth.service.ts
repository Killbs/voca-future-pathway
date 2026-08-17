import { BadRequestException, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SignupDto } from './dto/signup.dto';
import { CURRENT_CONSENT_VERSION, SIGNUP_REQUIRED_CONSENT_TYPES } from '../me/dto/create-consent.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly supabaseAdmin: SupabaseAdminService,
    private readonly profiles: ProfilesService,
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

    try {
      await this.profiles.createProfileWithConsents(data.user.id, {
        name: dto.name,
        birthDate: new Date(dto.birthDate),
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

    this.logger.log(JSON.stringify({ event: 'signup_succeeded', userId: data.user.id }));

    return { userId: data.user.id, email: data.user.email };
  }
}
