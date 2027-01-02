# Seu Futuro

Plataforma de teste de vocação profissional — o usuário constrói uma persona a partir de testes vocacionais e recebe sugestões de carreira, simulação do dia a dia da profissão, dados de mercado, mentoria, comunidades e cursos/faculdades recomendados.

Visão completa de produto: `docs/product.md`.

## Stack
- Frontend: React + Vite + TypeScript + shadcn-ui + Tailwind CSS
- Backend: NestJS + Prisma, REST + OpenAPI (Swagger em `/docs`) — código em `backend/`
- Banco/Auth: PostgreSQL + Supabase Auth com RLS em todas as tabelas (local via Docker; Supabase Cloud `sa-east-1` planejado para produção, AWS só com gatilho concreto)
- IA: Claude Sonnet (narrativa do simulador) + Claude Haiku (classificador de segurança), chamados só pelo backend via `@anthropic-ai/sdk`

Detalhes e decisões técnicas: `docs/architecture.md`.

## Comandos
- `npm i` / `npm run dev` / `npm test` — frontend (raiz do repo)
- `cd backend && npm i` / `npm run start:dev` / `npm test` — backend
- `cd backend && npm run test:integration` — testes de integração (RLS, consentimento), exigem o Supabase local rodando — ver `backend/README.md`

## Convenções e restrições
- Toda alteração deve ser commitada para o GitHub.
- Testes funcionais e não funcionais são obrigatórios por padrão no projeto.
- Logs devem seguir boas práticas de arquitetura, em formato JSON.
- Chamadas HTTP devem seguir boas práticas (status codes corretos, tratamento de erro, etc.).

## Documentação
- `memory.md` — memória da última sessão: o que mudou, decisões e pendências
- `docs/product.md` — visão de produto, personas, estágio atual
- `docs/backlog.md` — o que já existe e o que falta
- `docs/architecture.md` — stack e decisões técnicas
- `docs/future-features.md` — ideias futuras em estágio bruto, ainda sem validação nem escopo
- `docs/visao-de-futuro-spec.md` — spec da Visão de Futuro da Profissão (histórico: a tela virou a página de cada carreira)
- `docs/visao-escolas.md` — área para escolas: o que existe na demonstração e o que falta
- `docs/motor-de-tendencias.md` — como as tendências do mercado são coletadas, escritas e publicadas
- `docs/eneagrama-teste-completo.md` — instrumento do Eneagrama v2
- `REVIEW.md` — política de revisão (bugs → segurança → compliance LGPD)
- `backend/README.md` — guardrails, prompts e setup do backend

## Subagentes
Subagentes especializados ficam em `.claude/agents/`: `architect`, `auth`, `career-simulator`, `reports`, `qa` e `tcc` (entregáveis acadêmicos do TCC FIAP).

Guardrails automáticos: `.claude/hooks/protect-paths.cjs` bloqueia edição de migration já commitada e acesso a `.env`.
