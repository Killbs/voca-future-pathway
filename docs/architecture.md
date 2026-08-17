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

Atualize este arquivo conforme decisões forem tomadas — ele é a fonte de verdade sobre stack e arquitetura para qualquer agente ou pessoa trabalhando no projeto.
