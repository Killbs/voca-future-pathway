import { toast } from 'sonner';
import { findCareer } from '@/features/portrait/careers';
import { useAuth } from '@/hooks/useAuth';

/** "Não é para mim": tira a carreira das sugestões, e sempre dá para trazer de volta. */
export function useDismissCareer() {
  const { user, updateUser } = useAuth();
  const dismissed = user?.dismissedCareers ?? [];
  const save = async (next: string[], message: string, undo?: () => void) => {
    try {
      await updateUser({ dismissedCareers: next });
      toast.success(message, undo && { action: { label: 'Desfazer', onClick: undo } });
    } catch (error) {
      console.error(JSON.stringify({ level: 'error', scope: 'portrait', message: 'falha ao salvar carreira descartada', error: String(error) }));
      toast.error('Não foi possível salvar agora. Tente de novo.');
    }
  };
  const restore = (key: string) => save(dismissed.filter((item) => item !== key), `${findCareer(key)?.label} voltou às sugestões.`);
  const dismiss = (key: string) => save([...new Set([...dismissed, key])], `${findCareer(key)?.label} saiu das sugestões.`, () => void save(dismissed, 'Desfeito.'));
  return { dismissed, dismiss, restore };
}
