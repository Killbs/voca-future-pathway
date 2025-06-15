
export interface EnneagramType {
  id: number;
  name: string;
  description: string;
  motivation: string;
  fear: string;
  careers: string[];
}

export const enneagramTypes: EnneagramType[] = [
  {
    id: 1,
    name: "O Reformador",
    description: "Racionais e idealistas, os tipos 1 são éticos e prezam pela ordem. Buscam a perfeição e temem cometer erros.",
    motivation: "Ser bom, correto e equilibrado.",
    fear: "Ser mau, corrupto ou defeituoso.",
    careers: ["Advocacia", "Auditoria", "Gestão de Qualidade", "Engenharia", "Medicina", "Consultoria de Processos"],
  },
  {
    id: 2,
    name: "O Ajudador",
    description: "Interpessoais e generosos, os tipos 2 são empáticos e buscam ser amados e necessários na vida dos outros.",
    motivation: "Ser amado e apreciado.",
    fear: "Ser indigno do amor dos outros.",
    careers: ["Psicologia", "Recursos Humanos", "Enfermagem", "Assistência Social", "Coaching", "Relações Públicas"],
  },
  {
    id: 3,
    name: "O Realizador",
    description: "Orientados para o sucesso e pragmáticos, os tipos 3 são adaptáveis, charmosos e, por vezes, excessivamente preocupados com a imagem.",
    motivation: "Ser valioso e bem-sucedido.",
    fear: "Não ter valor ou ser um fracasso.",
    careers: ["Empreendedorismo", "Vendas", "Marketing", "Gestão Executiva", "Consultoria de Negócios", "Política"],
  },
  {
    id: 4,
    name: "O Individualista",
    description: "Sensíveis e introspectivos, os tipos 4 são expressivos e buscam criar uma identidade única, temendo não ter significado.",
    motivation: "Encontrar sua identidade e significado.",
    fear: "Não ter identidade ou importância pessoal.",
    careers: ["Design Gráfico", "Artes Plásticas", "Música", "Escrita Criativa", "Psicoterapia", "Publicidade Criativa"],
  },
  {
    id: 5,
    name: "O Investigador",
    description: "Intensos e cerebrais, os tipos 5 são perceptivos e inovadores, buscando conhecimento e temendo ser inúteis ou incompetentes.",
    motivation: "Ser capaz e competente.",
    fear: "Ser inútil, incapaz ou impotente.",
    careers: ["Ciência de Dados", "Pesquisa Acadêmica", "Desenvolvimento de Software", "Análise de Sistemas", "Engenharia", "Consultoria Especializada"],
  },
  {
    id: 6,
    name: "O Leal",
    description: "Comprometidos e orientados para a segurança, os tipos 6 são responsáveis e buscam apoio, temendo a falta de orientação.",
    motivation: "Ter segurança e apoio.",
    fear: "Ficar sem apoio ou orientação.",
    careers: ["Gestão de Projetos", "Administração", "Direito", "Segurança da Informação", "Compliance", "Serviço Público"],
  },
  {
    id: 7,
    name: "O Entusiasta",
    description: "Otimistas e espontâneos, os tipos 7 são versáteis e buscam novas experiências, temendo a dor e a privação.",
    motivation: "Ser feliz e satisfeito, evitando a dor.",
    fear: "Ficar preso no sofrimento.",
    careers: ["Marketing de Eventos", "Turismo", "Jornalismo", "Inovação e Desenvolvimento de Produtos", "Relações Públicas", "Fotografia"],
  },
  {
    id: 8,
    name: "O Desafiador",
    description: "Autoconfiantes e assertivos, os tipos 8 são decididos e protetores, buscando controlar seu próprio destino e temendo ser controlados.",
    motivation: "Proteger-se e controlar seu próprio destino.",
    fear: "Ser controlado ou prejudicado por outros.",
    careers: ["Liderança Executiva", "Empreendedorismo", "Advocacia", "Direção de Vendas", "Consultoria Estratégica", "Produção de Filmes"],
  },
  {
    id: 9,
    name: "O Pacificador",
    description: "Receptivos e tranquilizadores, os tipos 9 são agradáveis e buscam a paz interior e exterior, temendo a perda e a separação.",
    motivation: "Manter a paz interior e a harmonia.",
    fear: "Perda, separação e conflito.",
    careers: ["Mediação de Conflitos", "Recursos Humanos", "Terapia", "Diplomacia", "Design de Experiência do Usuário (UX)", "Coordenação de Equipes"],
  },
];
