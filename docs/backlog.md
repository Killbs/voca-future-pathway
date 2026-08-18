# Seu Futuro — Backlog

## O que já existe
- Desenho da plataforma
- Mock da plataforma
- Escopo
- Auth e base de plataforma (NestJS + Prisma + Supabase Auth + RLS) — implementado e **verificado de ponta a ponta contra infra local real** em 2026-08-17 (signup, login, `GET/PATCH/DELETE /me` funcionando contra Postgres/Supabase local via Docker). Detalhes em `docs/architecture.md`.
- **Os 4 itens P0 abaixo foram implementados, validados por revisão independente e mergeados em `main` em 2026-08-17** (ver histórico de commits a partir de `df9e53b`): captura de `birth_date` e consentimento LGPD no signup (com a primeira tela de cadastro real do front, `/cadastro`); testes automatizados de RLS contra Postgres real (`backend/test/rls.integration-spec.ts`); persistência real do resultado do teste vocacional (`test_results`, substitui o resultado sorteado aleatoriamente que existia antes); gating de menor de idade sem consentimento do responsável (simulador/mentorias/comunidades bloqueados até confirmação, via token de uso único). Duas rodadas de validação encontraram e corrigiram um bug funcional grave (cadastro que nunca conseguia logar) e um bug de segurança grave (GRANT de coluna larga demais em `profiles`, permitindo escalonar `plan`/`status` via PostgREST direto) — nenhum dos dois sobreviveu ao merge.
- **Pipeline de CI (GitHub Actions)** — implementado em 2026-08-18. 2 jobs: `fast-checks` (lint + testes unitários front/back, sem infra externa, testes rodam antes do lint pra dar sinal real mesmo com a dívida de lint pré-existente) e `integration` (Supabase local enxuto via CLI — só `db`/`auth`/`rest`/`kong` — + `prisma migrate deploy` + suíte de RLS/integração real; não-bloqueante por enquanto). Validado contra a stack Docker real, não só na teoria.
- **Rate limit + teto diário de sessões no simulador** — implementado em 2026-08-18. `POST /auth/signup` (5/10min por IP), `POST /guardian-consent/confirm` (10/10min por IP), `POST /simulator/sessions`/`.../messages` (6/min por usuário, guard customizado — protege o custo de chamadas pagas à Anthropic sem punir NAT compartilhado). Teto de 10 sessões novas por usuário/dia, separado do rate limit. Validação real (não só mock) encontrou e ajudou a corrigir um bug de DI real no guard customizado, e fechou uma lacuna de teste (suíte só cobria um controller sintético, não os controllers de produção).
- **Simulador de carreira com IA — 5 profissões funcionais** — implementado em 2026-08-18, generalizado de 1 para 5 profissões no mesmo dia (Dev de Software, Designer UX/UI, Gerente de Produto, Gestor(a) de RH, Gerente de Projetos). Claude Sonnet 5 gera a narrativa via tool use forçado (schema fixo, nunca texto livre do usuário pro modelo); cada profissão usa uma referência estruturada pré-escrita (`backend/src/simulator/story-beats/` — situação/tensão por turno, não narrativa pronta) em vez do modelo inventar a situação do zero, pra reduzir custo de token e manter consistência entre sessões. `professionKey` escolhido pelo client é validado contra um allowlist derivado do próprio registro do servidor (`@IsIn(Object.keys(PROFESSION_STORIES))`) — nunca texto livre interpretado; testado contra 21 payloads hostis, incluindo tentativas de prototype pollution, todos rejeitados com 400 sem chamar a Anthropic. Claude Haiku 4.5 classifica cada cena (narrativa + todas as opções de escolha) antes de persistir/devolver, com fallback seguro em conteúdo inseguro ou resposta malformada do modelo; limite de 5 turnos forçado no backend; sessões persistidas com retenção de 90 dias (script de purga manual). Primeiro alvo real do `RequiresGuardianConsentGuard`. Duas rodadas de validação encontraram e corrigiram: um bug de segurança (classificador cobria só a narrativa, deixando as opções de escolha sem checagem), um bug de robustez (resposta malformada do modelo travava a sessão em erro permanente), e um vazamento de conteúdo entre profissões (o fallback seguro mostraria "Dev de Software" mesmo numa sessão de outra profissão — reproduzido ao vivo na validação, não só hipotético). As outras 15 profissões do catálogo continuam mock, sem ação — fora deste corte.

## Backlog priorizado

Criticidade: **P0** bloqueia lançamento com usuário real (risco legal/segurança) · **P1** próximo corte, core da proposta de valor · **P2** importante, não urgente · **P3** depois.

Origem: `[gap]` = identificado revisando docs/código, não estava registrado antes · sem tag = já constava neste backlog.

### P0 — bloqueadores
Nenhum item aberto no momento — os 4 anteriores (`birth_date`, consentimento LGPD, testes de RLS, gating de menor) foram resolvidos em 2026-08-17 (ver "O que já existe").

### P1 — próximo corte
- **Deploy inicial: Supabase Cloud (sa-east-1) + backend em Railway/Render/Fly.io** — **decisão de produto em 2026-08-17**: sem data-alvo definida para usuário real ainda (ambiente segue em validação interna), então não é bloqueador. Reavaliar como P0 assim que houver data-alvo.
- **Motor de sugestão de profissões a partir da persona** `[gap]` — prometido em `docs/product.md`, não existe em código. Incerteza técnica (regra determinística vs. LLM vs. taxonomia tipo CBO/O*NET) — avaliar com o agente `tech-lead` antes de estimar.
- **Simulador de carreira: expandir das 15 profissões restantes** — arquitetura, generalização pra múltiplas profissões e 5 primeiras (Dev de Software, UX/UI, PM, RH, Gerente de Projetos) já resolvidas (ver "O que já existe"); as 5 escolhidas foram deliberadamente de baixo risco de conteúdo. As 15 restantes incluem perfis clínicos/jurídicos/de segurança/conflito internacional (Médico(a), Advogado(a), Analista de Cibersegurança, Diplomata) que exigem guardrails de prompt mais cuidadosos que o padrão atual — escrever a referência estruturada (`story-beats/`) de cada uma é o esforço principal, o wiring técnico já está pronto. Reaproveitar a `ExpectationForm.tsx` (hoje mock — "descreva sua profissão dos sonhos") só depois, já que combina texto livre do usuário + possível menor de idade, maior superfície de risco do simulador.
- **Retry antes do fallback quando o modelo devolve cena malformada** `[gap]` — hoje ~10% das cenas geradas vêm malformadas (schema errado, truncamento) e caem direto no fallback genérico, queimando um dos 5 turnos da sessão sem tentar de novo. Com 5 profissões a exposição a isso aumentou. Barato: 1 retry no Sonnet antes de desistir.
- **`PATCH` para `sensitive_data` (nascimento/gênero)** `[gap]` — direito de retificação (LGPD Art. 18); hoje `birth_date`/`gender`/`guardian_email` só são graváveis no signup, sem forma de corrigir depois.
- **Reverificação de e-mail na troca de e-mail** `[gap]` — hoje é TODO explícito no front; trocar e-mail sem reverificar é vetor de account takeover. Mesma categoria de risco do item abaixo.
- **Verificação real de posse do e-mail do responsável no gating de menor** `[gap]` — hoje o link de confirmação de consentimento não confirma que quem clicou é de fato o responsável (mesma limitação estrutural da falta de verificação de e-mail do próprio usuário, documentada em `docs/architecture.md`). Enquanto não houver envio de e-mail real, o mecanismo é best-effort, não uma garantia — avaliar junto com o item acima quando houver infra de e-mail.
- Aprofundar a área de relatórios — depende da persistência da persona (já resolvida).
- Evoluir o teste vocacional para estruturar uma persona mais detalhada — agora que o resultado é persistido de verdade, mudanças no instrumento exigem plano de migração dos dados já salvos em `test_results`.
- Evoluir o teste motivacional, para compreender os motivadores da persona.
- **Pipeline de CI** `[gap]` — não existe `.github/`; os testes (front, back, integração de RLS) só rodam se alguém lembrar de rodar manualmente, apesar do `CLAUDE.md` exigir testes por padrão.

### P2 — importante, não urgente
- **Limpar dívida de lint pré-existente** `[gap]` — 20 erros reais (`no-explicit-any` em specs do backend, alguns componentes/config do front) impedem que o job `fast-checks` da CI seja promovido a obrigatório sem quebrar todo PR. Achado pela implementação da CI.
- **Rate limit `default` (60/min por IP) passou a valer em rotas pré-existentes não analisadas** `[gap]` — mesmo problema de NAT escolar que motivou o rastreio por usuário no simulador, deslocado pra rotas como `GET /me`. Achado pela validação do rate limit — avaliar elevar o default ou aplicar rastreio por usuário nas rotas autenticadas.
- **Buckets de rate limit do simulador são por rota, não combinados** `[gap]` — `/sessions` e `/sessions/:id/messages` têm janelas de 6/min independentes, então o teto real é ~12 requisições pagas/min por usuário, não 6. Documentar ou ajustar.
- **Rate limit por IP quebra atrás de proxy reverso sem `trust proxy`** `[gap]` — hoje seguro (ambiente local/Docker), mas no deploy real (Railway/Render/Fly, ainda sem data-alvo) todos os limites por IP colapsariam num único bucket sem essa configuração — auto-DoS do produto inteiro. Endereçar junto da decisão de deploy.
- **Teto diário de sessões usa meia-noite UTC, não horário de Brasília** `[gap]` — a cota reseta às 21h locais; não é um problema de segurança, mas pode confundir o usuário perto da virada do dia.
- **Primeira aplicação de `prisma migrate deploy` em banco virgem no runner de CI ainda não foi testada de ponta a ponta** `[gap]` — a suíte de integração da CI só rodou até agora contra um Postgres já com o schema aplicado (restaurado de backup); a primeira execução real vai aplicar as 4 migrations do zero. A ordem no workflow está correta (sobe o Supabase, espera saudável, só depois migra), mas vale observar a primeira execução real.
- Visão de futuro da profissão (dados de mercado e previsão salarial) — gargalo é fonte/licenciamento de dado (CAGED/RAIS/Glassdoor?), não engenharia.
- **Exportação de dados do usuário (portabilidade, LGPD Art. 18)** `[gap]` — `DELETE /me` já existe; direito de acesso/portabilidade ainda não.
- **Rate limiting em endpoints públicos sem auth** `[gap]` — `POST /auth/signup` e `POST /guardian-consent/confirm` (novo, 2026-08-17) são superfícies públicas fora do que o Supabase já protege; hoje abertas a enumeração de e-mail e força bruta (o token de consentimento tem 256 bits de entropia, então não é urgente, mas vale endereçar junto).
- **Reenvio de link de consentimento do responsável expirado** `[gap]` — o token expira em 7 dias e hoje não há como reemitir; um menor cujo responsável não confirmar a tempo fica bloqueado permanentemente das features sensíveis sem caminho de recuperação.
- **Teste automatizado de RLS para `test_results`** `[gap]` — a tabela nova de resultado de teste (2026-08-17) foi validada manualmente contra o Postgres real, mas não tem casos na suíte `backend/test/rls.integration-spec.ts` como as outras 3 tabelas têm.
- Migrar achievements/mascotId/hobbies do mock para o backend real — categoria "tela que mente para o usuário" (some no F5). Note que o mascote hoje é sorteado independente da persona real (era derivado do resultado do teste antes da persistência real existir) — reconectar os dois faz parte deste item.
- **Monetização** `[gap]` — `PricingPage` e `profiles.plan` existem, mas não há integração de pagamento nem decisão registrada de modelo de negócio (B2C assinatura vs. B2B via instituições, ambos citados em `docs/product.md`).
- **Observabilidade (error tracking/alertas)** `[gap]` — logger JSON estruturado já existe, mas sem agregação/alerta em produção.
- Área dos mentores — marketplace de dois lados (oferta antes de demanda); risco a endereçar antes de código: adulto desconhecido em conversa 1:1 com usuário menor de idade exige política de segurança própria (o gating de menor cobre o bloqueio de acesso, não substitui essa política).
- Trilhas de desenvolvimento com base em pesquisas de mercado — depende da persistência da persona (já resolvida) e tem sobreposição com "visão de futuro da profissão".

### P3 — depois
- Área das comunidades — conteúdo gerado por usuário com menores envolvidos exige moderação contínua; pior relação valor/risco no estágio atual. Hoje só existe embutida em Mentorias, sem rota própria.
- Agente para construção de currículos com base no perfil e áreas de interesse — serve a persona "transição de carreira", não a persona principal (ensino médio).
- Faculdades e cursos ranqueados — gargalo é dado (INEP/MEC/ENADE) e critério de ranking defensável; risco de conflito de interesse se houver parceria comercial com instituições.
- MFA — seção correspondente já está escondida no front (não é mais uma tela que mente), pode esperar até haver dado financeiro ou volume relevante.
- Reativar seção de 2FA / sessões ativas em `PrivacySecuritySection` — amarrado ao item de MFA acima, para a seção escondida não virar código órfão.
- Infraestrutura AWS definitiva — `docs/architecture.md` já argumenta por que adiar; só reabrir com gatilho concreto (custo, compliance de cliente enterprise, ou limite do Supabase).

## Decisões de produto pendentes

Bloqueiam a priorização/escopo de alguns itens acima — precisam de decisão do time de produto, não de engenharia:

1. Modelo de negócio no lançamento — B2C assinatura ou B2B via instituições de ensino?
2. Qual é a métrica de sucesso do MVP? (não definida em nenhum doc hoje)

Já respondidas em 2026-08-17 (ver itens correspondentes acima): existência de data-alvo para usuário real (não há, deploy vira P1); política de bloqueio para menor sem consentimento do responsável (só features sensíveis: simulador, mentorias, comunidades).
