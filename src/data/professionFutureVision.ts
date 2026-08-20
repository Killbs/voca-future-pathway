
/**
 * Fonte única de dado de mercado + comparativo hoje x futuro por profissão —
 * unifica o que antes vivia separado em `careerMarketData.ts` (salário,
 * demanda, setores) e `professionFutureData.ts` (comparativo "Hoje x 2030"),
 * mais 4 indicadores novos (exposição a automação, mudança de habilidades,
 * trilha educacional, carreiras adjacentes). Ver `docs/visao-de-futuro-spec.md`
 * (Fase 1) para o raciocínio completo por trás de cada decisão abaixo.
 *
 * **`professionKey`** — alinhamento com o catálogo do simulador
 * (`backend/src/simulator/story-beats/index.ts`), resolvendo o gap descrito
 * na seção 7 da spec. Onde a profissão já existe no simulador, reaproveita a
 * mesma chave (`dev_software`, `hr_manager`); as demais (sem equivalente no
 * simulador) ganham uma chave nova em snake_case coerente com o padrão:
 * `advocacia`, `psicologia`, `empreendedorismo`, `ciencia_de_dados`.
 * `profession` continua sendo o nome de exibição — é a chave usada por
 * `persona.careers` (`enneagramTypes.ts`) e por `CareerSelect`/`MarketTab`
 * hoje, então o lookup por nome (`careerMarketData.find(m => m.profession
 * === careerName)`) continua funcionando sem quebrar nenhum consumidor
 * existente; `professionKey` é usado só pelo novo link cruzado e pela
 * `FutureVisionPage` (query param `?profession=<key>`).
 *
 * **Honestidade do dado**: os números de salário/demanda são os mesmos já
 * curados manualmente em `careerMarketData.ts` (mock anterior) — não foram
 * recalculados nem "refinados" nesta tarefa, porque não há acesso a
 * BigQuery/Base dos Dados/CAGED/RAIS nesta sessão. `sourceNote` documenta
 * isso explicitamente em vez de fingir precisão que o dado não tem. Os 4
 * indicadores novos usam raciocínio qualitativo alinhado à metodologia
 * descrita na spec (O*NET: proporção de tarefas rotineiras vs.
 * não-rotineiras; WEF Future of Jobs Report: habilidades em alta/queda) —
 * nunca um score numérico de risco de automação (a spec descarta
 * explicitamente Frey & Osborne por ser metodologicamente desacreditado).
 */

export interface ProfessionFutureVision {
  professionKey: string;
  profession: string;

  salaryBands: {
    junior: number;
    pleno: number;
    senior: number;
    currency: 'BRL';
    asOf: string;
    sourceNote: string;
  };

  demand: {
    level: 'Alta' | 'Média' | 'Baixa';
    trendText: string;
    sourceNote: string;
  };

  automationExposure: {
    level: 'Baixo' | 'Médio' | 'Alto';
    rationale: string;
    sourceNote: string;
  };

  topSectors: string[];

  skillsShift: {
    emerging: string[];
    declining: string[];
  };

  educationPaths: string[];

  adjacentCareers: string[];

  todayVsFuture: {
    today: string;
    horizon: {
      year: string;
      summary: string;
      opportunities: string[];
      risks: string[];
    };
  };
}

const CURATED_SALARY_SOURCE_NOTE =
  'Estimativa curada manualmente (herdada do mock anterior, careerMarketData.ts); reconciliação formal contra CAGED/RAIS via Base dos Dados pendente (Fase 2, ver docs/visao-de-futuro-spec.md, seção 8).';

const CURATED_DEMAND_SOURCE_NOTE =
  'Estimativa curada manualmente; validação contra saldo de admissões/desligamentos do Novo CAGED pendente (Fase 2).';

const AUTOMATION_SOURCE_NOTE =
  'Raciocínio qualitativo alinhado à metodologia O*NET (proporção de tarefas rotineiras vs. não-rotineiras/interpessoais) e às tendências do WEF Future of Jobs Report — não reflete um score numérico de nenhuma fonte específica (docs/visao-de-futuro-spec.md, seção 2.2, explica por que um score tipo Frey & Osborne foi descartado).';

export const professionFutureVisionData: ProfessionFutureVision[] = [
  {
    professionKey: 'advocacia',
    profession: 'Advocacia',
    salaryBands: {
      junior: 4500,
      pleno: 8000,
      senior: 15000,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: CURATED_SALARY_SOURCE_NOTE,
    },
    demand: {
      level: 'Média',
      trendText: 'Estável, com especialização em alta (digital, ambiental).',
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Médio',
      rationale:
        'Pesquisa de jurisprudência e revisão de contratos repetitivos já são cada vez mais assistidas por IA generativa; argumentação em tribunal, negociação e relação com o cliente continuam dependendo de julgamento humano.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Escritórios de Advocacia', 'Empresas (Jurídico Interno)', 'Setor Público'],
    skillsShift: {
      emerging: ['Uso de IA generativa para pesquisa jurídica', 'Direito digital e proteção de dados', 'Negociação e resolução de conflitos'],
      declining: ['Pesquisa manual de jurisprudência', 'Redação repetitiva de peças padrão'],
    },
    educationPaths: ['Graduação em Direito (Bacharelado)', 'Exame da Ordem (OAB)', 'Pós-graduação/especialização (Direito Digital, Tributário, Ambiental)'],
    adjacentCareers: ['Compliance', 'Legal Ops', 'Consultoria em Ética e Regulação de IA', 'Mediação e Arbitragem'],
    todayVsFuture: {
      today: 'Grande parte do tempo ainda vai para pesquisa manual de jurisprudência, redação de peças repetitivas e burocracia processual.',
      horizon: {
        year: '2030',
        summary:
          'IA generativa automatiza pesquisa de jurisprudência, análise de contratos e tarefas repetitivas; o valor do profissional migra para estratégia, negociação e aconselhamento humano direto.',
        opportunities: ['Advogado(a) especialista em Direito Digital e IA', 'Consultor(a) de Ética em Tecnologia', 'Legal Ops Manager'],
        risks: ['Redução de postos para paralegais e advogados juniores que hoje fazem só pesquisa e triagem', 'Pressão regulatória crescente sobre uso de IA em decisões jurídicas'],
      },
    },
  },
  {
    professionKey: 'psicologia',
    profession: 'Psicologia',
    salaryBands: {
      junior: 3000,
      pleno: 5500,
      senior: 9000,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: CURATED_SALARY_SOURCE_NOTE,
    },
    demand: {
      level: 'Alta',
      trendText: 'Em alta, especialmente em saúde mental e organizacional.',
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Baixo',
      rationale:
        'O vínculo terapêutico e o julgamento clínico em casos complexos são difíceis de automatizar; apps de triagem e monitoramento cobrem casos leves, mas não substituem a relação humana em terapia.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Clínicas e Consultórios', 'Hospitais', 'Empresas (RH)', 'Escolas'],
    skillsShift: {
      emerging: ['Saúde mental digital (telepsicologia, apps de monitoramento)', 'Psicologia organizacional e bem-estar em times remotos'],
      declining: ['Agendamento e triagem inicial manual'],
    },
    educationPaths: ['Graduação em Psicologia (Bacharelado)', 'Registro no Conselho Regional de Psicologia (CRP)', 'Especialização/pós-graduação em abordagem clínica'],
    adjacentCareers: ['Psicologia Organizacional/RH', 'Coaching', 'Pesquisa em Neurociência Comportamental', 'Consultoria em Bem-Estar Corporativo'],
    todayVsFuture: {
      today: 'Atendimento é majoritariamente individual, com agenda e triagem inicial feitas manualmente pelo próprio profissional ou uma recepção.',
      horizon: {
        year: '2030',
        summary:
          'Chatbots e apps de triagem filtram casos leves e monitoram sintomas entre sessões; o psicólogo humano concentra-se em casos complexos e no vínculo terapêutico que a IA não substitui.',
        opportunities: ['Especialista em saúde mental digital', 'Supervisor(a) clínico de ferramentas de IA terapêutica', 'Psicólogo(a) organizacional para bem-estar em times remotos'],
        risks: ['Concorrência de apps de bem-estar de baixo custo para casos leves', 'Necessidade de regulamentação clara sobre responsabilidade quando a IA erra no monitoramento'],
      },
    },
  },
  {
    professionKey: 'empreendedorismo',
    profession: 'Empreendedorismo',
    salaryBands: {
      junior: 0,
      pleno: 0,
      senior: 0,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: 'Renda varia demais para uma faixa única fazer sentido — mantido como "Variável" (herdado do mock anterior).',
    },
    demand: {
      level: 'Alta',
      trendText: 'Potencial ilimitado, mas com alto risco. Depende do setor.',
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Médio',
      rationale:
        'IA barateia partes da operação (atendimento, marketing, suporte), mas visão estratégica, negociação com investidores e tomada de decisão sob incerteza continuam sendo papel do empreendedor.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Tecnologia (Startups)', 'Varejo', 'Serviços', 'Consultoria'],
    skillsShift: {
      emerging: ['Uso de IA para operar negócios enxutos', 'Growth e aquisição de clientes orientada a dados'],
      declining: ['Operação manual de tarefas administrativas repetitivas'],
    },
    educationPaths: ['Não exige formação específica obrigatória', 'Graduação em Administração, Economia ou área correlata (comum, não obrigatória)', 'Programas de aceleração/incubação'],
    adjacentCareers: ['Product Manager', 'Consultoria de Gestão', 'Growth/Marketing', 'Investimento (Venture Capital/Anjo)'],
    todayVsFuture: {
      today: 'Abrir um negócio ainda exige montar manualmente boa parte da operação — site, atendimento, marketing e controle financeiro — geralmente com uma equipe enxuta.',
      horizon: {
        year: '2030',
        summary:
          'IA barateia a criação de produtos e a automação da operação (atendimento, marketing, parte do suporte), reduzindo o capital inicial necessário mas acelerando a concorrência.',
        opportunities: ['Fundador(a) que opera um negócio enxuto com IA cobrindo funções antes terceirizadas', 'Especialista em produtos com IA embutida nativamente'],
        risks: ['Commoditização de ideias fáceis de copiar com ferramentas de IA', 'Ciclos de mercado mais curtos, exigindo adaptação constante do modelo de negócio'],
      },
    },
  },
  {
    professionKey: 'hr_manager',
    profession: 'Recursos Humanos',
    salaryBands: {
      junior: 3500,
      pleno: 6000,
      senior: 11000,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: CURATED_SALARY_SOURCE_NOTE,
    },
    demand: {
      level: 'Alta',
      trendText: "Crescente, com foco em 'people analytics' e experiência do colaborador.",
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Médio',
      rationale:
        'Triagem de currículos e tarefas administrativas (folha, agendamento) já são parcialmente automatizadas; decisões sobre cultura, retenção e conflitos continuam exigindo julgamento humano.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Grandes Corporações', 'Consultorias de RH', 'Startups de Tecnologia'],
    skillsShift: {
      emerging: ['People Analytics', 'Experiência do colaborador em times híbridos humano-IA', 'Auditoria de viés em processos automatizados'],
      declining: ['Triagem manual de currículos', 'Processos administrativos de folha de pagamento manuais'],
    },
    educationPaths: ['Graduação em Psicologia, Administração ou Recursos Humanos', 'Especialização em Gestão de Pessoas ou People Analytics'],
    adjacentCareers: ['People Analytics', 'Employer Branding', 'Desenvolvimento Organizacional (T&D)', 'Diversidade, Equidade e Inclusão (D&I)'],
    todayVsFuture: {
      today: 'Triagem de currículos, agendamento de entrevistas e boa parte da folha de pagamento ainda passam por processos manuais ou planilhas.',
      horizon: {
        year: '2030',
        summary:
          'IA automatiza a triagem inicial de candidatos e tarefas administrativas; o profissional de RH foca em cultura organizacional, retenção e decisões de pessoas que exigem julgamento humano.',
        opportunities: ['Especialista em People Analytics', 'Gestor(a) de experiência do colaborador em times híbridos humano-IA'],
        risks: ['Viés algorítmico em processos de contratação automatizados', 'Resistência de colaboradores a decisões de RH mediadas por IA'],
      },
    },
  },
  {
    professionKey: 'dev_software',
    profession: 'Desenvolvimento de Software',
    salaryBands: {
      junior: 5000,
      pleno: 9000,
      senior: 16000,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: CURATED_SALARY_SOURCE_NOTE,
    },
    demand: {
      level: 'Alta',
      trendText: 'Contínuo e acelerado, com alta demanda por especialistas.',
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Médio',
      rationale:
        'IA generativa já automatiza boa parte da escrita de código básico e repetitivo; arquitetura de sistemas, lógica de negócio complexa e decisões de design continuam exigindo o desenvolvedor.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Tecnologia', 'Fintechs', 'Varejo', 'Saúde'],
    skillsShift: {
      emerging: ['Engenharia de prompt e uso de copilotos de IA', 'Arquitetura de sistemas distribuídos', 'Segurança de aplicações'],
      declining: ['Codificação manual de tarefas repetitivas e boilerplate'],
    },
    educationPaths: ['Graduação em Ciência da Computação, Engenharia de Software ou Análise de Sistemas', 'Cursos técnicos/bootcamps de programação (caminho alternativo comum na área)'],
    adjacentCareers: ['Engenharia de Dados', 'DevOps/SRE', 'Arquitetura de Software', 'Product Management técnico'],
    todayVsFuture: {
      today: 'Boa parte do tempo ainda é escrever, revisar e depurar código manualmente, além de reuniões de planejamento e alinhamento com outras áreas.',
      horizon: {
        year: '2030',
        summary:
          'IA generativa automatiza a escrita de código básico, deslocando o foco do desenvolvedor para arquitetura, lógica complexa e resolução de problemas de negócio.',
        opportunities: ['Especialista em IA para DevTools', 'Engenheiro(a) de Prompt para Código', 'Arquiteto(a) de Sistemas Distribuídos'],
        risks: ['Comoditização de tarefas de codificação simples', 'Necessidade de aprendizado contínuo em ritmo acelerado'],
      },
    },
  },
  {
    professionKey: 'ciencia_de_dados',
    profession: 'Ciência de Dados',
    salaryBands: {
      junior: 6000,
      pleno: 11000,
      senior: 18000,
      currency: 'BRL',
      asOf: 'Sem data de referência original registrada (dado herdado do mock anterior)',
      sourceNote: CURATED_SALARY_SOURCE_NOTE,
    },
    demand: {
      level: 'Alta',
      trendText: 'Exponencial, uma das áreas mais promissoras da década.',
      sourceNote: CURATED_DEMAND_SOURCE_NOTE,
    },
    automationExposure: {
      level: 'Médio',
      rationale:
        'Ferramentas de AutoML simplificam a modelagem preditiva básica; interpretação de resultados, definição do problema de negócio e ética de dados continuam dependendo do profissional.',
      sourceNote: AUTOMATION_SOURCE_NOTE,
    },
    topSectors: ['Tecnologia', 'Finanças', 'Saúde', 'E-commerce'],
    skillsShift: {
      emerging: ['MLOps', 'Governança e ética de dados', 'Comunicação de resultados para não-técnicos'],
      declining: ['Limpeza e organização manual de dados repetitiva', 'Modelagem preditiva básica sem apoio de AutoML'],
    },
    educationPaths: ['Graduação em Estatística, Ciência da Computação, Matemática ou Engenharia', 'Especialização/pós-graduação em Ciência de Dados ou Machine Learning'],
    adjacentCareers: ['Engenharia de Machine Learning', 'Engenharia de Dados', 'Analista de BI', 'Estrategista de IA'],
    todayVsFuture: {
      today: 'Grande parte do trabalho ainda é coletar, limpar e organizar dados antes de qualquer análise ou modelo poder ser construído.',
      horizon: {
        year: '2030',
        summary:
          'Ferramentas de AutoML e plataformas de dados integradas simplificam a pipeline técnica, exigindo mais foco em interpretação, ética e estratégia de dados do que em construção manual de modelo.',
        opportunities: ['Estrategista de IA', 'Especialista em Ética e Governança de Dados', 'Engenheiro(a) de MLOps'],
        risks: ['Automação da modelagem preditiva básica reduz demanda por tarefas repetitivas de modelagem', 'Viés em algoritmos de IA exige supervisão humana constante'],
      },
    },
  },
];

export const findProfessionFutureVisionByName = (profession: string): ProfessionFutureVision | undefined =>
  professionFutureVisionData.find((entry) => entry.profession === profession);

export const findProfessionFutureVisionByKey = (professionKey: string): ProfessionFutureVision | undefined =>
  professionFutureVisionData.find((entry) => entry.professionKey === professionKey);
