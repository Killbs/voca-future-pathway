import { useAuth } from '@/hooks/useAuth';
import { useRiasecResult } from '@/hooks/useRiasecResult';
import { buildPortrait } from './portrait';

/** `ready` evita oferecer o RIASEC a quem já fez, enquanto a resposta não chega. */
export function usePortrait() {
  const { user } = useAuth();
  const { data: riasec, isLoading } = useRiasecResult();
  return user ? { user, ready: !isLoading, ...buildPortrait(user, !!riasec) } : null;
}
