
export interface Question {
  id: number;
  text: string;
  options: {
    text: string;
    typeId: number;
  }[];
}

export const enneagramQuestions: Question[] = [
  {
    id: 1,
    text: "Em um projeto em equipe, o que é mais importante para você?",
    options: [
      { text: "Garantir que tudo seja feito da maneira correta e com alta qualidade.", typeId: 1 },
      { text: "Manter a equipe unida, oferecendo ajuda e apoio a todos.", typeId: 2 },
      { text: "Alcançar os objetivos propostos e ser reconhecido pelo sucesso.", typeId: 3 },
    ],
  },
  {
    id: 2,
    text: "Qual destes ambientes de trabalho te parece mais atraente?",
    options: [
      { text: "Um lugar que me permita expressar minha criatividade e singularidade.", typeId: 4 },
      { text: "Um ambiente onde eu possa pesquisar, aprender e me aprofundar em temas complexos.", typeId: 5 },
      { text: "Uma empresa estável, com regras claras e onde eu saiba o que se espera de mim.", typeId: 6 },
    ],
  },
  {
    id: 3,
    text: "Como você lida com novas oportunidades?",
    options: [
      { text: "Com entusiasmo, explorando todas as possibilidades e mantendo minhas opções em aberto.", typeId: 7 },
      { text: "De forma decisiva, assumindo o controle da situação para garantir o melhor resultado.", typeId: 8 },
      { text: "Com calma, buscando entender como a novidade se encaixa no todo e evitando conflitos.", typeId: 9 },
    ],
  },
  {
    id: 4,
    text: "O que mais te frustra no trabalho?",
    options: [
      { text: "Trabalho malfeito ou falta de atenção aos detalhes.", typeId: 1 },
      { text: "Sentir que meus esforços não são apreciados ou que sou descartável.", typeId: 2 },
      { text: "Falhar em um projeto importante ou ter minha imagem prejudicada.", typeId: 3 },
    ],
  },
  {
    id: 5,
    text: "Qual é sua maior fonte de satisfação profissional?",
    options: [
      { text: "Criar algo que seja uma autêntica expressão de quem eu sou.", typeId: 4 },
      { text: "Dominar um campo de conhecimento e ser visto como um especialista.", typeId: 5 },
      { text: "Fazer parte de uma equipe leal e confiável.", typeId: 6 },
    ],
  },
  {
    id: 6,
    text: "Ao iniciar um novo projeto, qual sua primeira reação?",
    options: [
      { text: "Ficar animado com as novas possibilidades e ideias que surgem.", typeId: 7 },
      { text: "Tomar a liderança e definir a direção que devemos seguir.", typeId: 8 },
      { text: "Ouvir todas as opiniões para construir um consenso antes de agir.", typeId: 9 },
    ],
  },
  {
    id: 7,
    text: "Como você prefere resolver um problema?",
    options: [
      { text: "Analisando-o logicamente para encontrar a solução mais justa e correta.", typeId: 1 },
      { text: "Conversando com as pessoas envolvidas para entender suas necessidades.", typeId: 2 },
      { text: "Focando na solução mais eficiente para atingir o resultado desejado rapidamente.", typeId: 3 },
    ],
  },
  {
    id: 8,
    text: "O que te deixa mais desconfortável?",
    options: [
      { text: "Ter que seguir padrões e ser visto como alguém comum.", typeId: 4 },
      { text: "Sentir-me sobrecarregado por demandas sociais que me tiram do meu foco.", typeId: 5 },
      { text: "Incerteza e não ter um plano claro a seguir.", typeId: 6 },
    ],
  },
  {
    id: 9,
    text: "Qual seu maior objetivo de carreira?",
    options: [
      { text: "Ter liberdade e flexibilidade para buscar sempre novas e excitantes aventuras.", typeId: 7 },
      { text: "Construir algo grandioso e deixar um legado de impacto.", typeId: 8 },
      { text: "Ter um trabalho estável e harmonioso, que me traga paz de espírito.", typeId: 9 },
    ],
  },
];
