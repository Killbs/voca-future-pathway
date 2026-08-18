import { riasecQuestions } from '@/data/riasecQuestions';
import { RIASEC_DIMENSION_ORDER, RiasecDimension } from '@/data/riasecTypes';

export const RIASEC_LIKERT_MIN = 1;
export const RIASEC_LIKERT_MAX = 5;

export type RiasecDimensionScores = Record<RiasecDimension, number>;

export interface RiasecResult {
  /** As 3 dimensões de maior score, em ordem decrescente, ex. "RIA". */
  code: string;
  /** Score 0-100 normalizado por dimensão — mesmo formato esperado por `resultPayload.dimensionScores` no backend (ver create-test-result.dto.ts). */
  dimensionScores: RiasecDimensionScores;
}

/**
 * Score por dimensão = soma das respostas Likert (1-5) dos itens daquela
 * dimensão, normalizada para 0-100 considerando o range possível
 * (mínimo = todas as respostas 1, máximo = todas as respostas 5) — não uma
 * simples `sum/max*100`, que nunca chegaria a 0 mesmo respondendo tudo com
 * "Discordo totalmente" (o mínimo possível já seria itemCount*1, não 0).
 *
 * `answers` precisa estar alinhado por índice com `riasecQuestions` (mesma
 * ordem em que as perguntas foram respondidas) — mesmo padrão usado pelo
 * teste de Eneagrama existente.
 */
export function calculateRiasecScores(answers: number[]): RiasecDimensionScores {
  if (answers.length !== riasecQuestions.length) {
    throw new Error(
      `calculateRiasecScores: esperado ${riasecQuestions.length} respostas, recebido ${answers.length}.`,
    );
  }

  const sums: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  riasecQuestions.forEach((question, index) => {
    const value = answers[index];
    if (!Number.isInteger(value) || value < RIASEC_LIKERT_MIN || value > RIASEC_LIKERT_MAX) {
      throw new Error(
        `calculateRiasecScores: resposta inválida "${value}" no item ${index + 1} (esperado inteiro entre ${RIASEC_LIKERT_MIN} e ${RIASEC_LIKERT_MAX}).`,
      );
    }
    sums[question.dimension] += value;
    counts[question.dimension] += 1;
  });

  const dimensionScores = {} as RiasecDimensionScores;
  for (const dimension of RIASEC_DIMENSION_ORDER) {
    const count = counts[dimension];
    const min = count * RIASEC_LIKERT_MIN;
    const max = count * RIASEC_LIKERT_MAX;
    const normalized = max > min ? ((sums[dimension] - min) / (max - min)) * 100 : 0;
    dimensionScores[dimension] = Math.round(normalized);
  }

  return dimensionScores;
}

/**
 * Código de 3 letras = as 3 dimensões de maior score, em ordem decrescente.
 * Desempate (quando 2+ dimensões têm o mesmo score, especialmente relevante
 * na fronteira da 3ª posição): ordem canônica R > I > A > S > E > C — a mesma
 * ordem usada em `RIASEC_DIMENSION_ORDER` para exibição. Documentado aqui
 * porque é uma decisão de produto simples e determinística, não um detalhe
 * de implementação incidental.
 */
export function calculateRiasecCode(dimensionScores: RiasecDimensionScores): string {
  const ranked = [...RIASEC_DIMENSION_ORDER].sort((a, b) => {
    const scoreDiff = dimensionScores[b] - dimensionScores[a];
    if (scoreDiff !== 0) return scoreDiff;
    return RIASEC_DIMENSION_ORDER.indexOf(a) - RIASEC_DIMENSION_ORDER.indexOf(b);
  });

  return ranked.slice(0, 3).join('');
}

export function calculateRiasecResult(answers: number[]): RiasecResult {
  const dimensionScores = calculateRiasecScores(answers);
  const code = calculateRiasecCode(dimensionScores);
  return { code, dimensionScores };
}
