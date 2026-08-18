-- Tokens de confirmação do consentimento do responsável (usuário menor).
-- Ver prisma/schema.prisma (model GuardianConsentToken) para o racional
-- completo, e docs/backlog.md item P0 "Gating de features para menor +
-- consentimento do responsável".
--
-- Escrita à mão, mesmo padrão da migration inicial (00000000000000_init) —
-- aplicada manualmente contra o Postgres local via `prisma migrate deploy`.

CREATE TABLE "guardian_consent_tokens" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guardian_consent_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "guardian_consent_tokens_token_hash_key" UNIQUE ("token_hash"),
    CONSTRAINT "guardian_consent_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE
);

CREATE INDEX "guardian_consent_tokens_user_id_idx" ON "guardian_consent_tokens"("user_id");

-- Row Level Security ----------------------------------------------------------
-- Mesmo modelo das outras tabelas de domínio (RLS ligado desde o primeiro
-- commit da tabela — ver "Row Level Security" em
-- prisma/migrations/00000000000000_init/migration.sql), mas aqui SEM
-- NENHUMA policy: esta tabela guarda tokens de segurança de uso único, não
-- um dado que o próprio usuário deveria conseguir ler de volta (ele nem
-- tem o hash, só o token cru, que não fica no banco). O client (front,
-- Supabase JS SDK) nunca precisa ler/escrever aqui diretamente — todo o
-- fluxo passa pelo backend:
--   - emissão de token: `POST /auth/signup` (via GuardianConsentService,
--     Prisma com a service role/role `postgres`, que ignora RLS);
--   - confirmação: `POST /guardian-consent/confirm`, endpoint público (sem
--     JWT de usuário — quem confirma é o responsável), também via Prisma
--     com a mesma role.
-- ENABLE ROW LEVEL SECURITY sem nenhuma policy = deny-all para qualquer
-- role que não tenha BYPASSRLS (ou seja, para anon/authenticated via
-- PostgREST, mesmo que algum dia ganhem GRANT por engano nesta tabela, a
-- ausência de policy já barra qualquer SELECT/INSERT/UPDATE/DELETE).

ALTER TABLE "guardian_consent_tokens" ENABLE ROW LEVEL SECURITY;

-- Grants de tabela --------------------------------------------------------
-- Deliberadamente SEM NENHUM GRANT para anon/authenticated (nem SELECT) —
-- ver comentário acima: nenhum client legítimo precisa ler token de
-- consentimento, nem o hash. Diferente de `sensitive_data`/`consents`
-- (GRANT SELECT explícito, porque o próprio usuário lê a própria linha via
-- GET /me indiretamente / RLS), aqui a ausência de GRANT é a política
-- correta, não um esquecimento — reforçada pela ausência de policy de RLS
-- acima (defesa em profundidade: mesmo um GRANT futuro por engano não
-- bastaria para vazar nada, porque não haveria policy que autorizasse a
-- leitura).
--
-- service_role ganha os grants de sempre, por completude/paridade com o
-- resto do schema (é `postgres`/service role, via Prisma, quem de fato lê
-- e escreve esta tabela hoje).
GRANT SELECT, INSERT, UPDATE, DELETE ON "guardian_consent_tokens" TO service_role;
