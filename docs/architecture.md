# Seu Futuro — Arquitetura e Stack

## Stack técnica
- Frontend: React + Vite + TypeScript + shadcn-ui + Tailwind CSS (projeto originado no Lovable)
- Backend: a definir
- Banco de dados: PostgreSQL (temporário)
- Infra: local inicialmente, depois AWS

## Código e repositório
- Caminho local: `C:\Users\kayub\OneDrive\Documentos\Projetos\SeuFuturo`
- Repositório GitHub: https://github.com/Killbs/voca-future-pathway

## Decisões pendentes
- Estratégia de infraestrutura AWS (definitiva, para quando a plataforma sair do estágio inicial)

## Auth e base de plataforma (validado por architect + tech-lead em 2026-08-16)

**Backend**: Node.js + TypeScript + NestJS, Prisma como ORM sobre PostgreSQL.
- Motivo: TS compartilhado com o front reduz atrito num time pequeno; NestJS dá estrutura (módulos/DI/guards) que o backlog exige desde cedo; Prisma dá migrations versionadas (auditoria LGPD).
- Reversível com baixo custo — é código atrás de uma API HTTP.

**Autenticação**: Supabase (Auth + Postgres gerenciado), região São Paulo (`sa-east-1`).
- Não construir do zero (hash de senha, MFA, rate limiting são caros e arriscados pra um time pequeno com dados de menores de idade envolvidos).
- Front usa o SDK do Supabase direto para login/signup/logout; o NestJS só valida o JWT (via `@nestjs/passport`) e cuida do domínio do produto (perfil, testes, relatórios).
- Decisão mais "pegajosa" da arquitetura: trocar de IdP depois de haver usuários reais exige forçar reset de senha em todo mundo.
- **Modelo de imposição de acesso: RLS em todas as tabelas desde o início**, com o backend Nest usando a service role key para operações privilegiadas. Sem RLS, dados em `sensitive_data` ficam legíveis por qualquer usuário autenticado mesmo estando em tabela separada.
- Falha parcial no signup: para o `profile` "comum" (fora do fluxo de signup, ex. algum outro caminho futuro que precise dele), continua valendo a **reconciliação preguiçosa no `GET /me`** (cria o perfil que faltar). Mas dentro do próprio `POST /auth/signup`, `profile` + `sensitive_data.birth_date` + `consents` são gravados numa única transação Postgres (`ProfilesService.createProfileWithConsents`) — revisão pós-implementação (2026-08-17) apontou que birth_date/consent não têm como ser reconciliados depois (o dado só existe no request de signup), então uma falha parcial ali perderia prova de consentimento LGPD ou zeraria a proteção a menores silenciosamente. Se a transação falhar, o usuário recém-criado no Supabase Auth é desfeito (`admin.deleteUser`, seguro porque ainda não há sessão/JWT emitido) e o cliente recebe 5xx — nunca 201 com dado faltando.
- `admin.createUser` usa `email_confirm: true`: o Supabase local (e o ambiente atual, sem infra de e-mail real) não dispara e-mail de confirmação via Admin API, então `email_confirm: false` deixaria todo usuário cadastrado permanentemente incapaz de logar (`email_not_confirmed`). Reavaliar quando houver um provedor de e-mail transacional configurado.

**Modelagem de dados**:
- `auth.users` — gerido pelo Supabase, não modelado por nós.
- `public.profiles` (1:1 com `auth.users.id`) — nome, avatar, plano, status. Ganha uma coluna **`preferences` (JSONB catch-all)** para os campos que hoje as 6 telas de Settings já gravam via `updateUser()` sem ter coluna própria (acessibilidade, notificações, dados profissionais, tema etc.) — evita quebra silenciosa nesse primeiro corte; migrar para colunas próprias fica para quando cada feature virar prioridade no backlog.
- `public.sensitive_data` — CPF cifrado, `birth_date`, `gender`, `is_minor` (**derivado em tempo de leitura, não armazenado** — evita a flag "mentir" quando o usuário faz 18 anos), `guardian_email`/`guardian_consent_at`. Isolada de `profiles` por minimização de dados; acesso protegido por RLS.
- `public.consents` — `consent_type`, `version`, `granted_at`, `ip_address`. Não existe hoje em nenhuma forma; necessária para provar consentimento LGPD depois.
- **CPF sai do cadastro inicial** — hoje é coletado sem finalidade real ("usado para validações acadêmicas" não corresponde a nenhuma feature existente). Coletar só quando uma feature concreta precisar.
- **Menores de idade**: permitir cadastro, restringir features até consentimento do responsável (bloquear no signup mataria o funil da persona principal — estudante de ensino médio). Verificação do e-mail do responsável é "esforço razoável", não garantia — tratar como padrão jurídico, não solução de engenharia.

**API**: REST + OpenAPI (`@nestjs/swagger`), consumido via `@tanstack/react-query` (já instalado, hoje sem nenhuma query real). Não tRPC (exigiria monorepo, overhead que não se paga agora) nem GraphQL (resolve um problema de over/under-fetching que o produto não tem ainda).

**Integração com o front**: `useAuth()` mantém a mesma assinatura pública (`isAuthenticated`, `user`, `login`, `logout`, `updateUser`) — só a implementação interna do `AuthContext` muda, para minimizar o raio de impacto (confirmado no código: só 2 arquivos chamam `login`/`logout` diretamente). `ProtectedRoute` ganha um terceiro estado de loading (hoje a leitura de `isAuthenticated` é síncrona via localStorage; com backend real a validação de sessão é assíncrona — isso também corrige um bug existente: F5 em `/dashboard` hoje pode redirecionar para `/login` antes da hidratação). `login(email)` vira `login(email, password)`. React Router continua com `Routes`/`Route` puro — não migrar para data-router junto com a troca de auth.

**Escopo do primeiro corte de auth**: signup, login, logout, sessão, recuperação de senha, verificação de e-mail (praticamente de graça no Supabase). MFA fica fora do escopo por ora.

**Duas telas que hoje mentem para o usuário — decidido**:
- Exclusão de conta (`AccountDeletionSection.tsx`): hoje mostra "conta excluída" sem apagar nada, apesar de a própria UI prometer conformidade LGPD. **Implementar `DELETE /me` de verdade neste corte** (direito de eliminação, LGPD Art. 18).
- 2FA / sessões ativas (`PrivacySecuritySection.tsx`): hoje é hardcoded (sessões fixas, toggle só dispara toast). **Esconder a seção até haver implementação real.**

**Testes**: projeto hoje não tem vitest/jest/playwright configurado, apesar do `CLAUDE.md` exigir testes funcionais e não funcionais por padrão. Setup de testes entra neste corte, priorizando os cenários de auth (expiração de sessão, refresh, fluxo de menor, perfil órfão).

**Infraestrutura**:
- Local: Supabase CLI local (`supabase start`, Postgres+Auth+Studio via Docker) + NestJS local.
- Produção inicial: Supabase Cloud (região São Paulo) + backend em Railway/Render/Fly.io — deliberadamente não AWS ainda, para não colocar VPC/RDS/ECS/IAM no caminho crítico antes de ter usuários reais.
- Backend containerizado (Docker) desde o início, para que a migração futura para AWS (ECS/Fargate/App Runner) seja troca de plataforma de deploy, não reescrita.

**Estimativa**: ~3-4 semanas de um dev para este corte completo (auth real + RLS + testes + as duas telas corrigidas), consistente com a estimativa anterior de "base de plataforma".

Arquivos de front que serão tocados: `src/contexts/AuthContext.tsx`, `src/hooks/useAuth.ts`, `src/components/auth/ProtectedRoute.tsx`, `src/pages/LoginPage.tsx`, e as 6 telas de Settings (`PersonalDataSection`, `ProfessionalDataSection`, `AccessibilitySettingsSection`, `NotificationSettingsSection`, `JourneyPreferencesSection`, `AccountDeletionSection`, `PrivacySecuritySection`).

## Gating de features para menor + consentimento do responsável (implementado em 2026-08-17)

Fecha o gap P0 "Gating de features para menor + consentimento do responsável" de `docs/backlog.md`. Decisão de produto (dada, não tomada por engenharia): usuário menor de idade sem consentimento do responsável confirmado tem **só as features sensíveis bloqueadas** — simulador de carreira com IA e mentorias/comunidades (contato com adulto desconhecido). Cadastro, teste vocacional e relatório básico continuam liberados, para preservar o funil da persona principal (estudante de ensino médio).

**Captura do e-mail do responsável**: `SignupDto.guardianEmail` é opcional, mas obrigatório (`ValidateIf` + `IsEmail`, 400 se ausente/inválido) quando `birthDate` indica menor de idade. A regra de maioridade (`birth_date > CURRENT_DATE - INTERVAL '18 years'`, a mesma da view `sensitive_data_with_minor_flag`) está **duplicada** em `backend/src/common/age.ts` (`isMinorFromBirthDate`) porque o backend precisa decidir se o campo é obrigatório antes de qualquer escrita no Postgres — a view só existe do lado do banco. Se a regra de maioridade mudar, atualize os dois lugares. `guardianEmail` é persistido em `sensitive_data.guardian_email` dentro da mesma transação que já grava `birth_date`/`consents` (`ProfilesService.createProfileWithConsents`) — não há um segundo caminho de escrita para esse dado.

**Mecanismo de consentimento**: nova tabela `guardian_consent_tokens` (model `GuardianConsentToken`, migration `20260817120000_guardian_consent_tokens`) — token aleatório (`crypto.randomBytes(32)`, base64url) gerado por `GuardianConsentService.issueToken`, mas só o **hash SHA-256** é persistido (nunca o token cru). Expira em 7 dias (`GUARDIAN_CONSENT_TOKEN_TTL_MS`) e é de uso único: `GuardianConsentService.confirm` faz `UPDATE ... WHERE token_hash = ? AND used_at IS NULL AND expires_at > now()` dentro de uma transação — a condição do `WHERE` garante atomicidade sem precisar de `SELECT ... FOR UPDATE` explícito. Confirmação grava `sensitive_data.guardian_consent_at = now()`.

`guardian_consent_tokens` tem RLS ligado **sem nenhuma policy** e **sem nenhum GRANT** para `anon`/`authenticated` (deny-all por design, verificado contra o Postgres local via PostgREST em `test/guardian-consent.integration-spec.ts`) — nenhum client legítimo precisa ler/escrever token de consentimento diretamente; todo o fluxo passa pelo backend (Prisma, service role). Isso é deliberado, não um esquecimento — ver comentário na migration.

Endpoint público (sem `JwtAuthGuard`) `POST /guardian-consent/confirm` — quem confirma é o responsável clicando no link, não o titular da conta (sem sessão/JWT nesse fluxo).

**Sem infra de e-mail real** (mesma limitação já documentada acima para confirmação de e-mail do próprio usuário): `POST /auth/signup` devolve `guardianConsent.confirmUrl`/`expiresAt` na resposta quando o titular é menor, e loga o link em JSON (`guardian_consent_link_issued_no_email_infra`). Furo temporário documentado — não expor em produção sem provedor de e-mail transacional configurado. Base do link vem de `FRONTEND_BASE_URL` (default `http://localhost:8080`, porta do `npm run dev` do front).

**Enforcement**:
- Backend: `RequiresGuardianConsentGuard` (`backend/src/common/guards/requires-guardian-consent.guard.ts`) nega 403 quando `isMinor && !guardianConsentAt`, lendo a mesma view `sensitive_data_with_minor_flag` usada por `MeService.getMe`. Primeiro alvo real desde 2026-08-18: os 3 endpoints de `SimulatorController` (`POST /simulator/sessions`, `POST /simulator/sessions/:id/messages`, `GET /simulator/sessions/:id`) ficam atrás de `@UseGuards(JwtAuthGuard, RequiresGuardianConsentGuard)` — ver seção "Simulador de carreira (IA)" abaixo. Mentorias/comunidades continuam sem endpoint real no backend (mock no front).
- Front (onde o bloqueio de verdade acontece hoje): `<RequiresGuardianConsent>` (`src/components/auth/RequiresGuardianConsent.tsx`, análogo a `ProtectedRoute`) envolve as rotas `/simulador`, `/dashboard/simulador`, `/dashboard/simulador/:professionKey/:sessionId?` e `/dashboard/mentorias` (`src/App.tsx`) — bloqueia acesso direto por URL, não só o menu. Usuário deslogado ou adulto nunca é afetado; usuário menor com consentimento confirmado é liberado normalmente.

## Simulador de carreira (IA) — implementado em 2026-08-18, generalizado pra 5 profissões em 2026-08-18

Fecha o item P1 "Simulador de carreira (com IA)" de `docs/backlog.md`. Cobre 5 profissões: Dev de Software, Designer UX/UI, Gerente de Produto, Gestor(a) de RH e Gerente de Projetos (`backend/src/simulator/story-beats/` — cada uma com `professionKey`, `professionName` e 5 "beats" de situação/tensão pré-escritos por turno, usados pelo Sonnet 5 pra elaborar a cena em vez de inventar a situação do zero). As outras 15 profissões do front (`src/components/sections/simulator/ProfessionCards.tsx`) continuam mock, sem ação — fora de escopo.

`POST /simulator/sessions` recebe `professionKey` do client, mas continua sendo seleção de um enum fechado, nunca texto livre interpretado: `StartSessionDto.professionKey` é validado via `@IsIn(Object.keys(PROFESSION_STORIES))` (deriva o enum do próprio registro do servidor, sem duplicar a lista) — `professionKey` fora das 5 chaves (incluindo tentativas de prototype pollution via `__proto__`/`constructor`/`toString`, já testadas em revisão) recebe 400 antes de qualquer chamada à Anthropic. O conteúdo real do prompt (título, beats, situação, tensão) sempre vem do registro do servidor; o client nunca envia texto de narrativa. `submitChoice` relê `professionKey` da sessão persistida no banco — o client não precisa reenviá-lo nos turnos seguintes.

**Providers**: Claude Sonnet 5 (`claude-sonnet-5`) gera a narrativa; Claude Haiku 4.5 (`claude-haiku-4-5-20251001`) roda como classificador de segurança secundário. Client oficial `@anthropic-ai/sdk`, injetado via token `ANTHROPIC_CLIENT` (`backend/src/simulator/anthropic-client.provider.ts`), permitindo mockar o client inteiro nos testes unitários — nenhum teste automatizado bate na API de verdade (custo/flakiness), só o smoke test manual documentado em `backend/README.md`.

**Interação por escolha, nunca texto livre**: o modelo é forçado a responder via tool use (`tool_choice: { type: 'tool', name: 'present_scene' }`, schema `{ narrative, choices: [{id, label}], sceneStatus }`) — o usuário nunca digita texto pro modelo interpretar, só escolhe entre as `choices` retornadas. É ao mesmo tempo requisito de UX e o guardrail de segurança mais barato (elimina a maior superfície de prompt injection). `SimulatorController.submitChoice` valida `choiceId` contra as opções realmente oferecidas na última cena antes de aceitar.

**Validação de schema em runtime** (`backend/src/simulator/scene-validation.ts#parseSceneToolInput`): o `input` que a tool devolve é JSON gerado pelo modelo, não algo que o TypeScript garante em compile time — um cast cego já causou um bug real numa sessão adversarial (`choices` devolvido como string em vez de array, `sceneStatus` ausente por resposta truncada), que travava a sessão permanentemente (front sem `sceneStatus` válido pra renderizar; backend quebrando no turno seguinte com `TypeError: choices.find is not a function`). Corrigido validando o shape completo antes de aceitar a cena — schema inválido, ou `response.stop_reason === 'max_tokens'` (resposta truncada), são tratados como falha de geração e caem no mesmo fallback seguro usado pelo classificador.

**Classificador de segurança cobre a cena inteira, não só a narrativa**: `SimulatorService.buildClassifierInput` concatena `narrative` + todos os `choices[].label` antes de mandar pro Haiku — os labels também são texto gerado pelo modelo, renderizados como botão pro usuário e realimentados no histórico da conversa, então precisam do mesmo crivo do narrative (classificar só o narrative deixava metade do conteúdo visível ao usuário sem checagem nenhuma — bug real encontrado por revisão independente). Se `safe: false` (ou se a chamada ao classificador falhar — fail-safe, tratado como inseguro), a cena gerada NUNCA é persistida/devolvida: cai para `buildFallbackScene` (cena genérica e segura) e loga o evento em JSON (`simulation_scene_flagged_unsafe` / `simulation_haiku_classifier_failed`).

**Sem streaming token-a-token neste corte**: a cena inteira é gerada, validada e classificada no backend antes de ser devolvida num payload único. O front (`src/hooks/useTypewriter.ts`) simula a sensação de streaming com uma animação de "efeito de digitação" sobre o texto já aprovado — nunca expõe conteúdo não moderado.

**Limite de 5 turnos por sessão** (`MAX_TURNS` em `backend/src/simulator/prompts.ts`): no turno 5 o backend força `sceneStatus: "final"` independente do que o modelo devolver — não confia só no modelo pra encerrar.

**System prompt** (`prompts.ts#buildSonnetSystemPrompt`) explicita público (adolescentes do ensino médio até adultos em transição de carreira), arco esperado (briefing da manhã → 3 pontos de decisão → fechamento, tema: sprint/bug crítico/code review/deploy/reunião de equipe) e política de conteúdo (sem violência além de drama profissional leve, sem conteúdo sexual/romântico, sem instrução de atividade ilegal, nunca alega ser pessoa real nem dá aconselhamento profissional/médico/legal real, redireciona educadamente qualquer tentativa de desviar do roteiro). Sem revisão manual da árvore narrativa antes desta entrega (decisão consciente do dono do produto) — por isso o cuidado extra no prompt e a dupla camada (classificador + fallback), já que não há esse crivo humano depois.

**Persistência**: `SimulationSession` (id, userId, professionKey, status `ongoing`/`final`, startedAt, endedAt) e `SimulationMessage` (sessionId, role `assistant`/`user`, content JSONB, turnNumber, createdAt) — `prisma/migrations/20260818090000_simulation_sessions/migration.sql`. Mesmo padrão RLS+GRANT de `test_results`: `authenticated` só `SELECT` (nunca INSERT/UPDATE/DELETE — escrita só via service role/backend), `anon` sem GRANT de leitura/escrita de dado. Confirmado com testes de integração reais (`backend/test/rls.integration-spec.ts`), não só leitura do SQL.

**Retenção: 90 dias** a partir de `SimulationSession.startedAt`. Sem scheduler/cron automático neste corte (não existe infra de agendamento no projeto ainda) — `backend/scripts/purge-old-simulations.ts` documenta a política e pode ser rodado manualmente (`npm run purge:simulations -- --dry-run` / sem a flag para aplicar de verdade). Virar automático é trabalho futuro.

**Guard**: os 3 endpoints ficam atrás de `@UseGuards(JwtAuthGuard, RequiresGuardianConsentGuard)` — usuário deslogado recebe 401, menor sem consentimento do responsável confirmado recebe 403. Primeiro alvo real do `RequiresGuardianConsentGuard` (antes só documentado, sem endpoint pra proteger).

## CI (GitHub Actions) — implementado em 2026-08-18

`.github/workflows/ci.yml`, 2 jobs, rodando em todo PR e push para `main`:

- **`fast-checks`** (obrigatório desde já, assim que branch protection for configurada — passo manual de admin, fora de escopo desta tarefa): lint + `npm test` do front (Vitest, raiz) e lint + `npm test` do backend (Jest unitário, `backend/`, Prisma/Supabase/Anthropic mockados). Sem rede/Docker/segredo, ~1-2 min. **Nota**: hoje `npm run lint` falha tanto no front (`src/components/settings/AccessibilitySettingsSection.tsx`, `src/components/ui/command.tsx`/`textarea.tsx`, `tailwind.config.ts`) quanto no backend (`any` em `auth.service.spec.ts`/`me.service.spec.ts`) — débito pré-existente em `main`, não introduzido por esta tarefa (fora de escopo mexer em código de aplicação). O job vai falhar assim que existir branch protection até esse débito ser resolvido; registrado aqui pra não ser surpresa.
- **`integration`** (não-bloqueante nesta primeira versão — `continue-on-error` no job inteiro; promover a obrigatório é decisão de produto para depois): sobe Supabase local **enxuto** via Supabase CLI (`supabase start -x realtime,storage-api,imgproxy,mailpit,studio,edge-runtime,postgres-meta,logflare,vector` — mantém só `db`+`auth`(gotrue)+`rest`(postgrest)+`kong`), exporta as credenciais geradas localmente (`supabase status -o env`, nunca segredo de produção, não precisa de GitHub Secret) para `backend/.env` via `.github/scripts/write-backend-env.sh`, roda `npm run prisma:migrate` (= `prisma migrate deploy`) e `npm run test:integration`. `ANTHROPIC_API_KEY` definida como env var comum (não Secret, valor `dummy-ci-value-not-a-real-key`) só de blindagem — não usada por nenhum teste automatizado hoje, mas `anthropic-client.provider.ts` lê a env var de forma eager, então quebraria o bootstrap do Nest se algum teste futuro subir o `AppModule` inteiro.
- **Lista de exclusão do Supabase local validada na prática** (não só na teoria): a lista originalmente cogitada (`realtime,storage-api,imgproxy,inbucket,studio,edge-runtime`) usava um nome de serviço desatualizado — a CLI 2.114.0 não reconhece `inbucket`, o nome atual é `mailpit`. Testado localmente parando o stack completo e subindo só com a lista trimmed: `db`/`auth`/`rest`/`kong` sobem "healthy" e a suíte de integração completa (39 testes, `rls.integration-spec.ts` + `guardian-consent.integration-spec.ts`) passa sem nenhum dos serviços excluídos. Também confirmado que `postgres-meta`/`logflare`/`vector` (que a proposta original não mencionava) são dispensáveis — só servem a introspecção/logs do Studio, que já está excluído.
- **Validação de `act`**: não disponível neste ambiente (`act`/`act.exe` ausentes do PATH) — não simulado localmente; validação final do YAML em si só acontece num PR de verdade. O que foi validado 100% localmente foi cada comando individual do job de integração em sequência (start trimmed, `supabase status -o env` → `backend/.env`, `prisma migrate deploy`, `test:integration`), reproduzindo exatamente os passos do YAML.
- Sem branch protection configurada (fora de escopo — passo manual de admin do repo).

Atualize este arquivo conforme decisões forem tomadas — ele é a fonte de verdade sobre stack e arquitetura para qualquer agente ou pessoa trabalhando no projeto.
