import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Client Supabase com a service role key — ignora RLS. Só deve ser usado
 * pelo backend, nunca exposto ao front. Cobre as operações privilegiadas
 * decididas em docs/architecture.md: criação de usuário no signup,
 * reconciliação de perfil órfão, e exclusão de conta (DELETE /me).
 */
@Injectable()
export class SupabaseAdminService {
  readonly client: SupabaseClient;

  constructor(config: ConfigService) {
    this.client = createClient(
      config.getOrThrow<string>('SUPABASE_URL'),
      config.getOrThrow<string>('SUPABASE_SERVICE_ROLE_KEY'),
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
  }
}
