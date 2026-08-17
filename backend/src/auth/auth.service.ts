import { BadRequestException, Injectable, Logger } from '@nestjs/common';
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
   * Cria o usuário no Supabase Auth e garante a linha em `profiles`, além de
   * gravar `birth_date` (sensitive_data) e o consentimento LGPD (consents).
   * Não há transação entre Supabase Auth e o Postgres do domínio (decisão
   * consciente — ver docs/architecture.md): se qualquer escrita pós-Auth
   * falhar aqui, o usuário de auth já existe e fica registrado via log
   * estruturado; profile é reconciliado preguiçosamente no próximo GET /me
   * (birth_date/consent não têm reconciliação — o dado só existe no DTO
   * deste request — por isso a falha é logada com severidade de erro).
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
      email_confirm: false,
    });

    if (error || !data.user) {
      this.logger.warn(JSON.stringify({ event: 'signup_failed', email: dto.email, error: error?.message }));
      throw new BadRequestException(error?.message ?? 'Não foi possível criar o usuário.');
    }

    try {
      await this.profiles.ensureProfile(data.user.id, { name: dto.name });
    } catch (profileError) {
      // Não desfaz o usuário de auth — a reconciliação preguiçosa no GET /me
      // resolve isso na próxima leitura, conforme decidido na arquitetura.
      this.logger.error(
        JSON.stringify({ event: 'profile_creation_failed_post_signup', userId: data.user.id }),
        profileError instanceof Error ? profileError.stack : undefined,
      );
    }

    try {
      await this.profiles.upsertSensitiveData(data.user.id, { birthDate: new Date(dto.birthDate) });
    } catch (sensitiveDataError) {
      this.logger.error(
        JSON.stringify({ event: 'sensitive_data_write_failed_post_signup', userId: data.user.id }),
        sensitiveDataError instanceof Error ? sensitiveDataError.stack : undefined,
      );
    }

    try {
      await Promise.all(
        SIGNUP_REQUIRED_CONSENT_TYPES.map((consentType) =>
          this.profiles.recordConsent(data.user.id, {
            consentType,
            version: CURRENT_CONSENT_VERSION,
            ipAddress,
          }),
        ),
      );
    } catch (consentError) {
      this.logger.error(
        JSON.stringify({ event: 'consent_write_failed_post_signup', userId: data.user.id }),
        consentError instanceof Error ? consentError.stack : undefined,
      );
    }

    this.logger.log(JSON.stringify({ event: 'signup_succeeded', userId: data.user.id }));

    return { userId: data.user.id, email: data.user.email };
  }
}
