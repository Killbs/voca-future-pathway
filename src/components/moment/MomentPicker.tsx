import { useEffect } from 'react';
import { toast } from 'sonner';
import type { User } from '@/contexts/AuthContext';
import { Moment, MOMENTS } from '@/data/testVersions';
import { STATUS_OF, takePendingMoment } from '@/features/moment/moment';
import { SCHOOL_AVAILABLE } from '@/features/school/school';
import { useAuth } from '@/hooks/useAuth';

const button = 'min-h-14 w-full rounded-xl border bg-background px-4 py-3 text-left font-medium hover:border-primary';

/** Pergunta uma vez em que momento a pessoa está. Quem fez o teste antes de ter conta já respondeu. */
const MomentPicker = () => {
  const { updateUser } = useAuth();
  const save = async (patch: Partial<User>) => {
    try {
      await updateUser(patch);
    } catch (error) {
      console.error(JSON.stringify({ level: 'error', scope: 'moment', message: 'falha ao salvar', error: String(error) }));
      toast.error('Não foi possível salvar agora. Tente de novo.');
    }
  };
  useEffect(() => {
    const pending = takePendingMoment();
    if (pending) void save({ status: STATUS_OF[pending] });
    // Só na primeira vez que o painel abre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section aria-labelledby="momento" className="rounded-2xl border bg-card p-5 sm:p-6">
      <h2 id="momento" className="text-xl font-semibold">Em que momento você está?</h2>
      <p className="mb-4 mt-1 text-muted-foreground">Usamos isso para mostrar o que ajuda agora. Dá para mudar em Configurações.</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(MOMENTS) as Moment[]).map((id) => <li key={id}><button type="button" className={button} onClick={() => save({ status: STATUS_OF[id] })}>{MOMENTS[id].label}</button></li>)}
        {SCHOOL_AVAILABLE && <li><button type="button" className={button} onClick={() => save({ accountType: 'escola' })}>Trabalho em uma escola e quero acompanhar alunos</button></li>}
      </ul>
    </section>
  );
};

export default MomentPicker;
