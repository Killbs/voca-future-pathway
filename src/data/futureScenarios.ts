
export interface Scenario {
  title: string;
  description: string;
  skills: string[];
  opportunities: string[];
  threats: string[];
  sources: string[];
}

export interface YearScenario {
  optimistic: Scenario;
  neutral: Scenario;
  pessimistic: Scenario;
}

export interface ProfessionFuture {
  id: string;
  name: string;
  scenarios: {
    '2030': YearScenario;
    '2040': YearScenario;
    '2050': YearScenario;
  };
}

export const futureScenarios: ProfessionFuture[] = [
  {
    id: "dev",
    name: "Desenvolvedor(a) de Software",
    scenarios: {
      '2030': {
        optimistic: {
          title: "Arquiteto de IA e Humano",
          description: "A IA se torna uma co-piloto indispensável. O desenvolvedor foca em arquitetura de sistemas complexos, ética de IA e na interface criativa entre humanos e máquinas. A produtividade aumenta em 30-50%.",
          skills: ["Arquitetura de Sistemas Distribuídos", "Engenharia de Prompt", "Ética e Governança de IA", "Design de API"],
          opportunities: ["Criação de IAs especializadas", "Consultoria de automação", "Desenvolvimento de 'low-code' generativo"],
          threats: ["Dependência excessiva de ferramentas de IA", "Desvalorização de tarefas de codificação básicas"],
          sources: ["McKinsey - 'The state of AI in 2023'", "GitHub - '2023 State of the Octoverse'"]
        },
        neutral: {
          title: "Desenvolvedor Aumentado",
          description: "Ferramentas de IA automatizam testes e código boilerplate. O foco muda para integração de sistemas, manutenção e resolução de bugs complexos. A demanda continua alta, mas as tarefas mudam.",
          skills: ["CI/CD", "Debugging avançado", "Segurança de Software (DevSecOps)", "Integração de APIs"],
          opportunities: ["Especialização em plataformas de nuvem", "Manutenção de sistemas legados com IA"],
          threats: ["Estagnação de carreira se não houver adaptação", "Aumento da complexidade de manutenção"],
          sources: ["Forrester - 'The Future Of Software Development'"]
        },
        pessimistic: {
          title: "Comoditização do Código",
          description: "A IA generativa se torna tão boa que a maioria das tarefas de desenvolvimento é automatizada. A demanda por desenvolvedores 'juniores' cai drasticamente, com o mercado focando em poucos especialistas sêniores.",
          skills: ["Supervisão de IA", "Validação de código gerado", "Gerenciamento de projetos de automação"],
          opportunities: ["Cargos de gestão de 'frotas de IAs'", "Auditoria de código gerado por IA"],
          threats: ["Redução massiva de vagas para nível de entrada", "Pressão salarial para baixo em tarefas comuns"],
          sources: ["World Economic Forum - 'Future of Jobs Report 2023'"]
        }
      },
      '2040': {
        optimistic: {
          title: "Orquestrador de Sistemas Autônomos",
          description: "O desenvolvimento de software é quase totalmente autônomo. O profissional define os objetivos de negócio e a ética, e a IA constrói, testa e implementa. O foco é na estratégia e no impacto.",
          skills: ["Pensamento Sistêmico", "Ética de Sistemas Autônomos", "Modelagem de Negócios", "Liderança"],
          opportunities: ["Criação de 'empresas autônomas'", "Novos papéis em governança de IA"],
          threats: ["A barreira de entrada para a área se torna extremamente alta", "Risco de sistemas autônomos com falhas catastróficas"],
          sources: ["Gartner - 'Hype Cycle for Artificial Intelligence'"]
        },
        neutral: {
            title: "Engenheiro de Confiabilidade de IA",
            description: "Com a maioria do código sendo gerado por IA, o papel principal do humano é garantir que os sistemas sejam seguros, justos e confiáveis. É um papel de alta responsabilidade.",
            skills: ["Engenharia de Confiabilidade (SRE)", "Auditoria de Algoritmos", "Cibersegurança Avançada"],
            opportunities: ["Especialização em 'IA Explicável' (XAI)", "Regulação e compliance de IA"],
            threats: ["Alta pressão e responsabilidade por falhas de IA", "Necessidade de conhecimento multidisciplinar (leis, ética)"],
            sources: ["Accenture - 'Technology Vision 2024'"]
        },
        pessimistic: {
            title: "O Fim do Desenvolvedor Tradicional",
            description: "A IA atinge um nível de autonomia que dispensa a intervenção humana na maioria dos projetos. A profissão de desenvolvedor, como a conhecemos, se torna um nicho para sistemas legados ou pesquisa acadêmica.",
            skills: ["Manutenção de sistemas críticos legados", "Pesquisa em IA fundamental"],
            opportunities: ["Migração para outras áreas estratégicas", "Empreendedorismo com IAs prontas"],
            threats: ["Obsolescência da maioria das habilidades de programação atuais", "Extinção da carreira como uma opção em massa"],
            sources: ["Opiniões de futuristas como Ray Kurzweil"]
        }
      },
      '2050': {
        optimistic: {
            title: "Designer de Realidades Sintéticas",
            description: "Com a computação onipresente, o desenvolvedor evolui para criar ecossistemas e realidades digitais inteiras, definindo as regras físicas e sociais desses novos mundos.",
            skills: ["World Building", "Economia Digital", "Psicologia Social Computacional"],
            opportunities: ["Criação de metaversos personalizados", "Desenvolvimento de IAs com consciência simulada"],
            threats: ["Dilemas éticos de poder e controle sem precedentes", "Blur entre realidade e simulação"],
            sources: ["Projeções de ficção científica e filósofos da tecnologia"]
        },
        neutral: {
            title: "Curador de IA",
            description: "Os humanos atuam como curadores, selecionando, combinando e refinando IAs pré-existentes para resolver novos problemas, de forma similar a um DJ que mixa músicas.",
            skills: ["Curadoria de modelos de IA", "Pensamento criativo e combinatório"],
            opportunities: ["Resolução de problemas complexos combinando diferentes IAs"],
            threats: ["Perda da capacidade de criar do zero", "Dependência de 'bibliotecas' de IA"],
            sources: ["MIT Technology Review - 'The future of programming'"]
        },
        pessimistic: {
            title: "Profissão Histórica",
            description: "A programação se torna como o latim: uma linguagem morta estudada por historiadores para entender como nossa civilização digital foi construída. Não é mais uma profissão ativa.",
            skills: ["Arqueologia Digital", "História da Tecnologia"],
            opportunities: ["Carreiras acadêmicas e de museologia"],
            threats: ["Irrelevância completa no mercado de trabalho ativo"],
            sources: ["Cenários hipotéticos de singularidade tecnológica"]
        }
      }
    }
  }
];

