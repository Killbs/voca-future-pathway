-- Migration: índice composto (user_id, test_type, completed_at) em
-- test_results — suporta a query "último resultado por tipo"
-- (`MeService.getLatestTestResult`, filtra por user_id+test_type, ordena
-- por completed_at desc), que passou a ser o caminho comum depois que
-- test_results ganhou mais de um testType (ver
-- 20260818140000_generalize_test_results e docs/architecture.md, seção
-- "Generalização de test_results").
--
-- Em migration separada (em vez de incluída em
-- 20260818140000_generalize_test_results) porque aquela migration já havia
-- sido aplicada de verdade contra o Postgres local compartilhado antes
-- desta correção — editar um migration.sql já aplicado causaria drift de
-- checksum (`prisma migrate status` passaria a acusar "migration modified
-- after being applied"). Escrita à mão pelo mesmo motivo documentado nas
-- migrations anteriores (shadow database sem o schema `auth` do Supabase).
--
-- Não mexe em RLS/GRANT — só adiciona um índice.

CREATE INDEX "test_results_user_id_test_type_completed_at_idx"
    ON "test_results"("user_id", "test_type", "completed_at");
