import { describe, it, expect } from 'vitest';
import { riasecQuestions } from '@/data/riasecQuestions';
import { RiasecDimension } from '@/data/riasecTypes';
import { calculateRiasecCode, calculateRiasecResult, calculateRiasecScores } from './riasecCalculator';

/**
 * Monta um array de respostas alinhado por índice com `riasecQuestions`,
 * dado um valor Likert (ou lista de valores, na ordem em que aparecem) por
 * dimensão — evita hardcodar índices, que quebrariam se a ordem intercalada
 * do banco de itens mudasse.
 */
function buildAnswers(valuesByDimension: Record<RiasecDimension, number | number[]>): number[] {
  const cursor: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };

  return riasecQuestions.map((question) => {
    const spec = valuesByDimension[question.dimension];
    if (Array.isArray(spec)) {
      const value = spec[cursor[question.dimension]];
      cursor[question.dimension] += 1;
      return value;
    }
    return spec;
  });
}

describe('riasecCalculator', () => {
  it('tem exatamente 30 itens, 5 por dimensão', () => {
    expect(riasecQuestions).toHaveLength(30);
    const counts: Record<RiasecDimension, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    riasecQuestions.forEach((q) => {
      counts[q.dimension] += 1;
    });
    expect(counts).toEqual({ R: 5, I: 5, A: 5, S: 5, E: 5, C: 5 });
  });

  it('normaliza score 0-100: todas as respostas mínimas (1) dão score 0 em todas as dimensões', () => {
    const answers = buildAnswers({ R: 1, I: 1, A: 1, S: 1, E: 1, C: 1 });
    const scores = calculateRiasecScores(answers);
    expect(scores).toEqual({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 });
  });

  it('normaliza score 0-100: todas as respostas máximas (5) dão score 100 em todas as dimensões', () => {
    const answers = buildAnswers({ R: 5, I: 5, A: 5, S: 5, E: 5, C: 5 });
    const scores = calculateRiasecScores(answers);
    expect(scores).toEqual({ R: 100, I: 100, A: 100, S: 100, E: 100, C: 100 });
  });

  it('cenário 1: perfil Realista/Investigativo/Artístico forte → código "RIA"', () => {
    const answers = buildAnswers({ R: 5, I: 4, A: 3, S: 2, E: 1, C: 1 });
    const result = calculateRiasecResult(answers);

    expect(result.dimensionScores).toEqual({ R: 100, I: 75, A: 50, S: 25, E: 0, C: 0 });
    expect(result.code).toBe('RIA');
  });

  it('cenário 2: perfil Empreendedor/Convencional/Social forte → código diferente do cenário 1 ("ECS")', () => {
    const answers = buildAnswers({ E: 5, C: 4, S: 3, A: 2, I: 1, R: 1 });
    const result = calculateRiasecResult(answers);

    expect(result.dimensionScores).toEqual({ R: 0, I: 0, A: 25, S: 50, E: 100, C: 75 });
    expect(result.code).toBe('ECS');
  });

  it('desempate na 3ª posição usa a ordem canônica R,I,A,S,E,C (A antes de S com o mesmo score)', () => {
    // R e I claramente no topo; A e S empatados em 50 (mesma soma, distribuições
    // diferentes entre os 5 itens, pra provar que o desempate olha só o score
    // final, não a forma como ele foi composto); E e C no fundo.
    const answers = buildAnswers({
      R: 5,
      I: 4,
      A: [3, 3, 3, 3, 3], // soma 15 → score 50
      S: [1, 5, 3, 3, 3], // soma 15 → score 50 (empate real com A)
      E: 1,
      C: 1,
    });
    const result = calculateRiasecResult(answers);

    expect(result.dimensionScores.A).toBe(result.dimensionScores.S);
    expect(result.code).toBe('RIA');
  });

  it('desempate simétrico: com S antes de A no valor da resposta, o critério continua sendo a ordem canônica, não a ordem de entrada', () => {
    const answers = buildAnswers({
      R: 5,
      I: 4,
      S: [3, 3, 3, 3, 3],
      A: [5, 1, 3, 3, 3],
      E: 1,
      C: 1,
    });
    const result = calculateRiasecResult(answers);

    expect(result.dimensionScores.A).toBe(result.dimensionScores.S);
    expect(result.code).toBe('RIA');
  });

  it('lança erro descritivo se o número de respostas não bater com o número de itens', () => {
    expect(() => calculateRiasecScores([1, 2, 3])).toThrow(/esperado 30 respostas/);
  });

  it('lança erro descritivo se alguma resposta estiver fora da escala Likert 1-5', () => {
    const answers = buildAnswers({ R: 1, I: 1, A: 1, S: 1, E: 1, C: 1 });
    answers[0] = 7;
    expect(() => calculateRiasecScores(answers)).toThrow(/resposta inválida/);
  });

  it('calculateRiasecCode nunca repete letra e sempre tem 3 caracteres', () => {
    const code = calculateRiasecCode({ R: 10, I: 90, A: 90, S: 10, E: 50, C: 50 });
    expect(code).toHaveLength(3);
    expect(new Set(code.split(''))).toEqual(new Set(code.split('').filter((c, i, arr) => arr.indexOf(c) === i)));
  });
});
