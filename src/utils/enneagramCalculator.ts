
/**
 * Cálculo do Eneagrama endurecido (v2) — ver
 * docs/eneagrama-teste-completo.md, seções 5-8.
 *
 * `calculateEnneagramType` (v1) é mantida por compatibilidade — comportamento
 * idêntico ao histórico (empate resolvido silenciosamente pela ordem de
 * iteração do objeto), usada só para não quebrar quem ainda depender dela.
 * Nenhum componente novo deve chamá-la — o fluxo atual (EnneagramTest.tsx)
 * usa exclusivamente `calculateEnneagramV2Result`.
 */
export const calculateEnneagramType = (answers: number[]): number => {
  if (answers.length === 0) {
    // Retorna um tipo aleatório se nenhuma resposta for dada
    return Math.floor(Math.random() * 9) + 1;
  }

  const frequencyMap = answers.reduce((acc, typeId) => {
    acc[typeId] = (acc[typeId] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  let dominantTypeId = -1;
  let maxFrequency = -1;

  for (const typeId in frequencyMap) {
    if (frequencyMap[typeId] > maxFrequency) {
      maxFrequency = frequencyMap[typeId];
      dominantTypeId = parseInt(typeId, 10);
    }
  }

  return dominantTypeId;
};

/** Ordem canônica e circular do Eneagrama (seção 6). */
export const ENNEAGRAM_CANONICAL_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export type WingResult =
  | { kind: "single"; dominantTypeId: number; wingTypeId: number }
  | { kind: "combined"; dominantTypeId: number; candidateTypeIds: [number, number] };

export interface EnneagramV2Result {
  /** Pontuação bruta por tipo (0-4), soma total = 12 — seção 5.1. */
  rawScores: Record<number, number>;
  /** Tipos entre os 2 mais fortes cujo item reverso correspondente teve concordância 4-5 — seção 5.2. */
  inconsistentTypeIds: number[];
  /** Empate exato no topo, sem desempate possível (seção 7.2) — resultado duplo. */
  isTie: boolean;
  /** Tipo dominante único (null quando `isTie`). */
  dominantTypeId: number | null;
  /** Tipos empatados no topo (null quando não há empate). */
  tiedTypeIds: number[] | null;
  /** 2º lugar a exatamente 1 ponto do 1º, sem empate — seção 7.1. Só definido quando não há empate. */
  secondaryTendencyTypeId: number | null;
  /** Asa do tipo dominante — seção 6. Null quando `isTie` (asa não é calculada para resultado duplo). */
  wing: WingResult | null;
}

/** Nota de transparência (seção 8) — deve acompanhar qualquer tela de resultado, de forma visível. */
export const ENNEAGRAM_TRANSPARENCY_NOTE =
  "Este teste é uma ferramenta de autoconhecimento baseada no Eneagrama — ele ajuda a refletir sobre suas " +
  "motivações, medos e estilo de trabalho. Não existe evidência científica robusta de que o Eneagrama (mesmo em " +
  "versões comerciais bem mais longas que esta) seja capaz de prever sucesso profissional ou desempenho no " +
  "trabalho. Use seu resultado como ponto de partida para se conhecer melhor, não como um veredito sobre qual " +
  "carreira você deve seguir.";

/** Nota de inconsistência (seção 5.4) — exibida só quando `inconsistentTypeIds.length > 0`. */
export const ENNEAGRAM_INCONSISTENCY_NOTE =
  "Notamos algumas respostas contraditórias no seu teste — isso é normal e pode indicar que você está em um " +
  "momento de transição, ou que se identifica com mais de um perfil. Veja seu resultado como ponto de partida, " +
  "não como definição fechada.";

/** Contagem bruta por tipo (0-4) a partir das 12 respostas de escolha forçada — seção 5.1. */
export function calculateRawScores(forcedChoiceAnswers: number[]): Record<number, number> {
  const scores: Record<number, number> = {};
  for (const typeId of ENNEAGRAM_CANONICAL_ORDER) scores[typeId] = 0;
  for (const typeId of forcedChoiceAnswers) {
    scores[typeId] = (scores[typeId] ?? 0) + 1;
  }
  return scores;
}

/**
 * Sinal de inconsistência por tipo — seção 5.2. "Candidato forte" = tipo cuja
 * pontuação bruta está entre as duas mais altas do teste (por valor, não por
 * posição — se houver empate no 2º lugar entre vários tipos, todos entram).
 * Reverso concordado (4 ou 5) nesse tipo marca ele como inconsistente.
 * Nunca altera `rawScores` (seção 5.3).
 */
export function calculateInconsistentTypeIds(
  rawScores: Record<number, number>,
  reverseAnswers: Record<string, number>,
): number[] {
  const distinctValues = Array.from(new Set(Object.values(rawScores))).sort((a, b) => b - a);
  const top2Values = new Set(distinctValues.slice(0, 2));

  const strongCandidates = Object.entries(rawScores)
    .filter(([, score]) => top2Values.has(score))
    .map(([typeId]) => Number(typeId));

  return strongCandidates.filter((typeId) => {
    const response = reverseAnswers[`R${typeId}`];
    return response === 4 || response === 5;
  });
}

interface DominantResolution {
  isTie: boolean;
  dominantTypeId: number | null;
  tiedTypeIds: number[] | null;
  secondaryTendencyTypeId: number | null;
}

/**
 * Regra de desempate do tipo dominante — seção 7. Determinística, nunca
 * depende de ordem de iteração/inserção.
 */
export function resolveDominantType(
  rawScores: Record<number, number>,
  inconsistentTypeIds: number[],
): DominantResolution {
  const entries = Object.entries(rawScores).map(([id, score]) => ({ typeId: Number(id), score }));
  const maxScore = Math.max(...entries.map((e) => e.score));
  const topTypes = entries
    .filter((e) => e.score === maxScore)
    .map((e) => e.typeId)
    .sort((a, b) => a - b);

  if (topTypes.length === 1) {
    const dominantTypeId = topTypes[0];
    const remaining = entries.filter((e) => e.typeId !== dominantTypeId);
    const secondScore = remaining.length > 0 ? Math.max(...remaining.map((e) => e.score)) : null;
    const secondPlaceTypes =
      secondScore === null ? [] : remaining.filter((e) => e.score === secondScore).map((e) => e.typeId);

    // Tendência secundária só é nomeada quando o 2º lugar é único (seção
    // 7.1 dá um exemplo de um único tipo em 2º) — se vários tipos empatam no
    // 2º lugar a 1 ponto do 1º, não há um "o" segundo colocado para nomear;
    // decisão desta implementação, não coberta explicitamente pelo
    // documento: não nomear tendência secundária nesse caso de sub-empate.
    const secondaryTendencyTypeId =
      secondScore !== null && maxScore - secondScore === 1 && secondPlaceTypes.length === 1
        ? secondPlaceTypes[0]
        : null;

    return { isTie: false, dominantTypeId, tiedTypeIds: null, secondaryTendencyTypeId };
  }

  // Empate exato no topo (2+ tipos). Sub-regra 1: se apenas um dos
  // empatados NÃO está marcado como inconsistente, ele desempata.
  const inconsistentSet = new Set(inconsistentTypeIds);
  const nonInconsistentTop = topTypes.filter((typeId) => !inconsistentSet.has(typeId));

  if (nonInconsistentTop.length === 1) {
    return { isTie: false, dominantTypeId: nonInconsistentTop[0], tiedTypeIds: null, secondaryTendencyTypeId: null };
  }

  // Sub-regra 2: empate persiste (nenhum sinalizado, ou 2+ sinalizados) —
  // resultado duplo, sem escolher vencedor arbitrário.
  return { isTie: true, dominantTypeId: null, tiedTypeIds: topTypes, secondaryTendencyTypeId: null };
}

function adjacentTypes(typeId: number): [number, number] {
  const prev = typeId === 1 ? 9 : typeId - 1;
  const next = typeId === 9 ? 1 : typeId + 1;
  return [prev, next];
}

/** Cálculo de asa — seção 6. Só chamado quando há um único tipo dominante. */
export function calculateWing(dominantTypeId: number, rawScores: Record<number, number>): WingResult {
  const [prev, next] = adjacentTypes(dominantTypeId);
  const prevScore = rawScores[prev] ?? 0;
  const nextScore = rawScores[next] ?? 0;

  if (prevScore === nextScore) {
    return { kind: "combined", dominantTypeId, candidateTypeIds: [prev, next] };
  }
  return { kind: "single", dominantTypeId, wingTypeId: prevScore > nextScore ? prev : next };
}

/**
 * Orquestra o cálculo completo do Eneagrama v2 a partir das respostas cruas:
 * `forcedChoiceAnswers` — 12 typeIds (1-9), um por pergunta do Bloco 1, na
 * ordem em que foram respondidas; `reverseAnswers` — mapa `"R1".."R9"` →
 * resposta Likert 1-5 do Bloco 2.
 */
export function calculateEnneagramV2Result(
  forcedChoiceAnswers: number[],
  reverseAnswers: Record<string, number>,
): EnneagramV2Result {
  const rawScores = calculateRawScores(forcedChoiceAnswers);
  const inconsistentTypeIds = calculateInconsistentTypeIds(rawScores, reverseAnswers);
  const { isTie, dominantTypeId, tiedTypeIds, secondaryTendencyTypeId } = resolveDominantType(
    rawScores,
    inconsistentTypeIds,
  );
  const wing = !isTie && dominantTypeId !== null ? calculateWing(dominantTypeId, rawScores) : null;

  return { rawScores, inconsistentTypeIds, isTie, dominantTypeId, tiedTypeIds, secondaryTendencyTypeId, wing };
}
