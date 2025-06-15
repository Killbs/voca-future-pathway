
export interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  relevantFor: number[]; // Array of enneagram type IDs
  source: string;
}

export const newsData: NewsArticle[] = [
  {
    id: 1,
    title: "A Ascensão da IA Generativa na Criação de Conteúdo",
    summary: "Descubra como a IA está revolucionando o marketing e a criação de conteúdo, e quais as competências necessárias.",
    relevantFor: [3, 4, 7], // Realizador, Individualista, Entusiasta
    source: "Tech Trends",
  },
  {
    id: 2,
    title: "O Futuro é dos Dados: Carreiras em Alta em Análise e Ciência de Dados",
    summary: "O mercado para especialistas em dados continua aquecido. Veja as principais posições e salários.",
    relevantFor: [5, 1], // Investigador, Reformador
    source: "Data Insights",
  },
  {
    id: 3,
    title: "Liderança Humanizada: Como a Empatia Constrói Times de Alta Performance",
    summary: "Líderes que praticam a empatia e a escuta ativa estão transformando o ambiente de trabalho.",
    relevantFor: [2, 8, 9], // Ajudador, Desafiador, Pacificador
    source: "HR Weekly",
  },
  {
    id: 4,
    title: "Design Thinking como Ferramenta para Inovação em Negócios",
    summary: "Empresas que adotam o Design Thinking estão criando produtos mais centrados no usuário e se destacando.",
    relevantFor: [4, 7, 9], // Individualista, Entusiasta, Pacificador (UX)
    source: "Creative Biz",
  },
  {
    id: 5,
    title: "A Importância da Cibersegurança em um Mundo Conectado",
    summary: "Com o aumento de ataques, profissionais de cibersegurança são mais valiosos do que nunca.",
    relevantFor: [6, 1, 5], // Leal, Reformador, Investigador
    source: "Security Today",
  },
  {
    id: 6,
    title: "A Gig Economy e o Futuro do Trabalho Autônomo",
    summary: "Trabalho flexível, projetos sob demanda: entenda as vantagens e desafios da economia gig.",
    relevantFor: [3, 4, 7], // Realizador, Individualista, Entusiasta
    source: "Future of Work",
  },
];
