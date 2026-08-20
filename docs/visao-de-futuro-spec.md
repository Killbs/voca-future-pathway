# Seu Futuro — Spec: Visão de Futuro da Profissão

Spec de produto/arquitetura para o item P2 do backlog "Visão de futuro da profissão (dados de mercado e previsão salarial)". Cobre a tela `FutureVisionPage.tsx` (`/dashboard/futuro`, hoje 100% placeholder) e sua relação com o que já existe em Relatórios > Mercado (`MarketAnalysisSection`/`ProfessionFutureSection`).

Este documento é **pesquisa + decisão de arquitetura**, não implementação. Nenhum componente React ou código de backend foi alterado para produzir esta spec.

## 1. Objetivo e escopo

**Objetivo**: dar ao usuário (estudante do ensino médio, universitário trocando de curso, pessoa em transição de carreira) uma visão concreta e acionável de "o que essa profissão paga hoje, como está a demanda, e como ela tende a mudar" — sem prometer uma precisão de previsão que nenhuma fonte de dado real sustenta.

**Entra nesta spec**:
- Indicadores concretos por profissão (seção 3) e de onde vêm.
- Modelo de dados evoluído a partir do que já existe (seção 4).
- Decisão de arquitetura: dado curado vs. API paga vs. IA em runtime vs. híbrido (seção 5), com plano faseado.
- Resolução explícita da sobreposição com Relatórios > Mercado (seção 6).

**Fica para depois** (fora desta primeira spec):
- Granularidade regional de salário (Sudeste vs. Nordeste, capital vs. interior) — mencionada como indicador desejável, mas Fase 2+ (ver seção 8), pela complexidade adicional de ETL sobre CAGED/RAIS.
- Ranking de faculdades/cursos — já é item próprio do backlog (P3, "Faculdades e cursos ranqueados"), com gargalo de dado próprio (INEP/MEC/ENADE) e risco de conflito de interesse comercial. Esta spec só define que a Visão de Futuro aponta *tipo* de formação, não ranqueia instituições.
- Geração de cenário personalizado pela persona do usuário (ex.: cenário diferente para perfil Eneagrama tipo 5 vs. tipo 7 na mesma profissão) — mencionado como possível gatilho para Fase 2 de IA em runtime, não especificado aqui.

## 2. Pesquisa de fontes

### 2.1 Fontes brasileiras

| Fonte | O que oferece | Acesso | Custo | Adequação hoje |
|---|---|---|---|---|
| **CAGED/RAIS (Novo CAGED, Ministério do Trabalho — PDET)** | Microdados de admissão/desligamento (CAGED) e vínculo empregatício anual (RAIS), por CBO (ocupação), CNAE (setor), faixa etária, remuneração, UF/município. Série histórica desde 1996 (CAGED) e anual (RAIS). | Gratuito, download de microdados via FTP (`ftp://ftp.mtps.gov.br/pdet/microdados/`) em `.txt`/CSV, ou consulta agregada via portal PDET. Existe API (documentada no próprio PDET), mas o grosso do dado histórico é microdado bruto. | Gratuito para o cidadão. | **Melhor fonte de "verdade" para salário/demanda no Brasil**, mas exige ETL real: nenhum endpoint já devolve "salário júnior/pleno/sênior por profissão" pronto — senioridade tem que ser aproximada por faixa etária/tempo de vínculo, e mapear "profissão da plataforma" → CBO é trabalho de curadoria, não engenharia trivial. |
| **Base dos Dados (`basedosdados.org`)** | RAIS e CAGED já tratados, disponibilizados como tabelas SQL no Google BigQuery (datalake público), incluindo série histórica completa. | Conta gratuita do Google Cloud + BigQuery; 1 TB de consulta gratuita por mês. | Gratuito dentro da cota. | **Melhor caminho prático para o protótipo**: evita reimplementar o ETL de microdado bruto do zero — consulta SQL direto no dado já limpo. Recomendado como fonte primária de um pipeline de curadoria offline (não runtime). |
| **IBGE — PNAD Contínua (via SIDRA)** | Indicadores trimestrais de mercado de trabalho: massa salarial, rendimento médio, ocupação, por CBO agregado (grupos, não CBO de 6 dígitos completo). | Gratuito, via sistema SIDRA (agregados só, não microdado bruto desde nov/2021). | Gratuito. | Bom para indicador de **tendência macro** (ocupação total em alta/queda por grande grupo), fraco para granularidade por profissão específica da plataforma. Complementar, não substitui CAGED/RAIS. |
| **Catho, Robert Half, Michael Page, Hays — guias salariais anuais** | Faixas salariais por cargo/senioridade/região, publicadas anualmente em PDF, gratuitas. | Download público, sem API. | Gratuito (mas sem licença explícita para uso comercial redistribuído — checar termos de cada publicação antes de citar números). | Bom para **triangular/validar** os números vindos de CAGED/RAIS (que são só CLT formal) contra o que o mercado de recrutamento privado está de fato pagando. Atualização manual, anual — não automatizável. |
| **Glassdoor Brasil / LinkedIn Salary** | Dado de salário autorreportado por usuário, granularidade por empresa/cargo. | API pública **descontinuada** — desde 2024 o Glassdoor só oferece acesso via parceria enterprise, sem tabela de preço pública. LinkedIn Salary não tem API pública de dado agregado. | Sob consulta/negociação direta (enterprise); inviável para um protótipo sem verba de licenciamento. | **Descartado para esta fase.** Reavaliar só se houver orçamento de licenciamento definido (decisão de produto pendente, não de engenharia). |

### 2.2 Fontes/metodologias internacionais (grounding, não dado direto do Brasil)

| Fonte | O que oferece | Acesso | Adequação |
|---|---|---|---|
| **O*NET (onetcenter.org / services.onetcenter.org)** | Taxonomia detalhada de ~900 ocupações (padrão americano, SOC 2018): tarefas, habilidades, conhecimentos, "work activities", ocupações relacionadas. | API gratuita mediante cadastro (O*NET Web Services); dado é domínio público, mas a licença de republicação via API é não-transferível ao usuário final do seu app — ok para uso interno da plataforma. Requer atribuição visível. | Não tem cobertura Brasil, mas é a **melhor fonte estruturada de "quais habilidades/tarefas compõem essa profissão"** e de ocupações adjacentes ("related occupations") — útil como grounding estrutural para os indicadores de habilidades emergentes/em declínio e carreiras adjacentes, mesmo sem número de salário aproveitável. |
| **WEF Future of Jobs Report** (mais recente: edição 2025) | Skills em alta/queda projetadas 2025-2030 globalmente (ex.: IA/big data, redes/cibersegurança, pensamento criativo em alta; destreza manual, tarefas repetitivas em queda), estimativa de líquido de vagas criadas/destruídas por setor. | Relatório PDF gratuito, sem API — extração é manual/curada. | Fonte primária para o indicador de **habilidades emergentes vs. em declínio** e para o texto qualitativo de tendência — mas é dado global (não Brasil-específico) e só projeta até 2030, nunca 2040/2050. |
| **US BLS Occupational Outlook Handbook** | Projeção de crescimento de emprego por ocupação nos EUA (10 anos), salário mediano americano. | Gratuito, dado americano. | Referência de metodologia (como comunicar "crescimento projetado" de forma responsável), não dado a citar como se fosse Brasil. |
| **Frey & Osborne (2013), "The Future of Employment"** | Score de probabilidade de automação por ocupação (o "47% dos empregos americanos em risco" que circula muito). | Paper acadêmico gratuito. | **Não recomendado como fonte de indicador numérico.** Metodologia amplamente criticada (assume ocupação = tarefa homogênea, superestimou risco de ocupações como cabeleireiro/motorista escolar, sem poder preditivo real confirmado 2013-2018) e dado de 2013/EUA. Serve no máximo como referência histórica de que "score numérico de risco de automação por profissão" é um formato editorialmente arriscado de se copiar. |
| **McKinsey Global Institute (Future of Work)** e **OECD Employment/Skills Outlook** | Relatórios sobre automação, deslocamento de tarefas, requalificação. | Gratuitos (relatórios), sem API. | Mesmo papel que WEF: grounding qualitativo para o texto de tendência, não fonte de número duro. |
| **LinkedIn Emerging Jobs Report** | Lista de profissões emergentes por crescimento de vaga postada na plataforma. | Relatório, edições esparsas, sem API pública de dado bruto. | Complementar, baixa prioridade — cobertura Brasil inconsistente entre edições. |

### 2.3 Conclusão da pesquisa

Não existe hoje uma fonte única, gratuita, com API pronta, que devolva "salário júnior/pleno/sênior + demanda + risco de automação" por profissão no Brasil. O caminho viável para um protótipo sem verba de licenciamento é: **CAGED/RAIS via Base dos Dados (BigQuery) como fonte primária de número** (salário, demanda/saldo de admissões), **triangulado** com guias salariais privados gratuitos, e **O*NET + WEF Future of Jobs como grounding qualitativo** (habilidades, tarefas, ocupações adjacentes, tendência direcional) — nunca como fonte de score numérico de risco de automação. Esse ETL é trabalho real (curadoria + engenharia de dados), consistente com o que o backlog já registrava ("gargalo é fonte/licenciamento de dado, não engenharia" — mais preciso dizer: gargalo é *curadoria/ETL*, já que as fontes em si são gratuitas).

## 3. Indicadores definidos

| # | Indicador | Por que importa para a audiência (estudante/transição, não analista de RH) | Fonte proposta |
|---|---|---|---|
| 1 | **Faixa salarial por senioridade** (júnior/pleno/sênior, CLT, nacional) | Pergunta nº 1 de quem está decidindo carreira — âncora concreta e comparável entre profissões. | CAGED/RAIS via Base dos Dados (agregado por CBO, senioridade aproximada por faixa etária/tempo de vínculo), triangulado com guias salariais privados. Mantém o formato já usado em `careerMarketData.ts`. |
| 2 | **Demanda/tendência de crescimento** (Alta/Média/Baixa + texto) | Evita escolher uma área saturada ou já em contração sem saber. | Saldo de admissões/desligamentos por CBO (Novo CAGED, série temporal) para o "hoje"; PNAD Contínua para tendência macro do grande grupo ocupacional. |
| 3 | **Exposição a automação por IA** (Baixo/Médio/Alto, qualitativo — nunca % numérico) | Pergunta que todo adolescente hoje já faz espontaneamente ("essa profissão vai sumir com IA?") — precisa de resposta honesta, não alarmista nem numericamente falsa-precisa. | Raciocínio qualitativo grounded em O*NET (proporção de tarefas rotineiras vs. cognitivas não-rotineiras/interpessoais da ocupação mais próxima) + WEF Future of Jobs (skills em declínio). Explicitamente **não** reciclar o score Frey & Osborne (seção 2.2). |
| 4 | **Habilidades emergentes vs. em declínio** | Acionável — indica o que estudar/priorizar, diferente de dado só descritivo. | WEF Future of Jobs Report (lista global de skills em alta/queda) cruzado com O*NET Skills/Knowledge da ocupação equivalente. |
| 5 | **Principais setores** (já existe) | Ajuda a visualizar "onde" a profissão é exercida na prática (empresa grande, público, clínica, startup). | Mantido de `careerMarketData.ts`; cross-checado com CNAE dominante do CBO em CAGED/RAIS. |
| 6 | **Formação/trilha educacional associada** (tipo de curso, não ranking de instituição) | Estudante de ensino médio precisa do elo direto "quero ser X → curso/caminho Y" para decidir vestibular/curso técnico. | Curadoria manual (sem API estruturada boa para isso); não sobrepõe com o item de backlog de ranking de faculdades — aqui é só "tipo de formação". |
| 7 | **Carreiras adjacentes / pivots possíveis** | Reduz a ansiedade de "escolha errada = travado para sempre" — mostra que a decisão tem saídas laterais. | O*NET "related occupations" como estrutura, curado/traduzido manualmente para o catálogo de ~20 profissões da plataforma. |
| 8 | **Cenário hoje x horizonte futuro** (qualitativo: resumo + oportunidades + riscos) — já existe para 2030 | É o "e daí" narrativo que amarra os números acima numa história compreensível. | Combinação de todos os indicadores acima, redigido com apoio de IA (ver seção 5) e revisão humana. **Horizonte único recomendado: ~2030-2032** (ver seção 7 sobre por que descartar 2040/2050 como datas literais). |

## 4. Modelo de dados

Evolução de `src/data/careerMarketData.ts` + `src/data/professionFutureData.ts`, unificando os dois em uma única estrutura por profissão (ver seção 6 sobre por que unificar):

```ts
export interface ProfessionFutureVision {
  /** Mesma chave usada pelo catálogo de profissões da plataforma — ver nota de alinhamento na seção 7. */
  professionKey: string;
  profession: string; // nome de exibição, ex. "Desenvolvimento de Software"

  salaryBands: {
    junior: number;
    pleno: number;
    senior: number;
    currency: 'BRL';
    asOf: string;          // período de referência do dado, ex. "RAIS 2025 / CAGED jul-2026"
    sourceNote: string;    // ex. "CAGED/RAIS via Base dos Dados, triangulado com guia salarial Catho 2026"
  };

  demand: {
    level: 'Alta' | 'Média' | 'Baixa';
    trendText: string;
    sourceNote: string;
  };

  automationExposure: {
    level: 'Baixo' | 'Médio' | 'Alto';
    rationale: string;     // texto curto explicando o porquê, nunca só o rótulo
    sourceNote: string;
  };

  topSectors: string[];

  skillsShift: {
    emerging: string[];
    declining: string[];
  };

  educationPaths: string[]; // tipos de formação, não instituições

  adjacentCareers: string[];

  todayVsFuture: {
    today: string;
    horizon: {
      year: string;          // "2030", nunca 2040/2050 como dado numérico (ver seção 7)
      summary: string;
      opportunities: string[];
      risks: string[];
    };
  };

  /** Camada opcional, só presente quando/se a Fase 2 (IA em runtime) existir — ver seção 5. */
  aiScenarios?: {
    generatedAt: string;
    model: string;           // ex. "claude-sonnet-5"
    scenarios: Array<{
      id: string;
      label: 'provável' | 'disruptivo';
      narrative: string;
      opportunities: string[];
      risks: string[];
      skillsToWatch: string[];
    }>;
    disclaimer: string;       // sempre presente, nunca omitido na renderização
  };
}
```

Notas de design:
- `salaryBands`/`demand`/`topSectors` mantêm o shape de `MarketData` já existente (`careerMarketData.ts`) — migração é aditiva, não breaking.
- `todayVsFuture` mantém o shape de `ProfessionFutureData` já existente (`professionFutureData.ts`) — mesma lógica.
- `sourceNote`/`asOf` são novos e obrigatórios: nenhum número aparece na UI sem indicar de onde veio e quando foi atualizado — mitiga o risco de apresentar estimativa como fato absoluto (ver seção 7).
- `aiScenarios` é a única parte da estrutura que pode ser gerada por IA; todo o resto (seções 3.1-3.7) é dado curado — ver decisão de arquitetura abaixo.

## 5. Arquitetura de consulta/geração — decisão

Comparação das 4 opções levantadas no pedido:

| Opção | Custo | Atualidade | Confiabilidade | Risco editorial |
|---|---|---|---|---|
| (a) Dado curado, versionado no repo | Baixo (esforço de curadoria pontual/periódico) | Baixa por padrão (fica desatualizado sem processo) | Alta (revisão humana) | Baixo |
| (b) API paga/licenciada | Alto (Glassdoor/LinkedIn são enterprise-only sem preço público) | Alta | Alta | Baixo, mas **inviável agora** (sem verba, ver seção 2.1) |
| (c) Geração por IA grounded em indicadores curados (padrão do simulador) | Custo de chamada Anthropic por geração (não por request de usuário, se cacheado/pré-gerado) | Média (depende de quando o grounding foi atualizado) | Média — depende 100% da qualidade do grounding e do classificador | Médio — mitigável com tool-use forçado + classificador + disclaimer, mas nunca zero quando o público inclui menores |
| (d) Híbrido | — | — | — | — |

**Decisão: híbrido, mas faseado, com uma restrição forte — números nunca são gerados por IA, só elaborados a partir de dado curado.**

- **Números (salário, demanda, automação-como-rótulo) são sempre dado curado** (opção a), atualizado por um processo periódico de ETL sobre CAGED/RAIS/Base dos Dados (seção 2.1) — nunca "inventados" ou extrapolados por um modelo de linguagem. Isso segue a mesma filosofia do simulador (`professionKey` fechado, referência estruturada pré-escrita no servidor) aplicada a dado quantitativo: o modelo não tem liberdade sobre *o quê* (o número), só pode ter liberdade sobre *como* comunicar um número já dado.
- **Texto narrativo/qualitativo** (o "cenário hoje x futuro", oportunidades, riscos, skills a observar) é onde IA agrega valor real — é exatamente o tipo de elaboração textual que o padrão do simulador já valida (Sonnet elabora em cima de uma referência estruturada, nunca inventa a situação do zero).
- **Fase 1 (MVP, esta spec)**: **zero chamada de IA em runtime.** O texto narrativo é pré-escrito com apoio de IA offline (mesmo fluxo humano+IA já usado para escrever `professionFutureData.ts` hoje, e para os `story-beats` do simulador), revisado por humano, e commitado como dado estático — igual ao que já existe. Justificativa: no estágio de protótipo, sem verba de licenciamento e com uma feature que **não é personalizada por usuário** (o cenário de "Dev de Software" é o mesmo para todo mundo que olha essa profissão), gerar em runtime não compra nada — só adiciona custo de API, latência, e uma nova superfície de guardrail (classificador, rate limit, gate de consentimento de menor) para resolver um problema que dado estático já resolve igual de bem. Isso é consistente com o próprio padrão do simulador: lá, a IA existe porque a narrativa *precisa* variar por escolha do usuário a cada turno — aqui não há esse eixo de variação.
- **Fase 2 (evolução, condicional)**: geração por IA em runtime só se/quando surgir uma razão real de personalização — por exemplo, cruzar o cenário com a persona do Eneagrama/RIASEC do próprio usuário ("como *você*, perfil investigativo, tende a se sair nessa transição"), o que o dado estático não pode fazer. Só nesse ponto se justifica reaproveitar o stack completo de guardrail do simulador: tool-use forçado (schema `{ scenarios: [...] }`, nunca texto livre), Claude Haiku como classificador secundário sobre toda a saída antes de persistir/devolver, fallback seguro se o classificador falhar, rate limit por usuário (mesmo problema de custo por chamada paga), e — **decisão nova desta spec** — os mesmos 3 endpoints do simulador já ficam atrás de `RequiresGuardianConsentGuard`; um endpoint de geração de cenário por IA deveria seguir o mesmo precedente (qualquer conteúdo gerado por LLM e exposto a um usuário potencialmente menor de idade passa pelo gate de consentimento do responsável, não só o simulador). Cache por `professionKey` (não por usuário, a menos que personalizado) evita regenerar a cada request.

Isso responde diretamente ao pedido de "não apresentar previsão gerada por IA como fato para menores de idade": na Fase 1 não há geração em runtime nenhuma para causar esse risco — o texto passou por revisão humana antes de ir ao ar, exatamente como o dado hoje em `professionFutureData.ts`. O risco só reaparece na Fase 2, e nesse ponto o guardrail descrito acima já existe para mitigá-lo, mais o disclaimer obrigatório do modelo de dados (seção 4).

## 6. Sobreposição com Relatórios > Mercado — decisão

Hoje existem dois lugares que fariam a mesma pergunta ("presente e futuro desta profissão"): a aba Mercado dentro de Relatórios (`MarketAnalysisSection` + `FutureComparisonToggle`/`ProfessionFutureSection`, estático, sempre visível dentro do fluxo linear do relatório) e a nova `FutureVisionPage` (`/dashboard/futuro`, hoje placeholder, pensada como exploração interativa e independente).

**Decisão: não duplicar dado — unificar a fonte, manter as duas telas com papéis diferentes.**

- `docs/product.md` já lista "presente e futuro das vagas" como parte do **relatório completo** — não dá para simplesmente remover esse conteúdo de dentro de Relatórios e obrigar o usuário a sair do relatório para vê-lo; isso quebraria o fluxo linear que o relatório promete.
- Ao mesmo tempo, manter duas fontes de dado hand-written (`careerMarketData.ts` + `professionFutureData.ts` de um lado, uma futura estrutura própria de `FutureVisionPage` do outro) é o tipo de duplicação que já causou dívida em outras partes do projeto (ver o histórico de bugs de dessincronia no backlog).
- **Solução concreta**: `ProfessionFutureVision` (seção 4) vira a única fonte de dado para os dois lugares.
  - **Relatórios > Mercado** continua exatamente como está hoje na experiência do usuário — compacto, estático, dentro do fluxo linear do relatório, sem custo de IA, sem nova UI. Só passa a ler de `ProfessionFutureVision` em vez de duas estruturas separadas (`MarketAnalysisSection` lê `salaryBands`/`demand`/`topSectors`; `ProfessionFutureSection` lê `todayVsFuture`). Ganha um link `Ver visão completa de futuro →` ao final do toggle "Hoje x 2030", apontando para `/dashboard/futuro?profession=<key>`.
  - **`FutureVisionPage`** absorve o papel de "deep dive": mostra tudo que `ProfessionFutureVision` tem (incluindo os indicadores novos que Relatórios não tem espaço para mostrar — `automationExposure`, `skillsShift`, `adjacentCareers`, `educationPaths`) e, quando existir (Fase 2), a camada `aiScenarios` interativa. A promessa atual do placeholder ("até 3 cenários para 2030/2040/2050, ramos clicáveis") precisa ser reescrita — ver seção 7, item de risco sobre falsa precisão temporal.
- Extração de componente: `MarketAnalysisSection`/`ProfessionFutureSection` (hoje em `src/components/reports/`) deveriam mover para uma pasta compartilhada (ex. `src/components/career/`) consumida tanto por `MarketTab.tsx` (Relatórios) quanto por `FutureVisionPage.tsx` — evita reimplementar a lógica de "profissão sem dado ainda" (mensagem de fallback) duas vezes.

Isso não é "a nova tela substitui a antiga" nem "convivem sem relação" — é uma unificação de dado com duas superfícies de apresentação propositalmente diferentes (resumo embutido no relatório vs. exploração dedicada), que é o padrão mais barato de manter e o que gera menos risco de as duas telas mostrarem números diferentes para a mesma profissão.

## 7. Riscos e decisões de produto pendentes

- **Falsa precisão temporal**: o placeholder atual de `FutureVisionPage` promete cenários distintos para 2030, 2040 e 2050. Nenhuma fonte de dado real (nem CAGED/RAIS, que são retrospectivos, nem WEF, que projeta só até 2030) sustenta uma previsão de emprego por profissão específica a 20-30 anos. **Recomendação**: descomprometer o produto dessa promessa — um único horizonte (~2030-2032), com no máximo 2 variações qualitativas ("cenário provável" vs. "cenário disruptivo"), cada uma claramente rotulada como estimativa, não previsão.
- **Licenciamento**: CAGED/RAIS/O*NET são gratuitos, mas guias salariais privados (Catho, Robert Half etc.) têm termos de uso não totalmente claros para redistribuição de números extraídos — checar antes de citar valores específicos publicamente atribuídos a essas fontes; preferir usá-los só para validação cruzada interna, citando CAGED/RAIS como fonte pública no produto.
- **Disclaimer obrigatório**: todo conteúdo desta feature (mesmo 100% dado curado na Fase 1) precisa deixar explícito que é estimativa baseada em dado histórico/tendência, não garantia — decisão de produto já resolvida a favor do disclaimer sempre visível (não é opt-in escondido), dado o histórico do projeto de cuidado editorial com público menor de idade (guardrails do simulador).
- **Cobertura de profissões fragmentada entre catálogos** `[gap identificado nesta spec]`: o catálogo de `careerMarketData.ts`/`professionFutureData.ts` (Advocacia, Psicologia, Empreendedorismo, RH, Desenvolvimento de Software, Ciência de Dados) **não é o mesmo conjunto** das 5 profissões do simulador (Dev de Software, UX/UI, Gerente de Produto, RH, Gerente de Projetos) — só "Desenvolvimento de Software" e "RH" aparecem nos dois. Antes de expandir `ProfessionFutureVision`, alinhar as chaves (`professionKey`) entre os três catálogos (simulador, mercado, e o catálogo completo de ~20 profissões em `ProfessionCards.tsx`) evita o mesmo tipo de dessincronia que já causou bug real em outras partes do projeto (ver histórico de `docs/architecture.md`).
- **Precisão de "senioridade" aproximada por faixa etária**: CAGED/RAIS não têm campo direto de "júnior/pleno/sênior" — a aproximação por faixa etária/tempo de vínculo é uma escolha metodológica que precisa ficar documentada no `sourceNote` de cada entrada, não apresentada como se fosse um campo oficial da fonte.
- **Decisão de produto pendente**: se/quando a Fase 2 (IA em runtime, cenário personalizado por persona) faz sentido — depende de haver sinal de que usuários querem esse nível de personalização, não uma decisão de engenharia.

## 8. Plano faseado

- **Fase 0 (esta spec)** — decisão registrada, sem código.
- **Fase 1 (MVP)**:
  - Unificar `careerMarketData.ts` + `professionFutureData.ts` em `ProfessionFutureVision` (seção 4), com os 4 indicadores novos (`automationExposure`, `skillsShift`, `educationPaths`, `adjacentCareers`) curados manualmente com apoio das fontes da seção 2 para as 6 profissões já cobertas.
  - Alinhar `professionKey` entre catálogo de mercado, simulador e `ProfessionCards.tsx` (resolve o gap da seção 7).
  - Extrair componentes de apresentação para pasta compartilhada; `FutureVisionPage` passa a renderizar dado real (seleção de profissão + toggle de horizonte), substituindo o placeholder.
  - Relatórios > Mercado ganha o link cruzado para a nova página.
  - Sem endpoint de backend novo — client-only, dado estático versionado no repo, como hoje.
- **Fase 2**:
  - Pipeline semi-automatizado de atualização (script que consulta Base dos Dados/CAGED/RAIS periodicamente e gera um diff para revisão humana — nunca publica automaticamente).
  - Se houver caso de personalização real: geração de `aiScenarios` em runtime, com o stack completo de guardrail descrito na seção 5 (tool-use forçado, classificador Haiku, rate limit, `RequiresGuardianConsentGuard`).
- **Fase 3**:
  - Granularidade regional de salário.
  - Expansão de cobertura para as demais profissões do catálogo (mesma priorização de risco de conteúdo já usada pelo simulador — profissões de baixo risco primeiro).

## 9. Critérios de teste

**Funcionais**:
- Teste de integridade de catálogo: toda `professionKey` presente no catálogo do simulador e em `ProfessionCards.tsx` que tenha dado de mercado tem uma entrada correspondente em `ProfessionFutureVision` com a mesma chave (ou nenhuma, nunca uma chave "quase igual" mas diferente) — falha o build/CI se divergir, para não reintroduzir o gap da seção 7.
- Profissão sem dado ainda mostra a mesma mensagem de fallback ("ainda não temos... estamos ampliando") em ambas as telas (Relatórios e Visão de Futuro), não uma tela quebrada.
- Toggle "Hoje x 2030" em Relatórios continua mostrando exatamente o mesmo conteúdo que a seção equivalente em `FutureVisionPage` para a mesma profissão (mesmo dado, mesma fonte).
- Link cruzado (`Ver visão completa de futuro →`) navega para a profissão certa (`?profession=<key>` propagado corretamente).
- (Fase 2, se implementada) Schema do tool-use de `aiScenarios` é validado em runtime antes de aceitar a resposta do modelo (mesmo padrão de `scene-validation.ts` do simulador) — teste cobrindo schema malformado/truncado caindo no fallback seguro.
- (Fase 2) Classificador Haiku bloqueia conteúdo sinalizado como inseguro e cai no fallback, com o mesmo teste de "classificador falhou → tratado como inseguro" já usado no simulador.
- (Fase 2) `RequiresGuardianConsentGuard` aplicado e testado no endpoint de geração, mesmo padrão dos 3 endpoints do simulador.

**Não funcionais**:
- Fase 1: nenhuma chamada de rede bloqueante para renderizar a página — dado estático, carregamento instantâneo (mesmo padrão de Relatórios > Mercado hoje).
- Logs em JSON estruturado para qualquer evento relevante de Fase 2 (geração, classificação, fallback) seguindo a mesma convenção de nomes já usada no simulador (`simulation_scene_flagged_unsafe` etc. → equivalente `future_vision_scenario_flagged_unsafe`).
- Acessibilidade: toggle de horizonte/seleção de profissão segue o mesmo padrão já usado em `FutureComparisonToggle` (`aria-expanded`, alvo de toque ≥44px).
- (Fase 2) Rate limit e cache testados de forma real (não só mockada), seguindo o precedente de validação ao vivo já documentado em `docs/architecture.md` para o simulador — não só teste unitário com tudo mockado.

## Nota sobre `docs/backlog.md`

Este documento não requer edição do backlog agora — o item "Visão de futuro da profissão" continua registrado como P2 até esta spec ser aprovada e a Fase 1 virar trabalho de implementação priorizado.
