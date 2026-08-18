import { RiasecDimension } from './riasecTypes';

/**
 * Teste RIASEC (Holland Code) — forma curta, ~30 itens (5 por dimensão),
 * escala de concordância (Likert 1-5). Formato de resposta: afirmação de
 * atividade/interesse (não pergunta de múltipla escolha entre dimensões) —
 * mais simples de implementar e de responder do que ranking, e permite medir
 * cada dimensão de forma independente das outras.
 *
 * Cuidado de conteúdo: itens calibrados para adolescentes do ensino médio
 * sem experiência de trabalho — cenários hipotéticos/escolares/do dia a dia
 * ("se eu pudesse escolher um projeto de escola...", "gosto de..."), nunca
 * pressupondo emprego real ("no seu trabalho...", "com seus colegas...").
 *
 * Cada item mapeia para exatamente 1 das 6 dimensões. A ordem dos itens é
 * intercalada por dimensão (round-robin R,I,A,S,E,C) — evita que a pessoa
 * perceba o padrão respondendo vários itens seguidos da mesma dimensão, sem
 * precisar embaralhar em runtime (mantém a ordem determinística/testável).
 */

export interface RiasecQuestion {
  id: number;
  dimension: RiasecDimension;
  text: string;
}

interface RiasecQuestionSeed {
  dimension: RiasecDimension;
  text: string;
}

const REALISTIC: RiasecQuestionSeed[] = [
  {
    dimension: 'R',
    text: 'Montar ou consertar objetos com as próprias mãos (por exemplo, consertar uma bicicleta ou montar um móvel) me dá satisfação.',
  },
  {
    dimension: 'R',
    text: 'Prefiro aulas ou atividades práticas de laboratório/oficina a aulas totalmente teóricas.',
  },
  {
    dimension: 'R',
    text: 'Eu gostaria de aprender a mexer com ferramentas, máquinas ou equipamentos eletrônicos.',
  },
  {
    dimension: 'R',
    text: 'Atividades ao ar livre, como jardinagem, trilha ou esportes, me atraem mais do que ficar em uma sala fechada o dia todo.',
  },
  {
    dimension: 'R',
    text: 'Se eu pudesse escolher um projeto de escola, prefiriria construir algo físico (uma maquete, um protótipo) a escrever um texto sobre o assunto.',
  },
];

const INVESTIGATIVE: RiasecQuestionSeed[] = [
  {
    dimension: 'I',
    text: 'Gosto de tentar entender por que as coisas funcionam do jeito que funcionam, mesmo sem ninguém pedir.',
  },
  {
    dimension: 'I',
    text: 'Ler sobre um assunto científico ou investigar um mistério por curiosidade própria é algo que eu faria no meu tempo livre.',
  },
  {
    dimension: 'I',
    text: 'Prefiro matérias como matemática, física, biologia ou química a matérias que exigem falar em público.',
  },
  {
    dimension: 'I',
    text: 'Gosto de resolver quebra-cabeças, enigmas lógicos ou problemas que exigem várias etapas de raciocínio.',
  },
  {
    dimension: 'I',
    text: 'Se eu tivesse que escolher um trabalho de escola, prefiriria pesquisar e testar uma hipótese a organizar um evento.',
  },
];

const ARTISTIC: RiasecQuestionSeed[] = [
  {
    dimension: 'A',
    text: 'Gosto de atividades onde posso criar algo original — desenhar, escrever, compor música, atuar ou produzir vídeos.',
  },
  {
    dimension: 'A',
    text: 'Prefiro tarefas em que posso usar minha imaginação livremente a seguir um passo a passo fixo.',
  },
  {
    dimension: 'A',
    text: 'Gosto de expressar minhas ideias e sentimentos através de alguma forma de arte.',
  },
  {
    dimension: 'A',
    text: 'Ambientes com regras muito rígidas sobre como as coisas devem ser feitas me incomodam.',
  },
  {
    dimension: 'A',
    text: 'Se eu pudesse escolher, participaria de um projeto de teatro, banda ou produção audiovisual da escola.',
  },
];

const SOCIAL: RiasecQuestionSeed[] = [
  {
    dimension: 'S',
    text: 'Sinto satisfação em ajudar um colega que está com dificuldade em uma matéria.',
  },
  {
    dimension: 'S',
    text: 'Gosto de ouvir os problemas das pessoas e tentar ajudar a encontrar uma solução.',
  },
  {
    dimension: 'S',
    text: 'Prefiro trabalhos em grupo, onde posso conversar e colaborar com outras pessoas, a tarefas que faço sozinho(a).',
  },
  {
    dimension: 'S',
    text: 'Se eu pudesse escolher um projeto voluntário na escola, prefiriria dar aula de reforço ou cuidar de crianças a organizar planilhas.',
  },
  {
    dimension: 'S',
    text: 'Gosto de participar de atividades que envolvem cuidar do bem-estar de outras pessoas, como orientar, ensinar ou apoiar.',
  },
];

const ENTERPRISING: RiasecQuestionSeed[] = [
  {
    dimension: 'E',
    text: 'Gosto de assumir a liderança em trabalhos em grupo e decidir como as tarefas vão ser divididas.',
  },
  {
    dimension: 'E',
    text: 'Sinto-me confortável tentando convencer outras pessoas a apoiar uma ideia ou projeto meu.',
  },
  {
    dimension: 'E',
    text: 'Gosto de organizar eventos, campanhas ou pequenos negócios (por exemplo, vender algo ou criar um projeto para arrecadar dinheiro).',
  },
  {
    dimension: 'E',
    text: 'Prefiro assumir riscos e tomar decisões rápidas a esperar uma orientação detalhada antes de agir.',
  },
  {
    dimension: 'E',
    text: 'Se eu pudesse escolher, gostaria de liderar um projeto ou representar minha turma em uma negociação.',
  },
];

const CONVENTIONAL: RiasecQuestionSeed[] = [
  {
    dimension: 'C',
    text: 'Gosto de organizar informações em listas, tabelas ou planilhas para deixar tudo mais claro.',
  },
  {
    dimension: 'C',
    text: 'Prefiro seguir um passo a passo bem definido a inventar meu próprio jeito de fazer as coisas.',
  },
  {
    dimension: 'C',
    text: 'Sinto satisfação em manter meus materiais, arquivos ou anotações organizados e bem catalogados.',
  },
  {
    dimension: 'C',
    text: 'Gosto de tarefas que envolvem revisar detalhes com cuidado, como conferir números ou corrigir erros.',
  },
  {
    dimension: 'C',
    text: 'Prefiro rotinas previsíveis, com regras e horários claros, a ambientes imprevisíveis e caóticos.',
  },
];

const DIMENSION_GROUPS: RiasecQuestionSeed[][] = [
  REALISTIC,
  INVESTIGATIVE,
  ARTISTIC,
  SOCIAL,
  ENTERPRISING,
  CONVENTIONAL,
];

/** Intercala os grupos (round-robin) para que a ordem final não agrupe itens da mesma dimensão. */
function interleave(groups: RiasecQuestionSeed[][]): RiasecQuestion[] {
  const maxLength = Math.max(...groups.map((group) => group.length));
  const result: RiasecQuestion[] = [];
  let nextId = 1;

  for (let round = 0; round < maxLength; round += 1) {
    for (const group of groups) {
      const seed = group[round];
      if (!seed) continue;
      result.push({ id: nextId, dimension: seed.dimension, text: seed.text });
      nextId += 1;
    }
  }

  return result;
}

export const riasecQuestions: RiasecQuestion[] = interleave(DIMENSION_GROUPS);

/** 1 = Discordo totalmente, 5 = Concordo totalmente. */
export const RIASEC_LIKERT_OPTIONS = [
  { value: 1, label: 'Discordo totalmente' },
  { value: 2, label: 'Discordo' },
  { value: 3, label: 'Neutro' },
  { value: 4, label: 'Concordo' },
  { value: 5, label: 'Concordo totalmente' },
] as const;
