/**
 * RIASEC / Código de Holland — 6 dimensões de interesse vocacional.
 *
 * Escopo desta tarefa: só o teste em si (conteúdo, cálculo, tela de
 * resultado). O motor de sugestão de profissões a partir da persona é um
 * item de backlog separado (`docs/backlog.md`) — por isso cada dimensão aqui
 * é descrita de forma que faça sentido sozinha (o que alguém alto nessa
 * dimensão tende a gostar/evitar), sem prometer uma lista de profissões
 * sugeridas dinâmica.
 *
 * `RIASEC_DIMENSION_ORDER` é a ordem canônica (R, I, A, S, E, C) — usada
 * tanto para exibição consistente quanto como critério de desempate
 * determinístico no cálculo do código de 3 letras (ver
 * `src/utils/riasecCalculator.ts`).
 */

export type RiasecDimension = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export const RIASEC_DIMENSION_ORDER: RiasecDimension[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export interface RiasecDimensionInfo {
  id: RiasecDimension;
  /** Nome completo em português, ex. "Realista". */
  name: string;
  /** Rótulo curto para uso em badges/gráficos, ex. "Realista (R)". */
  shortLabel: string;
  /** Descrição isolada da dimensão — precisa fazer sentido sem o código completo. */
  description: string;
  /** O que uma pessoa alta nessa dimensão tende a gostar. */
  likes: string[];
  /** O que uma pessoa alta nessa dimensão tende a evitar/incomodar-se com. */
  dislikes: string[];
}

export const riasecDimensions: RiasecDimensionInfo[] = [
  {
    id: 'R',
    name: 'Realista',
    shortLabel: 'Realista (R)',
    description:
      'Pessoas com interesse Realista gostam de atividades práticas e concretas — colocar a mão na massa, construir, consertar ou operar algo, seja com ferramentas, máquinas, tecnologia ou o próprio corpo. Preferem resultados que podem ver e tocar a discussões abstratas.',
    likes: [
      'Construir, montar ou consertar coisas',
      'Trabalhar com ferramentas, máquinas ou equipamentos',
      'Atividades físicas e ao ar livre',
      'Tarefas com um resultado prático e visível',
    ],
    dislikes: [
      'Tarefas puramente teóricas, sem aplicação prática',
      'Muita burocracia ou papelada',
      'Ambientes que exigem interação social intensa o tempo todo',
    ],
  },
  {
    id: 'I',
    name: 'Investigativo',
    shortLabel: 'Investigativo (I)',
    description:
      'Pessoas com interesse Investigativo gostam de entender como as coisas funcionam, pesquisar, analisar e resolver problemas complexos usando lógica e evidência. Curiosidade intelectual e gosto por aprofundar um assunto são marcas fortes desse perfil.',
    likes: [
      'Investigar, pesquisar e testar hipóteses',
      'Resolver problemas lógicos ou quebra-cabeças complexos',
      'Aprender a fundo sobre ciência, dados ou tecnologia',
      'Trabalhar de forma independente em algo desafiador',
    ],
    dislikes: [
      'Tarefas repetitivas sem desafio de raciocínio',
      'Decisões tomadas sem análise ou evidência',
      'Pressão para responder rápido sem tempo de investigar',
    ],
  },
  {
    id: 'A',
    name: 'Artístico',
    shortLabel: 'Artístico (A)',
    description:
      'Pessoas com interesse Artístico gostam de criar e se expressar de forma original — por meio de arte visual, música, escrita, teatro, design ou qualquer forma de produção criativa. Valorizam liberdade de imaginação mais do que seguir um roteiro fixo.',
    likes: [
      'Criar algo original (desenho, texto, música, vídeo, design)',
      'Expressar ideias e sentimentos de forma criativa',
      'Ambientes flexíveis, sem regras rígidas sobre "o jeito certo" de fazer',
      'Experimentar coisas novas e diferentes',
    ],
    dislikes: [
      'Rotinas muito estruturadas e repetitivas',
      'Regras rígidas sobre como algo deve ser feito',
      'Ambientes que não valorizam originalidade',
    ],
  },
  {
    id: 'S',
    name: 'Social',
    shortLabel: 'Social (S)',
    description:
      'Pessoas com interesse Social gostam de ajudar, ensinar, cuidar e se conectar com outras pessoas. Encontram satisfação em contribuir para o bem-estar ou o desenvolvimento de alguém — como colega, aluno, amigo ou membro de uma comunidade.',
    likes: [
      'Ajudar, ensinar ou orientar outras pessoas',
      'Ouvir e apoiar quem está passando por dificuldades',
      'Trabalhar em grupo, colaborando com outras pessoas',
      'Atividades que envolvem cuidado com o bem-estar alheio',
    ],
    dislikes: [
      'Trabalhar isolado(a), sem contato humano',
      'Tarefas puramente mecânicas ou repetitivas',
      'Ambientes competitivos demais, sem espaço para colaboração',
    ],
  },
  {
    id: 'E',
    name: 'Empreendedor',
    shortLabel: 'Empreendedor (E)',
    description:
      'Pessoas com interesse Empreendedor gostam de liderar, persuadir, organizar pessoas e projetos, e assumir riscos calculados em busca de um objetivo ou resultado. Costumam se sentir confortáveis tomando a frente e influenciando decisões.',
    likes: [
      'Liderar um grupo ou projeto',
      'Convencer outras pessoas a apoiar uma ideia',
      'Organizar eventos, campanhas ou iniciativas próprias',
      'Assumir riscos e tomar decisões rápidas',
    ],
    dislikes: [
      'Tarefas rotineiras, sem espaço para iniciativa',
      'Esperar muito tempo por aprovação antes de agir',
      'Ambientes onde sua opinião não tem espaço',
    ],
  },
  {
    id: 'C',
    name: 'Convencional',
    shortLabel: 'Convencional (C)',
    description:
      'Pessoas com interesse Convencional gostam de organizar informações, seguir processos claros e cuidar de detalhes com precisão — dados, planilhas, arquivos, sistemas. Valorizam previsibilidade, ordem e exatidão no que fazem.',
    likes: [
      'Organizar informações em listas, tabelas ou sistemas',
      'Seguir um passo a passo bem definido',
      'Revisar detalhes com cuidado (números, textos, processos)',
      'Rotinas previsíveis, com regras e prazos claros',
    ],
    dislikes: [
      'Ambientes caóticos ou imprevisíveis',
      'Tarefas muito ambíguas, sem estrutura nenhuma',
      'Mudanças constantes de prioridade sem aviso',
    ],
  },
];

export function getRiasecDimension(id: RiasecDimension): RiasecDimensionInfo {
  const dimension = riasecDimensions.find((d) => d.id === id);
  if (!dimension) {
    throw new Error(`Dimensão RIASEC desconhecida: ${id}`);
  }
  return dimension;
}
