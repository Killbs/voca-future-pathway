import { toast } from 'sonner';
import { useAuth } from './useAuth';
import type { User } from '@/contexts/AuthContext';

/**
 * Persiste um patch de `User` via `updateUser` (PATCH /me real) mostrando
 * feedback correto ao usuário — só exibe o toast de sucesso depois que a
 * chamada de fato completa, e mostra erro (nunca um sucesso falso-positivo)
 * se ela falhar. Mesmo padrão já usado em `AccountDeletionSection.tsx`,
 * extraído aqui porque `src/components/settings/*` tem vários componentes
 * fazendo exatamente isso (achado de revisão: `updateUser(...)` sem
 * `await`/`try-catch` disparava toast de sucesso mesmo quando o PATCH falhava).
 */
export function useUpdateUserSetting() {
  const { updateUser } = useAuth();

  return async (patch: Partial<User>, successMessage: string): Promise<void> => {
    try {
      await updateUser(patch);
      toast.success(successMessage, { id: 'ajuste-salvo' });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? `Não foi possível salvar: ${error.message}`
          : 'Não foi possível salvar sua alteração agora. Tente novamente.',
      );
    }
  };
}
