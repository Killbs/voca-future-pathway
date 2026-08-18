# Backend — Seu Futuro

NestJS + Prisma sobre Postgres/Supabase. Ver `docs/architecture.md` na raiz do repo para o racional completo das decisões de arquitetura.

## Escopo deste corte

Auth real: signup, login/logout/sessão via Supabase, perfil (`GET/PATCH /me`), consentimentos (`POST /me/consents`), exclusão de conta (`DELETE /me`), e gating de features sensíveis para usuário menor de idade + consentimento do responsável (`POST /guardian-consent/confirm` — ver docs/architecture.md, seção "Gating de features para menor + consentimento do responsável", para o racional completo).

## Setup local (passo a passo — nada disso foi provisionado automaticamente)

Este código foi escrito sem Docker nem Supabase CLI disponíveis no ambiente onde foi implementado. Para rodar de ponta a ponta:

1. **Instale Docker Desktop** (necessário para o Supabase local).
2. **Instale a Supabase CLI**: `npm install -g supabase` (ou veja https://supabase.com/docs/guides/cli).
3. Na raiz do repo, rode `supabase init` (se ainda não houver `supabase/` configurado) e `supabase start`. Isso sobe Postgres + Auth + Studio localmente e imprime as chaves (`anon key`, `service_role key`, `DATABASE_URL`, JWKS URL).
4. Copie `backend/.env.example` para `backend/.env` e preencha com os valores impressos pelo `supabase start`.
5. Instale as dependências: `cd backend && npm install`.
6. Gere o client Prisma: `npm run prisma:generate`.
7. Aplique a migration inicial (schema + RLS): `npm run prisma:migrate`, ou aplique manualmente `prisma/migrations/00000000000000_init/migration.sql` via `supabase db execute` / `psql`, já que ela foi escrita à mão (sem Postgres disponível para gerar via `prisma migrate dev`). **Antes de aplicar em qualquer ambiente com dado real, rode `npx prisma validate` e revise o SQL manualmente.**
8. `npm run start:dev` — API sobe em `http://localhost:3001`, Swagger em `/docs`.

## Para produção inicial (antes de AWS)

- Crie um projeto no [Supabase Cloud](https://supabase.com) (região São Paulo / `sa-east-1`).
- Aponte as mesmas variáveis de ambiente para os valores do projeto Cloud.
- Deploy do backend em Railway/Render/Fly.io (Docker) — não AWS ainda, ver `docs/architecture.md`.

## O que NÃO está implementado neste corte (deliberado)

- MFA (a seção correspondente no front foi escondida, não implementada).
- Reverificação de e-mail (troca de e-mail via `PersonalDataSection` fica como TODO explícito no front).
- Endpoint dedicado para editar CPF/nascimento/gênero (`sensitive_data`) — hoje só é lido via `GET /me` (como `isMinor`), não há `PATCH` para esses campos neste corte.
- Migração de achievements/mascotId/hobbies do mock.
- Infraestrutura AWS definitiva.

## Testes

`npm test` — cobre reconciliação de perfil órfão (signup parcialmente falho), cálculo de `isMinor` sempre derivado (nunca lido de coluna armazenada), exclusão de conta, rejeição de token ausente/inválido/expirado pelo guard JWT, obrigatoriedade condicional de `guardianEmail` no signup de menor, emissão/confirmação/expiração/reuso de token de consentimento do responsável (`GuardianConsentService`), e `RequiresGuardianConsentGuard`. Unitário, com Prisma e o client Supabase mockados — não prova RLS/GRANT (um mock não sabe o que é uma policy ou um grant do Postgres).

### Testes de integração (RLS)

`npm run test:integration` — suíte separada (`test/rls.integration-spec.ts` + `test/guardian-consent.integration-spec.ts`), deliberadamente fora de `npm test`/`src/**/*.spec.ts`, que prova de verdade as policies de RLS/GRANTs descritas em `prisma/migrations/00000000000000_init/migration.sql` (`profiles`, `sensitive_data`, `consents`) e em `prisma/migrations/20260817120000_guardian_consent_tokens/migration.sql` (`guardian_consent_tokens`). O segundo arquivo também exercita `GuardianConsentService` de ponta a ponta contra o Postgres real (emissão de token, confirmação, expiração forçada no banco, reuso), e confirma que `guardian_consent_tokens` não é acessível via PostgREST por `anon`/`authenticated` (deny-all por ausência de GRANT/policy).

**Por que uma suíte separada, e por que não passa pelo Prisma do backend**: o `PrismaService` conecta como a role `postgres` (via `DATABASE_URL`), que tem `BYPASSRLS` — é assim que o backend faz operações privilegiadas (signup, `DELETE /me`), mas por isso não serve para testar RLS. Em vez disso, a suíte autentica como um usuário real e bate direto no PostgREST do Supabase (`SUPABASE_URL/rest/v1/...`, via `@supabase/supabase-js`, headers `apikey: <anon key>` + `Authorization: Bearer <jwt do usuário>`) — é exatamente assim que o front (Supabase JS SDK) ou qualquer client real consultaria essas tabelas, e é o role `authenticated`/`anon` do Postgres, que respeita RLS.

**Pré-requisitos**:
1. Supabase local rodando (`supabase start` na raiz do repo, ou os containers já estarem no ar — ver `docs/architecture.md`).
2. Migration aplicada no Postgres local (schema + RLS + grants — ver seção "Row Level Security" e "Grants de tabela" em `prisma/migrations/00000000000000_init/migration.sql`).
3. `backend/.env` preenchido (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL` apontando para o Postgres local).

**Rodar**: `npm run test:integration`.

**O que a suíte cobre** (dois usuários reais criados via Admin API, `email_confirm: true`, e-mails prefixados `agent2-rls-<cenário>-<random>@seufuturo.local` para não colidir com outros agentes/worktrees rodando contra o mesmo Postgres compartilhado):
- usuário A lê a própria linha em `profiles`/`sensitive_data`/`consents` (inclusive `SELECT` sem filtro — RLS filtra por conta própria, não é convenção de query);
- usuário A não lê a linha do usuário B nessas três tabelas (array vazio, não erro — é assim que RLS funciona: filtra silenciosamente);
- usuário A não consegue `INSERT`/`DELETE` em `profiles` nem `INSERT` em `consents`;
- um `UPDATE` de A filtrado pela linha de B não afeta nada (RLS filtra a `USING` clause, mesmo A tendo `GRANT UPDATE` — não é bloqueio por falta de permissão de tabela);
- usuário A não consegue `UPDATE` em `sensitive_data`, nem na própria linha;
- um client sem sessão de usuário (chave anônima, sem JWT de login) não lê nada nas três tabelas;
- caminho feliz de escrita: A consegue `UPDATE` no próprio `profiles` (única escrita direta permitida ao client por policy).

**Teardown**: cada teste que cria usuário via Admin API apaga no `afterAll` (`deleteTestUser`, que via cascade de FK limpa `profiles`/`sensitive_data`/`consents`) — importante porque o Postgres local pode ser compartilhado com outro agente trabalhando em paralelo na mesma tarefa.

**Bug real encontrado e corrigido escrevendo esta suíte**: RLS por si só não bastava — Postgres primeiro checa os `GRANT`s de tabela e só depois aplica as policies de RLS. Como a migration foi aplicada manualmente conectando como a role `postgres` (via `DATABASE_URL`), e não como `supabase_admin` (que tem `ALTER DEFAULT PRIVILEGES` já configurado na imagem base do Supabase para `anon`/`authenticated`/`service_role`), as tabelas ficaram sem nenhum `GRANT` de `SELECT`/`INSERT`/`UPDATE`/`DELETE` para essas roles — `authenticated` levava "permission denied" mesmo tentando ler a própria linha, e a policy de RLS nunca chegava a ser avaliada. Corrigido com `GRANT`s explícitos no fim da migration (ver comentário "Grants de tabela" no SQL), replicados manualmente no Postgres local compartilhado desta sessão. Se você aplicar esta migration do zero em outro ambiente, os `GRANT`s já fazem parte do arquivo.
