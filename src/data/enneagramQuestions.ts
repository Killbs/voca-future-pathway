
/**
 * Bloco 1 do Eneagrama endurecido (v2) — 12 perguntas de escolha forçada.
 * Ver docs/eneagrama-teste-completo.md, seção 3: os 9 tipos são organizados
 * como uma grade 3×3 e as 12 perguntas correspondem às 12 "linhas" de um
 * plano afim de ordem 3 (mesma estrutura combinatória do jogo SET) — cada
 * par de tipos compete exatamente uma vez em todo o teste, e cada tipo
 * aparece em exatamente 4 perguntas. Texto exato do documento — não
 * parafrasear.
 */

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
    text: "O que te motiva a fazer um trabalho bem-feito?",
    options: [
      { text: "Fazer certo, sem erros, seguindo o padrão correto.", typeId: 1 },
      { text: "Que o resultado seja uma expressão autêntica e única minha.", typeId: 4 },
      { text: "A emoção de experimentar algo novo enquanto faço.", typeId: 7 },
    ],
  },
  {
    id: 5,
    text: "Como você reage quando alguém pede sua ajuda no meio de uma tarefa importante?",
    options: [
      { text: "Largo o que eu faço pra ajudar — é importante me sentir útil.", typeId: 2 },
      { text: "Ajudo se for rápido, mas preciso proteger meu tempo de foco.", typeId: 5 },
      { text: "Ajudo se fizer sentido, mas quero manter o controle da situação.", typeId: 8 },
    ],
  },
  {
    id: 6,
    text: "O que faz você se sentir seguro(a) no trabalho?",
    options: [
      { text: "Saber que estou entregando resultados visíveis e reconhecidos.", typeId: 3 },
      { text: "Ter um time e uma liderança em quem eu possa confiar.", typeId: 6 },
      { text: "Um ambiente estável, sem tensão ou conflito constante.", typeId: 9 },
    ],
  },
  {
    id: 7,
    text: "Diante de uma regra ou processo que parece falho, o que você faz?",
    options: [
      { text: "Aponto o erro e busco corrigir, mesmo que gere atrito.", typeId: 1 },
      { text: "Analiso a fundo antes de dizer qualquer coisa — quero entender por completo.", typeId: 5 },
      { text: "Tento entender os dois lados antes de sugerir qualquer mudança, sem gerar conflito.", typeId: 9 },
    ],
  },
  {
    id: 8,
    text: "O que te deixaria mais confortável ao entrar num time novo?",
    options: [
      { text: "Sentir que as pessoas gostam de mim e que sou útil pra elas.", typeId: 2 },
      { text: "Entender rápido as regras e expectativas do grupo, pra saber onde eu me encaixo.", typeId: 6 },
      { text: "Explorar livremente, sem muitas regras travando minhas ideias.", typeId: 7 },
    ],
  },
  {
    id: 9,
    text: "O que mais te incomoda em um ambiente de trabalho?",
    options: [
      { text: "Ser visto como alguém que não entrega resultado.", typeId: 3 },
      { text: "Ser tratado como só mais um, sem reconhecerem o que me torna único.", typeId: 4 },
      { text: "Não ter controle sobre as decisões que afetam meu trabalho.", typeId: 8 },
    ],
  },
  {
    id: 10,
    text: "Como você toma decisões importantes?",
    options: [
      { text: "Sigo princípios claros do que é certo, mesmo sob pressão.", typeId: 1 },
      { text: "Busco conselho de pessoas de confiança antes de decidir.", typeId: 6 },
      { text: "Decido rápido e assumo a responsabilidade sozinho(a).", typeId: 8 },
    ],
  },
  {
    id: 11,
    text: "O que te faz sentir que um dia de trabalho valeu a pena?",
    options: [
      { text: "Ter feito diferença real na vida de alguém.", typeId: 2 },
      { text: "Ter criado ou expressado algo genuinamente meu.", typeId: 4 },
      { text: "Ter passado o dia sem grandes conflitos, em harmonia com todos.", typeId: 9 },
    ],
  },
  {
    id: 12,
    text: "Qual destas ideias de carreira soa mais empolgante pra você?",
    options: [
      { text: "Uma em que meu sucesso seja visível e reconhecido rapidamente.", typeId: 3 },
      { text: "Uma em que eu possa me tornar especialista profundo em um tema.", typeId: 5 },
      { text: "Uma que me dê liberdade pra experimentar coisas diferentes o tempo todo.", typeId: 7 },
    ],
  },
];
