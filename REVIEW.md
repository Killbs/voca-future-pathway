# Política de revisão — Seu Futuro

Como revisar mudanças neste repositório — via `/code-review`, o agente `qa`, ou revisão humana de PR. Objetivo: revisão em camadas (bugs → segurança → compliance), com triagem clara do que é bloqueante e do que não é, para não misturar as duas coisas num review só.

## Passes

Nesta ordem — cada pass assume que o anterior já rodou:

### 1. Bugs funcionais
- O código faz o que a mudança promete fazer, nos caminhos feliz e de erro.
- Estado inconsistente entre camadas (ex.: front mostra algo que o backend não persistiu — categoria "tela que mente para o usuário", já registrada em `docs/backlog.md`).
- Regressão em fluxo adjacente não coberto por teste.

### 2. Segurança
Padrões de bug de segurança que já apareceram de verdade neste projeto (ver `docs/backlog.md`, seção "O que já existe") — checar especificamente por eles, não só genericamente:
- **GRANT/RLS de coluna larga demais** — toda tabela nova ou coluna nova exposta via PostgREST precisa de GRANT explícito por coluna, nunca `GRANT ALL`. Já causou um bug real (escalonar `plan`/`status` via `profiles`).
- **Input de IA não validado antes de virar prompt ou side effect** — `professionKey` e qualquer seletor equivalente devem ser allowlist fechada (`@IsIn` contra enum do servidor), nunca texto livre interpretado. Testar contra payload hostil (prototype pollution, injeção) é esperado, não opcional.
- **Vazamento de conteúdo entre contextos** — respostas de fallback/erro do modelo têm que ser genéricas o suficiente para não revelar dado de outra sessão/profissão/usuário (já aconteceu: fallback do simulador vazava a profissão errada).
- **Bypass de gating de menor de idade** — qualquer rota nova que toque simulador/mentorias/comunidades precisa passar por `RequiresGuardianConsentGuard` ou equivalente; não assumir que o front esconde a feature basta.
- **Rate limit ausente em rota nova sem auth.**

### 3. Compliance (LGPD)
Parte do público é menor de idade; dados sensíveis (CPF, data de nascimento, gênero) já são capturados. Checar:
- Dado novo sensível tem base legal e é coberto por consentimento existente, ou precisa de um novo.
- Direito de retificação/portabilidade/exclusão continua consistente (`PATCH`/`DELETE /me`) quando o schema muda.
- Log não grava dado sensível em texto claro (ver convenção de logging em `CLAUDE.md`/`docs/architecture.md`).

## Classificação: Important vs Nit

- **Important** — bloqueia merge. Qualquer achado do pass de Bugs ou Segurança; qualquer achado de Compliance sem mitigação registrada.
- **Nit** — não bloqueia, mas vale registrar. Estilo, nomenclatura, oportunidade de simplificação sem risco funcional. Não usar Nit para rebaixar um achado de segurança "pequeno" — se é segurança, é Important.

## Exclusões (não revisar como código de aplicação)

- `backend/prisma/migrations/**` — já protegidas por hook contra edição retroativa (`.claude/hooks/protect-paths.cjs`); revisar a migration nova como diff de schema, não pedir "simplificação" nela.
- Lockfiles (`package-lock.json`) e client gerado do Prisma.
- `.env.example` — revisar como documentação de shape, não como segredo.

## Fora deste documento

- Como rodar a revisão (`/code-review`, agente `qa`) — ver `.claude/agents/qa.md` e a skill `code-review`.
- Guardrails automáticos de edição (bloqueio de migration/`.env`) — ver `.claude/settings.json` e `.claude/hooks/`.
- Suíte de evals de regressão do simulador — ver `.github/workflows/agent-evals.yml`.
