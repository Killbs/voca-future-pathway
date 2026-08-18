-- Migration: simulation_sessions + simulation_messages (Simulador de Carreira
-- com IA) + RLS + GRANTs.
--
-- Escrita à mão, mesmo padrão/motivo documentado nas migrations anteriores
-- (00000000000000_init, 20260817230700_add_test_results): `prisma migrate
-- dev` roda num shadow database sem o schema `auth` do Supabase, então a FK
-- herdada `profiles -> auth.users` quebra a validação. Aplicada de verdade
-- via `prisma db execute` / `prisma migrate deploy` contra o Supabase local
-- e conferida com `prisma migrate status` + consulta direta a
-- `information_schema.role_table_grants` (ver backend/README.md).

-- simulation_sessions -------------------------------------------------------

CREATE TABLE "simulation_sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "profession_key" TEXT NOT NULL DEFAULT 'dev_software',
    "status" TEXT NOT NULL DEFAULT 'ongoing',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ended_at" TIMESTAMP(3),

    CONSTRAINT "simulation_sessions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "simulation_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE
);

CREATE INDEX "simulation_sessions_user_id_started_at_idx" ON "simulation_sessions"("user_id", "started_at");

-- simulation_messages ---------------------------------------------------

CREATE TABLE "simulation_messages" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "session_id" UUID NOT NULL,
    "role" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "turn_number" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "simulation_messages_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "simulation_messages_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "simulation_sessions"("id") ON DELETE CASCADE
);

CREATE INDEX "simulation_messages_session_id_turn_number_idx" ON "simulation_messages"("session_id", "turn_number");

-- Row Level Security ----------------------------------------------------------
-- Mesmo modelo de test_results: client (front, via PostgREST/Supabase JS SDK)
-- só LÊ a própria linha; toda escrita passa pelo backend (Prisma com a role
-- `postgres`/service role, que ignora RLS via BYPASSRLS). Sem policy de
-- INSERT/UPDATE/DELETE para `authenticated` — o front nunca grava sessão ou
-- mensagem de simulação diretamente.

ALTER TABLE "simulation_sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "simulation_messages" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "simulation_sessions_select_own" ON "simulation_sessions"
    FOR SELECT USING (auth.uid() = user_id);

-- simulation_messages não tem user_id próprio (pertence a uma sessão) — a
-- policy sobe até simulation_sessions pra confirmar dono via subquery,
-- mesmo padrão de "dado filho" sem coluna de dono direta.
CREATE POLICY "simulation_messages_select_own" ON "simulation_messages"
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM "simulation_sessions" s
            WHERE s.id = simulation_messages.session_id
              AND s.user_id = auth.uid()
        )
    );

-- GRANTs de nível de tabela ---------------------------------------------------
-- Mesmo motivo/bug já documentado em 20260817230700_add_test_results: sem
-- GRANT explícito aqui, `authenticated`/`service_role` não têm nenhum
-- privilégio de DML nestas tabelas (criadas pela role `postgres` via
-- migration manual, não por `supabase_admin`) — o Postgres nega antes mesmo
-- de avaliar as policies de RLS acima.
--
-- `authenticated` recebe só SELECT (nunca INSERT/UPDATE/DELETE — escrita só
-- via service role/backend, ver SimulatorService). `anon` não recebe GRANT
-- nenhum: usuário deslogado nunca lista/lê sessão de simulação de ninguém.
GRANT SELECT ON "simulation_sessions" TO "authenticated";
GRANT SELECT ON "simulation_messages" TO "authenticated";

GRANT SELECT, INSERT, UPDATE, DELETE ON "simulation_sessions", "simulation_messages" TO "service_role";
