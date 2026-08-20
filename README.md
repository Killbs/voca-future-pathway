# Seu Futuro

Plataforma de teste de vocação profissional. O usuário responde testes vocacionais,
constrói uma persona a partir do resultado e recebe sugestões de carreira, simula o
dia a dia de uma profissão com IA, vê dados de mercado (hoje e uma estimativa para
2030) e acompanha tudo isso num relatório completo (persona, forças, oportunidades de
evolução, presente e futuro da profissão).

Público principal: estudantes do 2º/3º ano do ensino médio, calouros pensando em
trocar de curso, e pessoas em transição de carreira. Visão de produto completa em
[`docs/product.md`](docs/product.md).

## Estágio atual

Auth, perfil, persistência da persona (Eneagrama + RIASEC opcional) e o simulador de
carreira com IA já são reais, com dado persistido em Postgres/Supabase e testado
contra infraestrutura de verdade (não só mock). O restante da plataforma — mentorias,
comunidades, vagas, faculdades/cursos ranqueados — ainda é conteúdo estático no front,
sem backend próprio. O que já existe, o que é mock e o que falta está mapeado em
detalhe em [`docs/backlog.md`](docs/backlog.md) — é a fonte de verdade mais confiável
sobre o estado real do projeto, mais do que qualquer resumo aqui.

## Como funciona, por trás da tela

- **Teste vocacional**: Eneagrama (instrumento próprio de 21 itens — 12 de escolha
  forçada cobrindo todos os 36 pares de tipos + 9 itens reversos de checagem de
  consistência, ver [`docs/eneagrama-teste-completo.md`](docs/eneagrama-teste-completo.md))
  e RIASEC (Holland Code, forma curta de 30 itens) como 2ª etapa opcional. Cálculo
  roda no client (`src/utils/enneagramCalculator.ts`, `src/utils/riasecCalculator.ts`),
  resultado é persistido no backend. Empate real no topo do Eneagrama vira resultado
  duplo de verdade na tela, não um vencedor escolhido arbitrariamente.
- **Simulador de carreira (IA)**: 5 profissões com simulação real (Dev de Software,
  Designer UX/UI, Gerente de Produto, Gestor(a) de RH, Gerente de Projetos — as
  outras ~15 do catálogo continuam mock). Claude Sonnet 5 narra cada turno via tool
  use forçado (nunca texto livre nos dois sentidos — nem o modelo escreve fora de um
  schema fixo, nem o usuário digita algo que o modelo interpreta, só escolhe entre
  opções), Claude Haiku 4.5 classifica cada cena como segura/insegura para
  adolescente antes de ela ser persistida ou devolvida. Guardrails, prompts e o
  racional de cada decisão de segurança estão em
  [`backend/README.md`](backend/README.md).
- **Autenticação e dados sensíveis**: Supabase Auth + Postgres com Row Level Security
  em todas as tabelas desde o início. Usuário menor de idade pode se cadastrar e usar
  o teste vocacional normalmente, mas fica com o simulador e (futuramente) mentorias/
  comunidades bloqueados até o responsável confirmar consentimento por um link — ver
  `docs/architecture.md`, seção "Gating de features para menor".
- **Visão de futuro da profissão**: dado curado manualmente (salário por senioridade,
  demanda, exposição a automação, mudança de habilidades, trilha de formação),
  comparando hoje x uma estimativa para 2030 — deliberadamente sem geração por IA em
  runtime nem previsão especulativa de longo prazo (2040/2050), porque não há fonte
  de dado que sustente isso.

## Stack

- **Frontend**: React + Vite + TypeScript + shadcn-ui + Tailwind CSS
- **Backend**: NestJS + Prisma, REST + OpenAPI (Swagger em `/docs`)
- **Banco/Auth**: PostgreSQL + Supabase Auth (local via Docker para desenvolvimento;
  Supabase Cloud, região `sa-east-1`, para produção inicial — AWS fica para quando
  houver gatilho concreto, ver `docs/architecture.md`)
- **IA**: Claude Sonnet 5 (narrativa) + Claude Haiku 4.5 (classificador de segurança),
  via `@anthropic-ai/sdk`, chamados só a partir do backend

Decisões de arquitetura e o porquê de cada uma (não só o "o quê") estão em
[`docs/architecture.md`](docs/architecture.md).

## Estrutura do repositório

```
src/            Frontend (React + Vite) — páginas, componentes, hooks, lib de API
backend/        Backend (NestJS + Prisma) — ver backend/README.md
docs/           Visão de produto, arquitetura, backlog e specs de features
.claude/agents/ Subagentes especializados por frente (auth, career-simulator, reports, qa)
```

## Como rodar localmente

### Frontend

```sh
npm i
cp .env.example .env.local   # preencha com as chaves do Supabase (local ou Cloud)
npm run dev                  # http://localhost:8080
```

### Backend

O backend precisa de Postgres + Supabase Auth rodando (local via Docker, ou Supabase
Cloud) antes de subir. Passo a passo completo — incluindo setup do Supabase local,
migrations, variáveis de ambiente e o que ainda não está implementado de propósito —
está em [`backend/README.md`](backend/README.md); resumo:

```sh
cd backend
npm install
cp .env.example .env         # preencha com as chaves do Supabase e a ANTHROPIC_API_KEY
npm run prisma:generate
npm run prisma:migrate
npm run start:dev            # http://localhost:3001, Swagger em /docs
```

## Testes

Testes automatizados são obrigatórios por padrão neste projeto (ver `CLAUDE.md`).

```sh
npm test                                    # frontend (Vitest)
cd backend && npm test                      # backend, unitário (Jest, tudo mockado)
cd backend && npm run test:integration      # backend, RLS/GRANTs contra Postgres real
```

CI (GitHub Actions, `.github/workflows/ci.yml`) roda lint + testes unitários em todo
PR/push, e a suíte de integração (Supabase local enxuto) de forma não-bloqueante.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| [`docs/product.md`](docs/product.md) | Visão de produto, personas, estágio atual |
| [`docs/architecture.md`](docs/architecture.md) | Stack, decisões técnicas e o porquê de cada uma |
| [`docs/backlog.md`](docs/backlog.md) | O que já existe, o que é mock, o que falta e prioridade |
| [`backend/README.md`](backend/README.md) | Setup do backend, simulador de IA, testes, RLS |
| [`CLAUDE.md`](CLAUDE.md) | Convenções do projeto, carregado automaticamente pelo Claude Code |

## Convenções

- Toda alteração deve ser commitada para o GitHub.
- Testes funcionais e não funcionais são obrigatórios por padrão.
- Logs seguem formato JSON estruturado.
- Chamadas HTTP seguem boas práticas (status codes corretos, tratamento de erro).

Detalhes completos em [`CLAUDE.md`](CLAUDE.md).
