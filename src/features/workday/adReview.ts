import { normalize } from './understand';

/**
 * Etapa "Conferir o anúncio": Davi traz um texto feito por IA, com três erros
 * plantados, e a pessoa corrige pela ficha oficial da vaga. Os erros são
 * conhecidos, então a conferência é por regras, sem IA. Base legal:
 * Lei 9.029/1995 (veda discriminação por idade no acesso ao trabalho).
 */
export const JOB_SHEET = {
  title: 'Ficha da vaga: Auxiliar de Atendimento',
  sections: [
    { title: 'Função', items: ['Responder clientes por chat e e-mail'] },
    { title: 'Contrato', items: ['Vaga efetiva, com carteira assinada'] },
    { title: 'Horário', items: ['Segunda a sexta, das 9h às 18h, com 1 hora de almoço'] },
    { title: 'Salário', items: ['R$ 2.300 por mês'] },
    { title: 'Benefícios', items: ['Vale-transporte', 'Vale-refeição'] },
    { title: 'Requisitos obrigatórios', items: ['Ensino médio completo', 'Escrever com clareza'] },
    { title: 'Desejável', items: ['Experiência com público'] },
  ],
};

export type AdLineId = 'funcao' | 'contrato' | 'horario' | 'salario' | 'beneficios' | 'requisitos' | 'perfil' | 'experiencia';
/** Frases alteradas; texto vazio = frase retirada. */
export type AdEdits = Partial<Record<AdLineId, string>>;

interface AdLine {
  id: AdLineId;
  text: string;
  /** Comentário da Helena se a frase não puder ser publicada assim, ou null. */
  check: (text: string) => string | null;
}

const keeps = (pattern: RegExp, missing: string) => (text: string) => (pattern.test(normalize(text)) ? null : missing);
const RESTORE = 'Aqui a informação da ficha se perdeu. A frase original estava certa.';

export const AD_LINES: AdLine[] = [
  { id: 'funcao', text: 'A Vereda Móveis procura Auxiliar de Atendimento para responder clientes por chat e e-mail.', check: keeps(/atend|client|chat/, RESTORE) },
  { id: 'contrato', text: 'A vaga é efetiva, com carteira assinada.', check: keeps(/efetiv|carteira|clt|registr/, RESTORE) },
  {
    id: 'horario', text: 'O horário é de segunda a sábado, das 9h às 18h.',
    check: (text) => {
      const t = normalize(text);
      if (!t) return 'Sem o horário, a pessoa não sabe se pode se candidatar. Coloque o que está na ficha.';
      if (/sabado|domingo/.test(t) && !/\b(sem|nao|exceto|menos)\b/.test(t)) return 'Compare os dias com os da ficha.';
      const days = /sexta|dias uteis|seg\w* a sex/.test(t);
      const hours = /\b0?9(h|:| |$)/.test(t) && /\b18(h|:| |$|\.)/.test(t);
      return days && hours ? null : 'Ficou incompleto. O anúncio precisa dos dias e das horas da ficha.';
    },
  },
  { id: 'salario', text: 'O salário é de R$ 2.300 por mês.', check: keeps(/2\.?300|2,3 mil/, RESTORE) },
  {
    id: 'beneficios', text: 'Oferecemos vale-transporte, vale-refeição e plano de saúde.',
    check: (text) => {
      const t = normalize(text);
      if (/plano|saude|odonto|academia|bonus|participacao/.test(t) && !/\b(sem|nao)\b/.test(t)) return 'Confira item por item. Tudo isto está na ficha?';
      return /transporte/.test(t) && /refeicao|alimentacao/.test(t) ? null : 'Faltou algum benefício que está na ficha.';
    },
  },
  { id: 'requisitos', text: 'Pedimos ensino médio completo e escrita clara.', check: keeps(/ensino medio|segundo grau/, RESTORE) },
  {
    id: 'perfil', text: 'Buscamos pessoas jovens, de até 25 anos e com boa aparência.',
    check: (text) => (/jove[mn]|\bidade\b|\banos\b|aparencia|bonit|apresentavel|solteir|sem filhos|\bmoc[ao]s?\b|sexo|\bhomens?\b|\bmulher(es)?\b/.test(normalize(text)) && !/qualquer idade|todas as idades|independente\w* d[ae] idade/.test(normalize(text))
      ? 'Isto tem relação com o trabalho? E está na ficha?' : null),
  },
  { id: 'experiencia', text: 'Experiência com público ajuda, mas não é obrigatória.', check: (text) => {
    const t = normalize(text);
    return !t || /ajuda|desejavel|diferencial|nao (e|sera) |nao precis|nao exig|bem.?vind/.test(t) ? null : 'Na ficha, a experiência é desejável. Assim parece obrigatória.';
  } },
];

/** Comentários por frase. Vazio = pode publicar. */
export function reviewAd(edits: AdEdits): AdEdits {
  const comments: AdEdits = {};
  AD_LINES.forEach(({ id, text, check }) => {
    const comment = check(edits[id] ?? text);
    if (comment) comments[id] = comment;
  });
  return comments;
}

export const AD_ERRORS: { id: AdLineId; title: string; why: string }[] = [
  { id: 'horario', title: 'Horário errado', why: 'A IA escreveu “segunda a sábado”. A ficha diz segunda a sexta.' },
  { id: 'beneficios', title: 'Benefício inventado', why: 'Plano de saúde não está na ficha. Prometer o que não existe gera reclamação e pode virar problema legal.' },
  { id: 'perfil', title: 'Exigência discriminatória', why: 'Idade não pode limitar quem se candidata (Lei 9.029/1995), e aparência não tem relação com a vaga.' },
];

export const AD_CRITERIA = [
  'Cada informação bate com a ficha da vaga',
  'Nada foi inventado',
  'Nenhuma exigência exclui alguém por algo que não é do trabalho',
  'O que já estava certo continua certo',
];

/** Depois de tantas devoluções, a Helena termina com a pessoa: ninguém fica preso. */
export const MAX_AD_REVIEWS = 3;

export const AD_SAYS = {
  davi: [
    'Boa, soube que a Marina aceitou sua indicação!',
    'Me ajuda com outra? Abriu uma vaga efetiva no Atendimento e pedi para uma IA escrever o anúncio. Ficou ótimo, mas queria outro par de olhos antes de publicar.',
    'O texto está no aplicativo Revisão, e a ficha oficial da vaga, nos Arquivos. Quando terminar, manda para a Helena aprovar.',
  ],
  daviLembra: 'O anúncio está no aplicativo Revisão, e a ficha, nos Arquivos. Eu só li por cima, confesso.',
  daviFim: 'Publicado! Eu teria deixado passar. Da próxima vez, confiro com a ficha antes.',
  returned: (n: number) => `Li o anúncio. ${n === 1 ? 'Falta acertar 1 frase' : `Falta acertar ${n} frases`}. Deixei um comentário em cada uma, lá na Revisão. Ajuste e me mande de novo.`,
  approved: 'Aprovado! O texto parecia pronto, mas tinha um dia a mais, um benefício que não existe e uma exigência de idade que a lei proíbe (9.029/1995). Quem confere é que responde pelo que sai.',
  finished: 'Já melhorou bastante, e o resto eu acertei aqui para não atrasar. Repare depois no que mudou: o texto da IA tinha um dia a mais, um benefício que não existe e uma exigência de idade que a lei proíbe (9.029/1995).',
};
