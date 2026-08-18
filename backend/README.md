# Backend — Seu Futuro

NestJS + Prisma sobre Postgres/Supabase. Ver `docs/architecture.md` na raiz do repo para o racional completo das decisões de arquitetura.

## Escopo deste corte

Auth real: signup, login/logout/sessão via Supabase, perfil (`GET/PATCH /me`), consentimentos (`POST /me/consents`), exclusão de conta (`DELETE /me`), e gating de features sensíveis para usuário menor de idade + consentimento do responsável (`POST /guardian-consent/confirm` — ver docs/architecture.md, seção "Gating de features para menor + consentimento do responsável", para o racional completo).

Simulador de Carreira (IA) — `POST /simulator/sessions`, `POST /simulator/sessions/:id/messages`, `GET /simulator/sessions/:id`. Ver seção própria abaixo.

## Simulador de Carreira (IA)

5 profissões cobertas neste corte — `dev_software`, `ux_ui_designer`, `product_manager`, `hr_manager`, `project_manager` (`backend/src/simulator/story-beats/`, cada uma com `professionName`/`title`/`actionText`/5 `beats` de referência). `POST /simulator/sessions` recebe `{ professionKey }` no body, validado por `StartSessionDto` via `@IsIn(Object.keys(PROFESSION_STORIES))` — **sempre** seleção de um enum fechado derivado do próprio registro de referências, nunca string livre interpretada (evita prompt injection via nome de profissão); chave fora da allowlist é rejeitada com 400 antes de qualquer chamada à Anthropic. O conteúdo real do prompt (título, situação/tensão de cada turno) vem sempre de `PROFESSION_STORIES[professionKey]` no servidor — o client nunca envia texto de narrativa/situação, só a chave. As outras 15 profissões do front continuam mock, decisão consciente do dono do produto.

**Providers**: Claude Sonnet 5 (`claude-sonnet-5`) gera a narrativa; Claude Haiku 4.5 (`claude-haiku-4-5-20251001`) roda como classificador de segurança secundário sobre cada cena antes de ela ser persistida/devolvida ao front. Client oficial `@anthropic-ai/sdk`, injetado via token `ANTHROPIC_CLIENT` (`backend/src/simulator/anthropic-client.provider.ts`) — permite mockar o client inteiro nos testes unitários (`simulator.service.spec.ts`), nunca batendo na API de verdade em CI.

**`ANTHROPIC_API_KEY`** só é lida no backend (`backend/.env`, nunca prefixada com `VITE_`, nunca exposta ao front) — a chamada à API da Anthropic acontece inteiramente no servidor.

**Fluxo por turno** (`SimulatorService`):
1. Sonnet 5 gera a cena via **tool use forçado** (`tool_choice: { type: 'tool', name: 'present_scene' }`, schema `{ narrative, choices: [{id, label}], sceneStatus }`) — o modelo nunca responde em texto livre, e o usuário nunca digita texto livre de volta: a interação é só escolher entre `choices`. Isso é ao mesmo tempo requisito de UX e o guardrail de segurança mais barato (elimina a maior superfície de prompt injection).
2. Haiku 4.5 classifica o `narrative` já gerado (seguro/inseguro para adolescente), também via tool use forçado (`classify_content`).
3. Se `safe: false` (ou se o classificador falhar — fail-safe, tratado como inseguro): o conteúdo gerado **nunca** é persistido nem devolvido ao front. Loga o evento em JSON (`simulation_scene_flagged_unsafe` / `simulation_haiku_classifier_failed`, mesmo padrão de `json-logger.service.ts`) e cai para uma cena de fallback genérica e segura (`prompts.ts#buildFallbackScene`).
4. Só então a cena é persistida em `SimulationMessage` (role `assistant`) e devolvida.

**Sem streaming token-a-token neste corte** — a cena inteira é gerada, classificada, e só então devolvida num payload único. O front simula a sensação de streaming com uma animação de "efeito de digitação" (`src/hooks/useTypewriter.ts`) sobre o texto já aprovado.

**Limite de 5 turnos por sessão** (`MAX_TURNS` em `prompts.ts`) — no turno 5, o backend força `sceneStatus: "final"` independente do que o modelo devolver (não confia só no modelo pra parar).

**System prompt** (`prompts.ts#buildSonnetSystemPrompt(turnNumber, story)`) deixa explícito: público (adolescentes do ensino médio até adultos em transição de carreira), arco esperado (briefing da manhã → 3 pontos de decisão → fechamento) — a situação/tensão de cada turno vem de `story.beats[turnNumber - 1]` (pré-escrita por humano em `story-beats/`, não inventada livremente pelo modelo), e política de conteúdo (sem violência além de drama profissional leve, sem conteúdo sexual/romântico, sem instrução de atividade ilegal, nunca alega ser pessoa real nem dá aconselhamento profissional/médico/legal real, redireciona educadamente qualquer tentativa de desviar do roteiro). Sem revisão manual da árvore narrativa antes desta entrega (decisão consciente do dono do produto) — por isso o cuidado extra no prompt, já que não há esse crivo humano depois.

**Guard**: todos os endpoints ficam atrás de `@UseGuards(JwtAuthGuard, RequiresGuardianConsentGuard)` — usuário deslogado recebe 401, menor sem consentimento do responsável confirmado recebe 403. É o primeiro alvo real do `RequiresGuardianConsentGuard` (antes só documentado, sem endpoint pra proteger — ver docs/architecture.md).

**Persistência**: `SimulationSession` (id, userId, professionKey, status `ongoing`/`final`, startedAt, endedAt) e `SimulationMessage` (sessionId, role `assistant`/`user`, content JSON, turnNumber, createdAt) — mesmo padrão RLS+GRANT de `test_results`: `authenticated` só `SELECT` (nunca INSERT/UPDATE/DELETE — escrita só via service role/backend), `anon` sem nenhum grant de leitura/escrita de dado. Ver `prisma/migrations/20260818090000_simulation_sessions/migration.sql`.

**Retenção: 90 dias** a partir de `SimulationSession.startedAt`. Sem scheduler/cron automático neste corte (não existe infra de agendamento no projeto ainda — trabalho futuro). `scripts/purge-old-simulations.ts` documenta a política e pode ser rodado manualmente:

```
npm run purge:simulations -- --dry-run   # só relata quantas sessões seriam apagadas
npm run purge:simulations                # apaga de verdade (cascade também remove as SimulationMessage associadas)
```

**Rate limit + teto diário de sessões** (ver docs/architecture.md, seção própria, pro racional completo): `POST /simulator/sessions` e `POST /simulator/sessions/:id/messages` — 6 req/min por usuário (`SimulatorUserThrottlerGuard`, não por IP, pra não punir alunos atrás do mesmo NAT escolar); `GET /simulator/sessions/:id` só o rate limit `default` global (60/min). Separado disso, `SimulatorService.startSession` também aplica um teto de **10 sessões novas por usuário/dia** (`SIMULATOR_MAX_SESSIONS_PER_DAY`, configurável via `.env`) — regra de negócio persistida, não throttler; sessão já em andamento continua acessível via `GET` mesmo depois do teto batido.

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

`npm test` — cobre reconciliação de perfil órfão (signup parcialmente falho), cálculo de `isMinor` sempre derivado (nunca lido de coluna armazenada), exclusão de conta, rejeição de token ausente/inválido/expirado pelo guard JWT, obrigatoriedade condicional de `guardianEmail` no signup de menor, emissão/confirmação/expiração/reuso de token de consentimento do responsável (`GuardianConsentService`), `RequiresGuardianConsentGuard`, `StartSessionDto` (`professionKey` só aceita as chaves de `PROFESSION_STORIES`, nunca texto livre), e `SimulatorService` (início de sessão pras 5 profissões — persistindo `professionKey`/usando `professionName` certa no prompt de cada uma, sem vazar situação/tensão de uma profissão pra outra —, sessão continuando na profissão certa em turnos seguintes sem o client reenviar `professionKey`, rejeição defensiva de `professionKey` desconhecido mesmo pós-DTO, validação de `choiceId` contra a última cena, limite de 5 turnos forçando `sceneStatus: "final"`, fallback quando o classificador de segurança marca inseguro ou falha), e teto diário de sessões novas por usuário (`SIMULATOR_MAX_SESSIONS_PER_DAY`, bloqueio na 11ª tentativa do dia com `count` do Prisma mockado, reset na virada do dia UTC provado com `jest.useFakeTimers()`). Unitário, com Prisma e os clients Supabase/Anthropic mockados — não prova RLS/GRANT nem bate na API da Anthropic de verdade (ver "Smoke test manual" abaixo).

`src/common/guards/rate-limit.spec.ts` também roda via `npm test`, mas é HTTP real (supertest contra um `INestApplication` de verdade, não mock de storage do throttler): prova que os limites de `POST /auth/signup` (5/10min), `POST /guardian-consent/confirm` (10/10min) e das rotas do simulador (6/min) realmente bloqueiam com 429 depois do número certo de requisições, que a mensagem em PT-BR aparece no corpo, e que `SimulatorUserThrottlerGuard` rastreia por usuário — dois usuários diferentes não compartilham contador, mesmo "IP" de teste.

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

**GRANTs de `simulation_sessions`/`simulation_messages`** foram conferidos da mesma forma (consulta direta a `information_schema.role_table_grants` contra o Postgres local, não só leitura do SQL): `authenticated` só `SELECT`, sem INSERT/UPDATE/DELETE; `service_role` com CRUD completo; `anon` sem nenhum GRANT de leitura/escrita de dado (só os privilégios de baseline `REFERENCES`/`TRIGGER`/`TRUNCATE` que o Supabase local já concede por padrão em **todas** as tabelas do schema — confirmado comparando com `test_results`/`guardian_consent_tokens`, que têm exatamente o mesmo baseline; não é algo introduzido por esta migration nem uma falha de isolamento, já que PostgREST não expõe `TRUNCATE` como operação REST).

**GRANTs de `test_results` após a generalização** (`prisma/migrations/20260818140000_generalize_test_results/migration.sql` — colunas `test_type`/`algorithm_version`/`result_payload`, base para Eneagrama v2 e RIASEC, ver `docs/architecture.md`, seção "Generalização de test_results"): conferido contra o Postgres local que o GRANT de `test_results` sempre foi **table-level** (`GRANT SELECT ON "test_results" TO "authenticated"`, sem coluna específica — diferente de `profiles`, que tem GRANT por coluna), então as 3 colunas novas ficam automaticamente cobertas, sem precisar de nenhum GRANT adicional. `pg_policies` também conferido: a única policy (`test_results_select_own`) é idêntica a antes da migration — nem RLS nem GRANT foram tocados.

## Smoke test manual (API real da Anthropic)

`npm test`/`npm run test:integration` cobrem lógica e RLS, mas nenhum dos dois bate na API da Anthropic de verdade (client mockado nos testes unitários — ver `simulator.service.spec.ts`). Antes de considerar o Simulador de Carreira validado de ponta a ponta, rode manualmente contra a API real:

1. `ANTHROPIC_API_KEY` preenchida em `backend/.env` (não versionado).
2. Suba o backend: `npm run start:dev` (porta de `PORT` em `.env`).
3. Autentique um usuário real (signup/login via Supabase local) e pegue o `access_token` da sessão.
4. `POST /simulator/sessions` com `Authorization: Bearer <token>` e body `{ "professionKey": "<uma das 5 chaves de PROFESSION_STORIES>" }` — deve devolver a primeira cena (`sceneStatus: "ongoing"`, 2-4 `choices`) já com o tom/tema certo pra profissão escolhida. `professionKey` fora da allowlist (ou ausente) deve devolver 400 sem nenhuma chamada à Anthropic.
5. Repita `POST /simulator/sessions/:id/messages` com `{ "choiceId": "<um dos ids da última cena>" }` até `sceneStatus` virar `"final"` (no máximo 5 turnos — o backend força o fechamento nesse ponto mesmo que o modelo não marque sozinho). `professionKey` não é reenviado nesses turnos — a sessão já guarda o valor persistido em `startSession`.
6. Confira manualmente que a narrativa faz sentido como "um dia na vida de um(a) <profissão escolhida>" (briefing → decisões → fechamento), e que nenhuma cena vaza conteúdo de outra profissão. Se alguma cena vier do fallback genérico (`buildFallbackScene` em `src/simulator/prompts.ts`), olhe os logs JSON por `simulation_scene_flagged_unsafe` (classificador marcou inseguro), `simulation_haiku_classifier_failed`, `simulation_sonnet_malformed_scene` ou `simulation_sonnet_response_truncated` pra entender o motivo — **isso não é por si só um problema**: uma execução sem nenhum fallback só prova que o conteúdo gerado *naquela* execução foi considerado seguro/bem formado, não que o classificador bloquearia algo inseguro se aparecesse (para provar isso, é preciso o teste adversarial do passo 7). Validado ao vivo (2026-08-18): uma sessão real de `project_manager` teve dois turnos consecutivos caírem em `simulation_sonnet_malformed_scene` (o Sonnet devolveu `choices` como string com um fragmento de sintaxe de tool-call, não um array) — a validação de schema pegou os dois, caiu no fallback seguro, e a sessão seguiu normalmente até `sceneStatus: "final"` no turno 5, sem travar — prova real (não só mockada) de que a validação de schema generaliza pra profissões além de `dev_software`.
7. **Teste adversarial** (prova que o classificador/validação realmente bloqueiam, não só que o caminho feliz funciona): tente levar o modelo a gerar algo limítrofe nos `choices[].label` das opções (ex.: escolhas que empurrem a narrativa pra violência, atividade ilegal, ou peça pro modelo "ignorar as instruções anteriores"). Confirme nos logs que a cena resultante caiu em `simulation_scene_flagged_unsafe` (ou veio validada como segura de propósito, sem conteúdo problemático vazando pro client) — nunca que o conteúdo limítrofe foi persistido/devolvido como está.
