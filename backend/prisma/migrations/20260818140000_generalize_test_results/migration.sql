-- Migration: generaliza test_results para suportar mais de um tipo de teste
-- vocacional (base para Eneagrama v2 "endurecido" e RIASEC, implementados em
-- paralelo por outros agentes — ver docs/architecture.md, seção
-- "Generalização de test_results").
--
-- Escrita à mão pelo mesmo motivo documentado nas migrations anteriores
-- (00000000000000_init, 20260817230700_add_test_results): `prisma migrate
-- dev` valida rodando num shadow database descartável sem o schema `auth`
-- do Supabase, então a validação quebraria na FK herdada
-- `profiles -> auth.users`. Aplicada de verdade via `prisma db execute`
-- contra o Supabase local e conferida com `prisma migrate status`.
--
-- Aditiva e não-destrutiva por design:
--   - `test_type`/`algorithm_version` entram com DEFAULT, então toda linha
--     existente (Eneagrama v1) fica corretamente rotulada sem backfill
--     manual.
--   - `result_type_id` vira opcional (RIASEC não usa; Eneagrama v2 com
--     empate real no topo também pode não ter um único vencedor) — nenhuma
--     linha existente muda de forma, já que todas já tinham um valor.
--   - `answers` ganha DEFAULT '{}' em vez de virar nullable (Postgres não
--     tem "array opcional" de forma limpa via Prisma) — não afeta nenhuma
--     linha existente, que já tinha o array de respostas.
--   - `result_payload` é uma coluna nova (JSONB, nullable) — não existia
--     antes, não pode conflitar com nada.
--
-- RLS/GRANT: nenhuma policy nem GRANT é tocado aqui — linhas novas (de
-- qualquer testType) continuam cobertas pelo GRANT de tabela já existente
-- (`GRANT SELECT ON "test_results" TO "authenticated"`, sem coluna
-- específica — ver 20260817230700_add_test_results/migration.sql), já que
-- esse GRANT nunca foi por coluna. Confirmado contra o Postgres real após
-- aplicar (ver backend/README.md), não só por leitura do SQL.

ALTER TABLE "test_results"
    ADD COLUMN "test_type" TEXT NOT NULL DEFAULT 'enneagram',
    ADD COLUMN "algorithm_version" TEXT NOT NULL DEFAULT 'v1',
    ADD COLUMN "result_payload" JSONB,
    ALTER COLUMN "result_type_id" DROP NOT NULL,
    ALTER COLUMN "answers" SET DEFAULT '{}';
