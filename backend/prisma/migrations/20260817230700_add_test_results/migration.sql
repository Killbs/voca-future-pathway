-- Migration: test_results (persistência do resultado do teste vocacional) + RLS.
--
-- Escrita à mão pelo mesmo motivo documentado na migration inicial
-- (00000000000000_init): `prisma migrate dev` valida a migration rodando-a
-- num shadow database descartável, e esse shadow database não tem o schema
-- `auth` (só existe no Postgres gerenciado pelo Supabase) — a validação
-- quebra na FK herdada `profiles -> auth.users`. Diferente da migration
-- inicial, desta vez havia Postgres local disponível: este SQL foi aplicado
-- de verdade via `prisma db execute` contra o Supabase local e conferido com
-- `prisma migrate status` (ver backend/README.md e docs/architecture.md).

-- test_results ------------------------------------------------------------

CREATE TABLE "test_results" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "result_type_id" INTEGER NOT NULL,
    "answers" INTEGER[] NOT NULL,
    "completed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "test_results_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "test_results_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE
);

CREATE INDEX "test_results_user_id_completed_at_idx" ON "test_results"("user_id", "completed_at");

-- Row Level Security --------------------------------------------------------
-- Mesmo modelo das outras tabelas de domínio (ver 00000000000000_init):
-- client só lê a própria linha; grava só o backend (service role).

ALTER TABLE "test_results" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "test_results_select_own" ON "test_results"
    FOR SELECT USING (auth.uid() = user_id);
-- Sem policy de INSERT/UPDATE/DELETE para o client: resultado de teste só é
-- gravado pelo backend (POST /me/test-result), nunca diretamente pelo front.

-- GRANTs de nível de tabela ---------------------------------------------------
-- RLS por si só não basta: sem GRANT explícito, os roles `authenticated`/
-- `service_role` não têm nenhum privilégio de DML na tabela (o Postgres nega
-- antes mesmo de avaliar as policies de RLS) quando a tabela é criada pelo
-- role usado nas migrations (`postgres`), diferente do comportamento default
-- quando criada via `supabase_admin`. Confirmado comparando os GRANTs reais
-- de `profiles`/`consents` (que já funcionam) com os de `test_results` antes
-- deste bloco — validado contra o Postgres local (ver backend/README.md).
GRANT SELECT ON "test_results" TO "authenticated";
GRANT SELECT, INSERT, UPDATE, DELETE ON "test_results" TO "service_role";
