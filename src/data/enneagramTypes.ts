
export interface EnneagramType {
  id: number;
  name: string;
  professionalTitle: string;
  description: string;
  motivation: string;
  fear: string;
  careers: string[];
  keyCompetencies: string[];
  workStyle: string[];
}

export const enneagramTypes: EnneagramType[] = [
  {
    id: 1,
    name: "O Reformador",
    professionalTitle: "O Perfeccionista Ético",
    description: "Racionais e idealistas, os tipos 1 são éticos e prezam pela ordem. Buscam a perfeição e temem cometer erros.",
    motivation: "Ser bom, correto e equilibrado.",
    fear: "Ser mau, corrupto ou defeituoso.",
    careers: ["Advocacia", "Auditoria", "Gestão de Qualidade", "Engenharia de Processos"],
    keyCompetencies: ["Atenção aos Detalhes", "Organização", "Ética", "Disciplina"],
    workStyle: ["Estruturado", "Independente", "Baseado em Regras"],
  },
  {
    id: 2,
    name: "O Ajudador",
    professionalTitle: "O Conector Empático",
    description: "Interpessoais e generosos, os tipos 2 são empáticos e buscam ser amados e necessários na vida dos outros.",
    motivation: "Ser amado e apreciado.",
    fear: "Ser indigno do amor dos outros.",
    careers: ["Psicologia", "Recursos Humanos", "Enfermagem", "Coaching"],
    keyCompetencies: ["Empatia", "Comunicação", "Colaboração", "Inteligência Emocional"],
    workStyle: ["Colaborativo", "Focado em Pessoas", "Ambiente de Suporte"],
  },
  {
    id: 3,
    name: "O Realizador",
    professionalTitle: "O Empreendedor Carismático",
    description: "Orientados para o sucesso e pragmáticos, os tipos 3 são adaptáveis, charmosos e, por vezes, excessivamente preocupados com a imagem.",
    motivation: "Ser valioso e bem-sucedido.",
    fear: "Não ter valor ou ser um fracasso.",
    careers: ["Empreendedorismo", "Vendas", "Marketing", "Gestão Executiva"],
    keyCompetencies: ["Ambição", "Adaptabilidade", "Networking", "Orientação a Resultados"],
    workStyle: ["Dinâmico", "Competitivo", "Orientado a Metas"],
  },
  {
    id: 4,
    name: "O Individualista",
    professionalTitle: "O Criativo Sensível",
    description: "Sensíveis e introspectivos, os tipos 4 são expressivos e buscam criar uma identidade única, temendo não ter significado.",
    motivation: "Encontrar sua identidade e significado.",
    fear: "Não ter identidade ou importância pessoal.",
    careers: ["Design Gráfico", "Artes", "Música", "Escrita Criativa"],
    keyCompetencies: ["Criatividade", "Introspecção", "Originalidade", "Expressividade"],
    workStyle: ["Autônomo", "Flexível", "Inspirador"],
  },
  {
    id: 5,
    name: "O Investigador",
    professionalTitle: "O Especialista Analítico",
    description: "Intensos e cerebrais, os tipos 5 são perceptivos e inovadores, buscando conhecimento e temendo ser inúteis ou incompetentes.",
    motivation: "Ser capaz e competente.",
    fear: "Ser inútil, incapaz ou impotente.",
    careers: ["Ciência de Dados", "Pesquisa", "Desenvolvimento de Software", "Análise de Sistemas"],
    keyCompetencies: ["Análise Crítica", "Pesquisa", "Autonomia", "Inovação"],
    workStyle: ["Independente", "Focado em Dados", "Ambiente Silencioso"],
  },
  {
    id: 6,
    name: "O Leal",
    professionalTitle: "O Estrategista Confiável",
    description: "Comprometidos e orientados para a segurança, os tipos 6 são responsáveis e buscam apoio, temendo a falta de orientação.",
    motivation: "Ter segurança e apoio.",
    fear: "Ficar sem apoio ou orientação.",
    careers: ["Gestão de Projetos", "Direito", "Segurança da Informação", "Compliance"],
    keyCompetencies: ["Planejamento", "Lealdade", "Análise de Riscos", "Trabalho em Equipe"],
    workStyle: ["Estruturado", "Colaborativo", "Previsível"],
  },
  {
    id: 7,
    name: "O Entusiasta",
    professionalTitle: "O Inovador Otimista",
    description: "Otimistas e espontâneos, os tipos 7 são versáteis e buscam novas experiências, temendo a dor e a privação.",
    motivation: "Ser feliz e satisfeito, evitando a dor.",
    fear: "Ficar preso no sofrimento.",
    careers: ["Marketing de Eventos", "Turismo", "Jornalismo", "Inovação de Produtos"],
    keyCompetencies: ["Otimismo", "Criatividade", "Versatilidade", "Comunicação"],
    workStyle: ["Flexível", "Dinâmico", "Multitarefa"],
  },
  {
    id: 8,
    name: "O Desafiador",
    professionalTitle: "O Líder Assertivo",
    description: "Autoconfiantes e assertivos, os tipos 8 são decididos e protetores, buscando controlar seu próprio destino e temendo ser controlados.",
    motivation: "Proteger-se e controlar seu próprio destino.",
    fear: "Ser controlado ou prejudicado por outros.",
    careers: ["Liderança Executiva", "Empreendedorismo", "Advocacia de Litígio", "Direção de Vendas"],
    keyCompetencies: ["Liderança", "Assertividade", "Tomada de Decisão", "Negociação"],
    workStyle: ["Autônomo", "Desafiador", "Direto"],
  },
  {
    id: 9,
    name: "O Pacificador",
    professionalTitle: "O Mediador Harmonioso",
    description: "Receptivos e tranquilizadores, os tipos 9 são agradáveis e buscam a paz interior e exterior, temendo a perda e a separação.",
    motivation: "Manter a paz interior e a harmonia.",
    fear: "Perda, separação e conflito.",
    careers: ["Mediação de Conflitos", "Recursos Humanos", "Terapia", "UX Design"],
    keyCompetencies: ["Mediação", "Paciência", "Diplomacia", "Escuta Ativa"],
    workStyle: ["Colaborativo", "Estável", "Ambiente Harmonioso"],
  },
];
