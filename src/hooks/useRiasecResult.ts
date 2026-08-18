import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { api, TestResultResponse } from '@/lib/api';
import { useAuth } from './useAuth';

/**
 * Busca o resultado mais recente do RIASEC (`GET /me/test-result?testType=riasec`)
 * — separado de `useAuth().user`, que só expõe o Eneagrama (ver
 * `AuthContext.tsx`). `null` (não erro) quando o usuário ainda não fez o
 * teste — usado tanto pela tela de resultado quanto pelo CTA "aprofunde sua
 * persona" (não insiste se já foi feito).
 */
export function useRiasecResult(): UseQueryResult<TestResultResponse | null> {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ['test-result', 'riasec'],
    queryFn: () => api.getTestResult('riasec'),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });
}
