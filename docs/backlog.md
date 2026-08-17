# Seu Futuro — Backlog

## O que já existe
- Desenho da plataforma
- Mock da plataforma
- Escopo
- Auth e base de plataforma (NestJS + Prisma + Supabase Auth + RLS) — implementado e **verificado de ponta a ponta contra infra local real** em 2026-08-17 (signup, login, `GET/PATCH/DELETE /me` funcionando contra Postgres/Supabase local via Docker). Detalhes em `docs/architecture.md`.

## Backlog priorizado

Criticidade: **P0** bloqueia lançamento com usuário real (risco legal/segurança) · **P1** próximo corte, core da proposta de valor · **P2** importante, não urgente · **P3** depois.

Origem: `[gap]` = identificado revisando docs/código em 2026-08-17, não estava registrado antes · sem tag = já constava neste backlog.

### P0 — bloqueadores
- **`birth_date` nunca é escrito no signup** `[gap]` — não há campo/endpoint que grave `sensitive_data.birth_date`; `isMinor` retorna `false` para todo mundo, então a proteção a menores desenhada em `architecture.md` está desligada na prática.
- **Consentimento LGPD não é capturado em lugar nenhum** `[gap]` — `consents` e `POST /me/consents` existem, mas nada no fluxo de signup chama esse endpoint. A infraestrutura para *provar* consentimento existe; o consentimento em si nunca é coletado.
- **Gating de features para menor + consentimento do responsável** `[gap]` — `guardian_email`/`guardian_consent_at` existem no schema, mas não há endpoint para registrá-los, nem nenhum guard que restrinja features enquanto o consentimento não existe.
- **Testes automatizados de RLS contra Postgres real** — RLS é o modelo de controle de acesso inteiro; hoje só há testes unitários com Prisma mockado (nenhum valida que o usuário A não lê dado sensível do usuário B) e um smoke test manual.
- **Deploy inicial: Supabase Cloud (sa-east-1) + backend em Railway/Render/Fly.io** — bloqueador *condicional*, só quando houver usuário real (ver `docs/architecture.md`).

### P1 — próximo corte
- **Modelo de dados + persistência da persona / resultado do teste vocacional** `[gap]` — hoje só existem `profiles`/`sensitive_data`/`consents`; não há tabela para resultado de teste, persona ou profissões sugeridas. Dependência de quase todo o resto do backlog (simulador, relatórios, trilhas, currículo, faculdades).
- **Motor de sugestão de profissões a partir da persona** `[gap]` — prometido em `docs/product.md`, não existe em código. Incerteza técnica (regra determinística vs. LLM vs. taxonomia tipo CBO/O*NET) — avaliar com o agente `tech-lead` antes de estimar.
- Simulador de carreira (com IA) — incerteza de custo/latência/provider de LLM; avaliar com `tech-lead` antes de estimar.
- **`PATCH` para `sensitive_data` (nascimento/gênero)** `[gap]` — destrava o item de `birth_date` acima; também é direito de retificação (LGPD Art. 18).
- **Reverificação de e-mail na troca de e-mail** `[gap]` — hoje é TODO explícito no front; trocar e-mail sem reverificar é vetor de account takeover.
- Aprofundar a área de relatórios — depende do item de persistência da persona.
- Evoluir o teste vocacional para estruturar uma persona mais detalhada — fazer junto com a persistência da persona (mudar o instrumento depois de já ter dado salvo gera migração).
- Evoluir o teste motivacional, para compreender os motivadores da persona — mesma dependência acima.
- **Pipeline de CI** `[gap]` — não existe `.github/`; os testes (front e back) só rodam se alguém lembrar de rodar manualmente, apesar do `CLAUDE.md` exigir testes por padrão.

### P2 — importante, não urgente
- Visão de futuro da profissão (dados de mercado e previsão salarial) — gargalo é fonte/licenciamento de dado (CAGED/RAIS/Glassdoor?), não engenharia.
- **Exportação de dados do usuário (portabilidade, LGPD Art. 18)** `[gap]` — `DELETE /me` já existe; direito de acesso/portabilidade ainda não.
- **Rate limiting no `POST /auth/signup`** `[gap]` — superfície própria (fora do que o Supabase já protege); hoje aberta a enumeração de e-mail e criação em massa de conta.
- Migrar achievements/mascotId/hobbies do mock para o backend real — categoria "tela que mente para o usuário" (some no F5).
- **Monetização** `[gap]` — `PricingPage` e `profiles.plan` existem, mas não há integração de pagamento nem decisão registrada de modelo de negócio (B2C assinatura vs. B2B via instituições, ambos citados em `docs/product.md`).
- **Observabilidade (error tracking/alertas)** `[gap]` — logger JSON estruturado já existe, mas sem agregação/alerta em produção.
- Área dos mentores — marketplace de dois lados (oferta antes de demanda); risco a endereçar antes de código: adulto desconhecido em conversa 1:1 com usuário menor de idade exige política de segurança própria.
- Trilhas de desenvolvimento com base em pesquisas de mercado — depende da persistência da persona e tem sobreposição com "visão de futuro da profissão".

### P3 — depois
- Área das comunidades — conteúdo gerado por usuário com menores envolvidos exige moderação contínua; pior relação valor/risco no estágio atual.
- Agente para construção de currículos com base no perfil e áreas de interesse — serve a persona "transição de carreira", não a persona principal (ensino médio); depende da persistência da persona.
- Faculdades e cursos ranqueados — gargalo é dado (INEP/MEC/ENADE) e critério de ranking defensável; risco de conflito de interesse se houver parceria comercial com instituições.
- MFA — seção correspondente já está escondida no front (não é mais uma tela que mente), pode esperar até haver dado financeiro ou volume relevante.
- Reativar seção de 2FA / sessões ativas em `PrivacySecuritySection` — amarrado ao item de MFA acima, para a seção escondida não virar código órfão.
- Infraestrutura AWS definitiva — `docs/architecture.md` já argumenta por que adiar; só reabrir com gatilho concreto (custo, compliance de cliente enterprise, ou limite do Supabase).

## Decisões de produto pendentes

Bloqueiam a priorização/escopo de alguns itens acima — precisam de decisão do time de produto, não de engenharia:

1. Existe data-alvo para usuário real? (decide se o deploy inicial é P0 ou P1)
2. Modelo de negócio no lançamento — B2C assinatura ou B2B via instituições de ensino?
3. Qual é a métrica de sucesso do MVP? (não definida em nenhum doc hoje)
4. Menor de idade sem consentimento do responsável: bloquear a plataforma inteira, ou só simulador/comunidades/mentores?
