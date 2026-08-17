import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { SupabaseAdminService } from './supabase-admin.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SignupDto } from './dto/signup.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly supabaseAdmin: SupabaseAdminService,
    private readonly profiles: ProfilesService,
  ) {}

  /**
   * Cria o usuário no Supabase Auth e garante a linha em `profiles`.
   * Não há transação entre os dois sistemas (decisão consciente — ver
   * docs/architecture.md): se a criação do profile falhar aqui, o usuário
   * de auth fica sem profile até o próximo GET /me, que reconcilia sozinho.
   */
  async signup(dto: SignupDto) {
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

    this.logger.log(JSON.stringify({ event: 'signup_succeeded', userId: data.user.id }));

    return { userId: data.user.id, email: data.user.email };
  }
}
