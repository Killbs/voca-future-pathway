import { EnneagramType, enneagramTypes } from "@/data/enneagramTypes";
import { WingResult } from "@/utils/enneagramCalculator";
import type { TestResultResponse } from "@/lib/api";
import type { EnneagramV2Meta } from "@/contexts/AuthContext";

export interface ResolvedEnneagramResult {
  enneagramResult: EnneagramType | null;
  enneagramV2: EnneagramV2Meta | null;
}

const EMPTY_RESULT: ResolvedEnneagramResult = { enneagramResult: null, enneagramV2: null };

/**
 * A partir do `TestResultResponse` cru devolvido por `GET /me`, resolve o
 * shape que o resto do app consome (`AuthContext#user.enneagramResult`/
 * `enneagramV2`). Extraído de `AuthContext.tsx` (era lógica de domínio
 * embutida no `useMemo` que monta `user`) para ser testável isoladamente,
 * sem precisar montar `AuthProvider`/mock do Supabase/React Query em volta —
 * ver `AuthContext.spec.tsx` para os casos de integração que continuam
 * cobrindo o comportamento fim-a-fim.
 *
 * Em caso de empate real (Eneagrama v2, `isTie=true`), `enneagramResult`
 * resolve para o tipo de menor id entre os empatados — nunca `null` só por
 * causa do empate, pra não quebrar telas que assumem um único resultado
 * (Reports, Dashboard). O resultado duplo de verdade só aparece via
 * `enneagramV2.tiedTypeIds` (`TestResults.tsx`).
 */
export function resolveEnneagramFromTestResult(
  testResult: TestResultResponse | null | undefined,
): ResolvedEnneagramResult {
  if (!testResult || (testResult.testType ?? "enneagram") !== "enneagram") {
    return EMPTY_RESULT;
  }

  if (testResult.algorithmVersion !== "v2") {
    const enneagramResult =
      testResult.resultTypeId != null
        ? enneagramTypes.find((type) => type.id === testResult.resultTypeId) ?? null
        : null;
    return { enneagramResult, enneagramV2: null };
  }

  const payload = (testResult.resultPayload ?? {}) as {
    wing?: WingResult | null;
    secondaryTendency?: number | null;
    isTie?: boolean;
    tiedTypeIds?: number[] | null;
    inconsistentTypeIds?: number[];
  };

  const isTie = Boolean(payload.isTie);
  const tiedTypeIds =
    isTie && payload.tiedTypeIds && payload.tiedTypeIds.length > 0
      ? [...payload.tiedTypeIds].sort((a, b) => a - b)
      : null;

  const primaryTypeId = testResult.resultTypeId ?? tiedTypeIds?.[0] ?? null;
  const enneagramResult =
    primaryTypeId != null ? enneagramTypes.find((type) => type.id === primaryTypeId) ?? null : null;

  return {
    enneagramResult,
    enneagramV2: {
      wing: payload.wing ?? null,
      secondaryTendencyTypeId: payload.secondaryTendency ?? null,
      inconsistentTypeIds: payload.inconsistentTypeIds ?? [],
      isTie,
      tiedTypeIds,
    },
  };
}
