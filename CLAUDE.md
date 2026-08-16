# Seu Futuro

Plataforma de teste de vocação profissional — o usuário constrói uma persona a partir de testes vocacionais e recebe sugestões de carreira, simulação do dia a dia da profissão, dados de mercado, mentoria, comunidades e cursos/faculdades recomendados.

Visão completa de produto: `docs/product.md`.

## Stack
- Frontend: React + Vite + TypeScript + shadcn-ui + Tailwind CSS
- Backend: a definir
- Banco de dados: PostgreSQL (local por enquanto, infra AWS depois)

Detalhes e decisões técnicas: `docs/architecture.md`.

## Comandos
- `npm i` — instalar dependências
- `npm run dev` — servidor de desenvolvimento

## Convenções e restrições
- Toda alteração deve ser commitada para o GitHub.
- Testes funcionais e não funcionais são obrigatórios por padrão no projeto.
- Logs devem seguir boas práticas de arquitetura, em formato JSON.
- Chamadas HTTP devem seguir boas práticas (status codes corretos, tratamento de erro, etc.).

## Documentação
- `docs/product.md` — visão de produto, personas, estágio atual
- `docs/backlog.md` — o que já existe e o que falta
- `docs/architecture.md` — stack e decisões técnicas

## Subagentes
Subagentes especializados por frente do backlog ficam em `.claude/agents/`: `auth`, `career-simulator`, `reports`, `qa`.
