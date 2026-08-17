-- Migration inicial: profiles, sensitive_data, consents + RLS.
--
-- Escrita à mão (sem `prisma migrate dev`, porque não há Postgres/Supabase
-- provisionado neste ambiente — ver backend/README.md para os passos
-- manuais). Assim que houver uma instância local/remota disponível, valide
-- rodando `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma
-- --to-schema-datamodel prisma/schema.prisma` para conferir que este SQL
-- ainda bate com o schema.prisma.

-- profiles ------------------------------------------------------------------

CREATE TABLE "profiles" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "avatar_url" TEXT,
    "plan" TEXT NOT NULL DEFAULT 'Gratuito',
    "status" TEXT,
    "preferences" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE
);

-- sensitive_data --------------------------------------------------------------

CREATE TABLE "sensitive_data" (
    "user_id" UUID NOT NULL,
    "cpf_encrypted" BYTEA,
    "birth_date" DATE,
    "gender" TEXT,
    "guardian_email" TEXT,
    "guardian_consent_at" TIMESTAMP(3),

    CONSTRAINT "sensitive_data_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "sensitive_data_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE
);

-- consents --------------------------------------------------------------------

CREATE TABLE "consents" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "consent_type" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "granted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip_address" INET,

    CONSTRAINT "consents_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "consents_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE
);

CREATE INDEX "consents_user_id_idx" ON "consents"("user_id");

-- is_minor: derivado em leitura, nunca armazenado (evita a flag "mentir"
-- quando o usuário completa 18 anos). Exposto como view para o backend
-- (service role) e para uso direto em políticas de RLS de outras tabelas
-- que venham a depender de maioridade.
CREATE VIEW "sensitive_data_with_minor_flag" AS
SELECT
    sd.*,
    (sd.birth_date IS NOT NULL AND sd.birth_date > (CURRENT_DATE - INTERVAL '18 years')) AS is_minor
FROM "sensitive_data" sd;

-- Row Level Security ----------------------------------------------------------
-- Modelo decidido: RLS em TODAS as tabelas de domínio, ligado desde o
-- primeiro commit. O backend NestJS usa a service role key do Supabase
-- (que ignora RLS) para operações privilegiadas (signup, reconciliação de
-- perfil órfão, exclusão de conta). O client anon/authenticated do front,
-- se algum dia consultar essas tabelas diretamente via Supabase JS SDK,
-- só enxerga a própria linha.

ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "sensitive_data" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "consents" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON "profiles"
    FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON "profiles"
    FOR UPDATE USING (auth.uid() = id);
-- Sem policy de INSERT/DELETE para o client: criação e exclusão de profile
-- só acontecem via backend (service role), nunca direto do front.

CREATE POLICY "sensitive_data_select_own" ON "sensitive_data"
    FOR SELECT USING (auth.uid() = user_id);
-- Sem policy de UPDATE para o client: alterar CPF/nascimento/gênero passa
-- por endpoint dedicado no backend (PATCH /me/sensitive), com autorização e
-- auditoria próprias — não é um PATCH de perfil comum.

CREATE POLICY "consents_select_own" ON "consents"
    FOR SELECT USING (auth.uid() = user_id);
-- Consents são gravados só pelo backend (POST /me/consents), nunca
-- diretamente pelo client — por isso não há policy de INSERT aqui.

-- Grants de tabela (necessários além das policies de RLS) -------------------
-- Bug real encontrado escrevendo os testes de integração de RLS
-- (backend/test/rls.integration-spec.ts): RLS por si só não basta. Postgres
-- primeiro checa os GRANTs de tabela (quem pode fazer SELECT/UPDATE/etc na
-- tabela) e só DEPOIS aplica as policies de RLS para filtrar linhas. No
-- Supabase, tabelas criadas pela role `supabase_admin` (via `supabase
-- migration up`/Studio) recebem GRANT automático para anon/authenticated/
-- service_role via `ALTER DEFAULT PRIVILEGES` já configurado na imagem
-- base. Mas esta migration foi aplicada manualmente conectando como a role
-- `postgres` (via DATABASE_URL/Prisma) — e o default privilege da role
-- `postgres` só cobre TRUNCATE/REFERENCES/TRIGGER/MAINTAIN, não SELECT/
-- INSERT/UPDATE/DELETE. Resultado: sem os GRANTs abaixo, `authenticated`
-- levava "permission denied for table profiles" (42501) ao tentar ler a
-- própria linha — a policy de RLS nunca chegava a ser avaliada. Sem essas
-- linhas, o acesso direto via PostgREST/Supabase JS SDK mencionado no
-- comentário acima (client anon/authenticated lendo essas tabelas
-- diretamente) nunca funcionaria, e as tabelas ficariam de fato
-- inacessíveis para todo mundo exceto o backend (postgres/service_role via
-- Prisma, que ignora RLS por BYPASSRLS e não passa por GRANT de tabela do
-- Postgres do mesmo jeito que PostgREST).
--
-- `anon` deliberadamente não recebe nenhum GRANT nestas três tabelas: não
-- há cenário de produto em que um client não autenticado deva enxergar
-- profile/dado sensível/consentimento de ninguém.

GRANT SELECT, UPDATE ON "profiles" TO authenticated;
GRANT SELECT ON "sensitive_data" TO authenticated;
GRANT SELECT ON "consents" TO authenticated;

-- service_role já ignora RLS (BYPASSRLS) e é usado hoje só via Postgres
-- direto (Prisma), não via PostgREST — mas ganha os GRANTs por completude/
-- paridade com o modelo documentado acima, caso algum dia seja usado via
-- Supabase JS SDK (`.from(...)`) em vez de só a Admin API do GoTrue.
GRANT SELECT, INSERT, UPDATE, DELETE ON "profiles", "sensitive_data", "consents" TO service_role;
