import { describe, it, expect } from "vitest";
import {
  calculateEnneagramV2Result,
  calculateRawScores,
  calculateInconsistentTypeIds,
  resolveDominantType,
  calculateWing,
} from "./enneagramCalculator";

// Todos os cenários abaixo usam a ordem real de perguntas do Bloco 1
// (ver enneagramQuestions.ts / enneagramTestSequence.ts, seção 3 do doc):
//   Q1{1,2,3} Q2{4,5,6} Q3{7,8,9} Q4{1,4,7} Q5{2,5,8} Q6{3,6,9}
//   Q7{1,5,9} Q8{2,6,7} Q9{3,4,8} Q10{1,6,8} Q11{2,4,9} Q12{3,5,7}
// `forcedChoiceAnswers` é um typeId por pergunta, na ordem Q1..Q12.

const LOW = 2; // resposta Likert "Discordo" — nunca sinaliza inconsistência.

describe("calculateRawScores", () => {
  it("conta 0-4 por tipo, soma total 12", () => {
    const answers = [1, 4, 7, 1, 2, 3, 1, 2, 3, 1, 2, 3];
    const scores = calculateRawScores(answers);
    expect(Object.values(scores).reduce((a, b) => a + b, 0)).toBe(12);
    expect(scores[1]).toBe(4);
  });
});

describe("Cenário 1 — tipo único claro, sem tendência secundária, sem inconsistência", () => {
  // Q1..Q12: 1,6,7,7,2,6,1,6,3,6,9,3 → tipo 6 = 4 (Q2,Q6,Q8,Q10), 1=2, 3=2, 7=2.
  const forcedChoiceAnswers = [1, 6, 7, 7, 2, 6, 1, 6, 3, 6, 9, 3];
  const reverseAnswers = { R1: LOW, R2: LOW, R3: LOW, R4: LOW, R5: LOW, R6: LOW, R7: LOW, R8: LOW, R9: LOW };

  it("calcula pontuação bruta correta", () => {
    const scores = calculateRawScores(forcedChoiceAnswers);
    expect(scores).toEqual({ 1: 2, 2: 1, 3: 2, 4: 0, 5: 0, 6: 4, 7: 2, 8: 0, 9: 1 });
  });

  it("não marca nenhum tipo como inconsistente (reversos todos baixos)", () => {
    const scores = calculateRawScores(forcedChoiceAnswers);
    expect(calculateInconsistentTypeIds(scores, reverseAnswers)).toEqual([]);
  });

  it("resultado: tipo 6 dominante, sem empate, sem tendência secundária (gap=2), asa 6w7", () => {
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, reverseAnswers);
    expect(result.isTie).toBe(false);
    expect(result.dominantTypeId).toBe(6);
    expect(result.tiedTypeIds).toBeNull();
    expect(result.secondaryTendencyTypeId).toBeNull();
    expect(result.inconsistentTypeIds).toEqual([]);
    expect(result.wing).toEqual({ kind: "single", dominantTypeId: 6, wingTypeId: 7 });
  });
});

describe("Cenário 2 — tendência secundária (2º lugar a 1 ponto do 1º)", () => {
  // Q1..Q12: 3,6,9,4,2,3,5,6,3,6,2,3 → tipo3=4 (Q1,Q6,Q9,Q12), tipo6=3 (Q2,Q8,Q10).
  const forcedChoiceAnswers = [3, 6, 9, 4, 2, 3, 5, 6, 3, 6, 2, 3];
  const reverseAnswers = { R1: LOW, R2: LOW, R3: LOW, R4: LOW, R5: LOW, R6: LOW, R7: LOW, R8: LOW, R9: LOW };

  it("calcula pontuação bruta correta", () => {
    const scores = calculateRawScores(forcedChoiceAnswers);
    expect(scores).toEqual({ 1: 0, 2: 2, 3: 4, 4: 1, 5: 1, 6: 3, 7: 0, 8: 0, 9: 1 });
  });

  it("resultado: tipo 3 dominante com forte tendência ao tipo 6, asa 3w2", () => {
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, reverseAnswers);
    expect(result.isTie).toBe(false);
    expect(result.dominantTypeId).toBe(3);
    expect(result.secondaryTendencyTypeId).toBe(6);
    expect(result.inconsistentTypeIds).toEqual([]);
    expect(result.wing).toEqual({ kind: "single", dominantTypeId: 3, wingTypeId: 2 });
  });
});

describe("Cenário 3 — empate real no topo (resultado duplo)", () => {
  // Q1..Q12: 3,6,7,4,5,9,1,6,3,6,2,3 → tipo3=3 (Q1,Q9,Q12), tipo6=3 (Q2,Q8,Q10), empatados; tipo9=2.
  const forcedChoiceAnswers = [3, 6, 7, 4, 5, 9, 1, 6, 3, 6, 2, 3];
  const reverseAnswers = { R1: LOW, R2: LOW, R3: LOW, R4: LOW, R5: LOW, R6: LOW, R7: LOW, R8: LOW, R9: LOW };

  it("calcula pontuação bruta com tipos 3 e 6 empatados em 3", () => {
    const scores = calculateRawScores(forcedChoiceAnswers);
    expect(scores).toEqual({ 1: 1, 2: 1, 3: 3, 4: 1, 5: 1, 6: 3, 7: 1, 8: 0, 9: 1 });
  });

  it("resultado duplo: sem tipo dominante único, tiedTypeIds=[3,6], sem asa calculada", () => {
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, reverseAnswers);
    expect(result.isTie).toBe(true);
    expect(result.dominantTypeId).toBeNull();
    expect(result.tiedTypeIds).toEqual([3, 6]);
    expect(result.secondaryTendencyTypeId).toBeNull();
    expect(result.wing).toBeNull();
  });

  it("desempate fraco: se só um dos empatados estiver inconsistente, ele deixa de ser o resultado", () => {
    const withInconsistency = { ...reverseAnswers, R6: 5 }; // tipo 6 flagged, tipo 3 não.
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, withInconsistency);
    expect(result.inconsistentTypeIds).toContain(6);
    expect(result.isTie).toBe(false);
    expect(result.dominantTypeId).toBe(3);
    expect(result.tiedTypeIds).toBeNull();
  });
});

describe("Cenário 4 — item reverso inconsistente marcado (sem afetar o score nem o dominante)", () => {
  // Mesmas respostas do Cenário 1 (tipo 6 = 4, claramente dominante), mas
  // concordando fortemente com a afirmação reversa do próprio tipo 6.
  const forcedChoiceAnswers = [1, 6, 7, 7, 2, 6, 1, 6, 3, 6, 9, 3];
  const reverseAnswers = { R1: LOW, R2: LOW, R3: LOW, R4: LOW, R5: LOW, R6: 5, R7: LOW, R8: LOW, R9: LOW };

  it("marca tipo 6 como inconsistente (candidato forte + reverso concordado)", () => {
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, reverseAnswers);
    expect(result.inconsistentTypeIds).toEqual([6]);
  });

  it("não altera a pontuação bruta nem o tipo dominante", () => {
    const result = calculateEnneagramV2Result(forcedChoiceAnswers, reverseAnswers);
    expect(result.rawScores[6]).toBe(4);
    expect(result.dominantTypeId).toBe(6);
    expect(result.isTie).toBe(false);
  });
});

describe("resolveDominantType — casos de borda", () => {
  it("empate com ambos inconsistentes: tie persiste", () => {
    const scores = { 1: 0, 2: 0, 3: 4, 4: 0, 5: 0, 6: 4, 7: 0, 8: 0, 9: 0 };
    const result = resolveDominantType(scores, [3, 6]);
    expect(result.isTie).toBe(true);
    expect(result.tiedTypeIds).toEqual([3, 6]);
  });

  it("tendência secundária não é nomeada quando há sub-empate no 2º lugar", () => {
    const scores = { 1: 0, 2: 3, 3: 4, 4: 0, 5: 0, 6: 3, 7: 0, 8: 0, 9: 2 };
    const result = resolveDominantType(scores, []);
    expect(result.isTie).toBe(false);
    expect(result.dominantTypeId).toBe(3);
    expect(result.secondaryTendencyTypeId).toBeNull();
  });
});

describe("calculateWing — casos de borda", () => {
  it("empate entre as duas asas candidatas vira influência combinada", () => {
    const scores = { 1: 0, 2: 2, 3: 4, 4: 2, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
    expect(calculateWing(3, scores)).toEqual({ kind: "combined", dominantTypeId: 3, candidateTypeIds: [2, 4] });
  });

  it("fecha o círculo em 1 (adjacentes 9 e 2)", () => {
    const scores = { 1: 4, 2: 3, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 1 };
    expect(calculateWing(1, scores)).toEqual({ kind: "single", dominantTypeId: 1, wingTypeId: 2 });
  });

  it("fecha o círculo em 9 (adjacentes 8 e 1)", () => {
    const scores = { 1: 1, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 3, 9: 4 };
    expect(calculateWing(9, scores)).toEqual({ kind: "single", dominantTypeId: 9, wingTypeId: 8 });
  });
});
