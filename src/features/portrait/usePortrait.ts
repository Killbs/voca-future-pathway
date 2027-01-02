import { useAuth } from '@/hooks/useAuth';
import { useRiasecResult } from '@/hooks/useRiasecResult';
import type { RiasecDimensionScores } from '@/utils/riasecCalculator';
import { buildPortrait } from './portrait';

/** `ready` evita oferecer o RIASEC a quem já fez, enquanto a resposta não chega. */
export function usePortrait() {
  const { user } = useAuth();
  const { data: riasec, isLoading } = useRiasecResult();
  const scores = (riasec?.resultPayload as { dimensionScores?: RiasecDimensionScores } | null | undefined)?.dimensionScores;
  return user ? { user, ready: !isLoading, ...buildPortrait(user, scores ?? null) } : null;
}
