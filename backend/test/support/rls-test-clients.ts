import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

/**
 * Helpers para os testes de integração de RLS (backend/test/rls.integration-spec.ts).
 *
 * Importante: estes testes rodam contra o Postgres/Supabase local de
 * verdade (não mockado) — ver backend/README.md, seção "Testes de
 * integração (RLS)". O Postgres local é compartilhado entre worktrees/
 * agentes trabalhando em paralelo, então:
 *   - todo usuário criado aqui usa um e-mail prefixado com
 *     `agent2-rls-<cenário>-<random>@seufuturo.local` (nunca um e-mail fixo,
 *     para não colidir com outro agente rodando a mesma suíte ao mesmo tempo);
 *   - todo teste que cria usuário/dado é responsável por apagar no teardown
 *     (ver `deleteTestUser` / `TestUserPair.cleanup`).
 */

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Variável de ambiente ${name} não definida — configure backend/.env (ver backend/README.md) antes de rodar os testes de integração.`,
    );
  }
  return value;
}

export function supabaseUrl(): string {
  return requiredEnv('SUPABASE_URL');
}

export function anonKey(): string {
  return requiredEnv('SUPABASE_ANON_KEY');
}

/** Client com a service role key — ignora RLS, só para setup/teardown/asserts de controle. */
export function adminClient(): SupabaseClient {
  return createClient(supabaseUrl(), requiredEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/**
 * Client Postgres direto (role `postgres`, mesma role usada pelo Prisma do
 * backend em produção) — usado só para seedar `profiles`/`sensitive_data`/
 * `consents` nos testes (mesma forma que o backend cria essas linhas hoje,
 * via `ProfilesService`/`MeService`), nunca para fazer as asserções de RLS
 * em si (que precisam passar pelo PostgREST como um client real faria).
 */
export function testPrisma(): PrismaClient {
  return new PrismaClient();
}

/**
 * Client PostgREST autenticado como um usuário real (ou anônimo, se
 * `accessToken` for omitido) — é assim que qualquer client real (front-end
 * com Supabase JS SDK, ou uma chamada REST direta) bateria nas tabelas
 * protegidas por RLS. Usa a anon key como `apikey` (exigida pelo gateway
 * local) e o JWT do usuário como `Authorization`, replicando exatamente o
 * padrão descrito no comentário de RLS em
 * prisma/migrations/00000000000000_init/migration.sql.
 */
export function clientAs(accessToken?: string): SupabaseClient {
  return createClient(supabaseUrl(), anonKey(), {
    auth: { autoRefreshToken: false, persistSession: false },
    global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
  });
}

export interface TestUser {
  id: string;
  email: string;
  accessToken: string;
}

let userCounter = 0;

/**
 * Cria um usuário real no Supabase Auth local (Admin API, `email_confirm:
 * true` — não precisa fluxo de confirmação de e-mail) e faz login para obter
 * um access token de verdade, do jeito que o front real receberia.
 */
export async function createTestUser(scenario: string): Promise<TestUser> {
  userCounter += 1;
  const email = `agent2-rls-${scenario}-${Date.now()}-${process.pid}-${userCounter}@seufuturo.local`;
  const password = 'Sup3rSecret!123';

  const admin = adminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) {
    throw new Error(`Falha ao criar usuário de teste ${email}: ${error?.message}`);
  }

  const anon = clientAs();
  const { data: signIn, error: signInError } = await anon.auth.signInWithPassword({ email, password });
  if (signInError || !signIn.session) {
    throw new Error(`Falha ao logar usuário de teste ${email}: ${signInError?.message}`);
  }

  return { id: data.user.id, email, accessToken: signIn.session.access_token };
}

/**
 * Apaga o usuário via Admin API — o cascade de FK (`sensitive_data`/
 * `consents` → `profiles` → `auth.users`, todas `ON DELETE CASCADE`) limpa
 * o resto. Tolerante a usuário já apagado (idempotente), para não quebrar o
 * teardown se um teste já limpou o próprio dado.
 */
export async function deleteTestUser(userId: string): Promise<void> {
  const admin = adminClient();
  await admin.auth.admin.deleteUser(userId);
}

export interface SeedOptions {
  name?: string;
  birthDate?: Date;
  gender?: string;
}

/**
 * Cria `profiles`/`sensitive_data`/`consents` para um usuário de teste via
 * Prisma (role `postgres`, ignora RLS) — mesma forma que o backend cria
 * essas linhas em produção (`ProfilesService.ensureProfile`, `MeService`).
 */
export async function seedUserData(
  prisma: PrismaClient,
  userId: string,
  options: SeedOptions = {},
): Promise<void> {
  await prisma.profile.create({
    data: { id: userId, name: options.name ?? 'Usuário de teste' },
  });
  await prisma.sensitiveData.create({
    data: {
      userId,
      birthDate: options.birthDate ?? new Date('1990-01-01'),
      gender: options.gender ?? 'não informado',
    },
  });
  await prisma.consent.create({
    data: { userId, consentType: 'terms_of_use', version: 'v1' },
  });
}
