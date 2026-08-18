# Seu Futuro — Backlog

## O que já existe
- Desenho da plataforma
- Mock da plataforma
- Escopo
- Auth e base de plataforma (NestJS + Prisma + Supabase Auth + RLS) — implementado e **verificado de ponta a ponta contra infra local real** em 2026-08-17 (signup, login, `GET/PATCH/DELETE /me` funcionando contra Postgres/Supabase local via Docker). Detalhes em `docs/architecture.md`.
- **Os 4 itens P0 abaixo foram implementados, validados por revisão independente e mergeados em `main` em 2026-08-17** (ver histórico de commits a partir de `df9e53b`): captura de `birth_date` e consentimento LGPD no signup (com a primeira tela de cadastro real do front, `/cadastro`); testes automatizados de RLS contra Postgres real (`backend/test/rls.integration-spec.ts`); persistência real do resultado do teste vocacional (`test_results`, substitui o resultado sorteado aleatoriamente que existia antes); gating de menor de idade sem consentimento do responsável (simulador/mentorias/comunidades bloqueados até confirmação, via token de uso único). Duas rodadas de validação encontraram e corrigiram um bug funcional grave (cadastro que nunca conseguia logar) e um bug de segurança grave (GRANT de coluna larga demais em `profiles`, permitindo escalonar `plan`/`status` via PostgREST direto) — nenhum dos dois sobreviveu ao merge.
- **Simulador de carreira com IA — primeira profissão funcional (Dev de Software)** — implementado e validado em 2026-08-18. Claude Sonnet 5 gera a narrativa via tool use forçado (schema fixo, nunca texto livre do usuário pro modelo, profissão fixa no servidor); Claude Haiku 4.5 classifica cada cena (narrativa + todas as opções de escolha) antes de persistir/devolver, com fallback seguro em conteúdo inseguro ou resposta malformada do modelo; limite de 5 turnos forçado no backend; sessões persistidas com retenção de 90 dias (script de purga manual). Primeiro alvo real do `RequiresGuardianConsentGuard`. Validação encontrou e corrigiu um bug de segurança real (classificador cobria só a narrativa, deixando as opções de escolha sem checagem — provado com conteúdo de risco físico/ilegal passando batido) e um bug de robustez (resposta malformada do modelo travava a sessão em erro permanente). As outras 19 profissões do catálogo continuam mock, sem ação — fora deste corte.

## Backlog priorizado

Criticidade: **P0** bloqueia lançamento com usuário real (risco legal/segurança) · **P1** próximo corte, core da proposta de valor · **P2** importante, não urgente · **P3** depois.

Origem: `[gap]` = identificado revisando docs/código, não estava registrado antes · sem tag = já constava neste backlog.

### P0 — bloqueadores
Nenhum item aberto no momento — os 4 anteriores (`birth_date`, consentimento LGPD, testes de RLS, gating de menor) foram resolvidos em 2026-08-17 (ver "O que já existe").

### P1 — próximo corte
- **Deploy inicial: Supabase Cloud (sa-east-1) + backend em Railway/Render/Fly.io** — **decisão de produto em 2026-08-17**: sem data-alvo definida para usuário real ainda (ambiente segue em validação interna), então não é bloqueador. Reavaliar como P0 assim que houver data-alvo.
- **Motor de sugestão de profissões a partir da persona** `[gap]` — prometido em `docs/product.md`, não existe em código. Incerteza técnica (regra determinística vs. LLM vs. taxonomia tipo CBO/O*NET) — avaliar com o agente `tech-lead` antes de estimar.
- **Simulador de carreira: expandir das 19 profissões restantes** — arquitetura e primeira profissão (Dev de Software) já resolvidas (ver "O que já existe"); replicar padrão de prompt/classificador por profissão. Priorizar por risco de conteúdo (perfis clínicos/jurídicos/de conflito exigem mais cuidado de prompt) e reaproveitar a `ExpectationForm.tsx` (hoje mock — "descreva sua profissão dos sonhos") só depois, já que combina texto livre do usuário + possível menor de idade, maior superfície de risco do simulador.
- **Rate limit e teto de sessões por usuário no simulador** `[gap]` — cada sessão são 2+ chamadas pagas à Anthropic sem limite algum hoje; DoS de custo trivial.
- **`PATCH` para `sensitive_data` (nascimento/gênero)** `[gap]` — direito de retificação (LGPD Art. 18); hoje `birth_date`/`gender`/`guardian_email` só são graváveis no signup, sem forma de corrigir depois.
- **Reverificação de e-mail na troca de e-mail** `[gap]` — hoje é TODO explícito no front; trocar e-mail sem reverificar é vetor de account takeover. Mesma categoria de risco do item abaixo.
- **Verificação real de posse do e-mail do responsável no gating de menor** `[gap]` — hoje o link de confirmação de consentimento não confirma que quem clicou é de fato o responsável (mesma limitação estrutural da falta de verificação de e-mail do próprio usuário, documentada em `docs/architecture.md`). Enquanto não houver envio de e-mail real, o mecanismo é best-effort, não uma garantia — avaliar junto com o item acima quando houver infra de e-mail.
- Aprofundar a área de relatórios — depende da persistência da persona (já resolvida).
- Evoluir o teste vocacional para estruturar uma persona mais detalhada — agora que o resultado é persistido de verdade, mudanças no instrumento exigem plano de migração dos dados já salvos em `test_results`.
- Evoluir o teste motivacional, para compreender os motivadores da persona.
- **Pipeline de CI** `[gap]` — não existe `.github/`; os testes (front, back, integração de RLS) só rodam se alguém lembrar de rodar manualmente, apesar do `CLAUDE.md` exigir testes por padrão.

### P2 — importante, não urgente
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
