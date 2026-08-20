import { describe, it, expect } from 'vitest';
import { resolveEnneagramFromTestResult } from './enneagramResolution';
import type { TestResultResponse } from '@/lib/api';

const baseResult: TestResultResponse = {
  resultTypeId: null,
  answers: [],
  completedAt: '2026-08-17T12:00:00Z',
  testType: 'enneagram',
  algorithmVersion: 'v1',
  resultPayload: null,
};

describe('resolveEnneagramFromTestResult', () => {
  it('devolve tudo null quando não há resultado', () => {
    expect(resolveEnneagramFromTestResult(null)).toEqual({ enneagramResult: null, enneagramV2: null });
  });

  it('devolve tudo null quando o resultado é de outro testType (ex.: riasec)', () => {
    const result = { ...baseResult, testType: 'riasec' as const, resultTypeId: 5 };
    expect(resolveEnneagramFromTestResult(result)).toEqual({ enneagramResult: null, enneagramV2: null });
  });

  it('v1: resolve enneagramResult a partir de resultTypeId, enneagramV2 fica null', () => {
    const result = { ...baseResult, resultTypeId: 5 };
    const resolved = resolveEnneagramFromTestResult(result);
    expect(resolved.enneagramResult?.id).toBe(5);
    expect(resolved.enneagramV2).toBeNull();
  });

  it('v2 sem empate: enneagramResult resolve pro tipo dominante, enneagramV2 expõe asa/tendência secundária', () => {
    const result: TestResultResponse = {
      ...baseResult,
      algorithmVersion: 'v2',
      resultTypeId: 6,
      resultPayload: {
        wing: { kind: 'single', dominantTypeId: 6, wingTypeId: 5 },
        secondaryTendency: 3,
        isTie: false,
        tiedTypeIds: null,
        inconsistentTypeIds: [],
      },
    };
    const resolved = resolveEnneagramFromTestResult(result);
    expect(resolved.enneagramResult?.id).toBe(6);
    expect(resolved.enneagramV2).toEqual({
      wing: { kind: 'single', dominantTypeId: 6, wingTypeId: 5 },
      secondaryTendencyTypeId: 3,
      inconsistentTypeIds: [],
      isTie: false,
      tiedTypeIds: null,
    });
  });

  it('v2 com empate real: enneagramResult resolve pro tipo de menor id, tiedTypeIds vem ordenado', () => {
    const result: TestResultResponse = {
      ...baseResult,
      algorithmVersion: 'v2',
      resultTypeId: null,
      resultPayload: {
        wing: null,
        secondaryTendency: null,
        isTie: true,
        tiedTypeIds: [6, 3],
        inconsistentTypeIds: [4],
      },
    };
    const resolved = resolveEnneagramFromTestResult(result);
    expect(resolved.enneagramResult?.id).toBe(3);
    expect(resolved.enneagramV2?.isTie).toBe(true);
    expect(resolved.enneagramV2?.tiedTypeIds).toEqual([3, 6]);
    expect(resolved.enneagramV2?.inconsistentTypeIds).toEqual([4]);
  });
});
