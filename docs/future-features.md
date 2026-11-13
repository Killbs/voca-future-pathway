# Seu Futuro — Ideias Futuras

Ideias em estágio bruto, fora do horizonte do `docs/backlog.md` priorizado — sem validação de mercado, sem estimativa técnica, sem decisão de produto. Este documento existe para não perder a ideia, não para comprometer a equipe com ela.

Quando uma ideia amadurecer o suficiente para virar trabalho real, ela deve ser promovida para `docs/backlog.md` (com criticidade P0–P3) ou para uma spec própria (como `docs/visao-de-futuro-spec.md`), e removida daqui.

## Conteúdo e comunidade

### Profissionais constroem "um dia da profissão" e recebem por uso
Abrir a criação de simulações (hoje escritas manualmente como `story-beats/` — ver `docs/backlog.md`) para profissionais da área, com algum modelo de remuneração por uso do conteúdo que produzirem.
- Depende de: simulador já modular o suficiente para aceitar conteúdo de terceiros (ver item "simulador modular" abaixo); pipeline de revisão/moderação antes de publicar (o conteúdo hoje passa por guardrail de IA em runtime, não por revisão editorial de origem); decisão de modelo de remuneração (por sessão simulada? assinatura? fixo?).
- Risco: qualidade e segurança de conteúdo gerado por terceiros, público final inclui menores de idade.

### Moedas por contribuição da comunidade
Contribuições na comunidade geram uma moeda interna, trocável por cursos, eventos, descontos e funcionalidades da plataforma.
- Depende de: área de comunidades existir de fato (hoje é P3 no backlog, só embutida em Mentorias); definição do que conta como "contribuição" válida (risco de farming/spam); parceiros reais para o resgate (cursos/eventos/descontos) — sem isso a moeda não tem valor de troca.

### Restrições de comunicação na comunidade por faixa etária
A comunidade precisa de regras de comunicação diferenciadas por causa da faixa etária do público (parte dos usuários são menores de ensino médio).
- Já reconhecido como risco no backlog atual (P3 — "conteúdo gerado por usuário com menores envolvidos exige moderação contínua"; mesma lógica se aplica à área de mentores, adulto desconhecido em conversa 1:1 com menor). Esta ideia formaliza que a política de segurança tem que vir *antes* do código da comunidade, não depois.

## Experiência guiada por IA

### Agente de IA guia a experiência da plataforma
Um agente conversacional que acompanha o usuário pela plataforma — explica o que cada etapa faz, conduz os testes vocacionais, e ajuda a interpretar as sugestões de carreira.
- Se sobrepõe em guardrail com o simulador de carreira já existente (tool-use forçado, classificador de conteúdo, gating de menor) — provavelmente reaproveita a mesma infraestrutura de segurança em vez de criar uma nova.
- Diferença de escopo: o simulador de carreira simula *a profissão*; este agente guiaria *o uso da plataforma em si* (onboarding, navegação, dúvidas sobre o processo).

## Novas frentes de produto

### Jogo 3D da carreira
Simulação da carreira em formato de jogo 3D, em vez da narrativa por texto do simulador atual.
- Marcado explicitamente como "ideia futura" pelo usuário — exige abordagem técnica nova (engine 3D, não faz parte do stack atual de React/Vite). Não avaliar esforço até as ideias acima estarem mais maduras.

### Segunda perna: analytics cruzando vagas e candidatos
Um produto B2B separado, com visão analítica para cruzar vagas abertas com candidatos da base — plataforma de dois lados, além do B2C de teste vocacional.
- Se conecta à pergunta de modelo de negócio ainda em aberto (`docs/backlog.md`, "Decisões de produto pendentes": B2C assinatura vs. B2B via instituições). Também depende de haver volume de dado de persona/perfil suficiente para ter valor analítico — hoje ainda é fase de validação interna.

### Simulador de carreira como produto modular à parte
Desacoplar o simulador de carreira do resto da plataforma para ser vendido isoladamente (ex.: white-label para instituições de ensino ou RH).
- Pré-requisito técnico para a ideia de "profissionais constroem conteúdo" acima também empurra nessa direção (conteúdo de terceiros exige fronteiras mais claras entre simulador e o resto do produto de qualquer forma).
- Depende de decisão de modelo de negócio B2B (mesma pendência do item de analytics).

## Formação e trilha educacional

### Grade curricular cruzada com o dia a dia da profissão
Trazer as grades curriculares dos cursos e mostrar como cada matéria se conecta com situações reais do dia a dia da profissão (ex.: "Cálculo II aparece nessa cena do simulador porque...").
- Junta duas frentes hoje separadas: "Faculdades e cursos ranqueados" (P3 no backlog — gargalo é dado, INEP/MEC/ENADE, e critério de ranking defensável) e o indicador de "trilha de formação" já curado manualmente na Visão de Futuro Fase 1 (`docs/visao-de-futuro-spec.md`) e as cenas do simulador de carreira (`story-beats/`).
- Depende de: fonte de dado de grade curricular por curso/instituição (mesmo gargalo de dado do item de faculdades ranqueadas); e de alguém mapear manualmente (ou via IA, replicando o guardrail do simulador) qual matéria se conecta com qual cena/situação — não é um cruzamento automático óbvio.
- Risco: mesmo risco de conflito de interesse já registrado no item de faculdades ranqueadas, se houver parceria comercial com instituições.

## Retenção e engajamento

### Alertas de vagas por e-mail
Atualização periódica de vagas relevantes para a persona do usuário, entregue como relatório por e-mail.
- Depende de: fonte de dado de vagas em tempo real (hoje os dados de mercado da "Visão de Futuro" são curados manualmente, sem integração com fonte viva de vagas — ver `docs/visao-de-futuro-spec.md`); infraestrutura de envio de e-mail transacional, que ainda não existe no projeto (bloqueia também itens P1 já registrados, como reverificação de e-mail).
