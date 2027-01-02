import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { User } from '@/contexts/AuthContext';
import { momentOf } from '@/features/moment/moment';
import { planFor, startPlan, stopPlan, togglePlanStep } from '@/features/plan/plan';
import type { Career } from '@/features/portrait/careers';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

/** Plano de cinco passos para explorar uma carreira. */
const CareerPlan = ({ career, user }: { career: Career; user: User }) => {
  const { updateUser } = useAuth();
  const active = !!user.plans?.[career.key];
  const steps = planFor(user, career.key, momentOf(user.status));
  const done = steps.filter((step) => step.done).length;
  const save = async (plans: User['plans'], message?: string) => {
    try {
      await updateUser({ plans });
      if (message) toast.success(message);
    } catch (error) {
      console.error(JSON.stringify({ level: 'error', scope: 'plan', message: 'falha ao salvar o plano', error: String(error) }));
      toast.error('Não foi possível salvar agora. Tente de novo.');
    }
  };

  return (
    <section aria-labelledby="plano" className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="plano" className="text-xl font-semibold">Seu plano para explorar</h2>
          <p className="mt-1 text-muted-foreground">{active ? `${done} de ${steps.length} passos feitos.` : 'Cinco passos pequenos para descobrir se esta carreira é para você.'}</p>
        </div>
        {active
          ? <Button variant="ghost" className="min-h-11" onClick={() => save(stopPlan(user.plans, career.key), 'Plano retirado.')}>Parar de seguir</Button>
          : <Button className="min-h-11" onClick={() => save(startPlan(user.plans, career.key), 'Plano começado. Ele também aparece no painel.')}>Começar o plano</Button>}
      </div>
      <ol className="mt-5 space-y-4">
        {steps.map((step, i) => (
          <li key={step.id} className="flex gap-4">
            {step.auto || !active ? (
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-semibold', step.done && 'border-primary bg-primary text-primary-foreground')}>{step.done ? <Check className="h-5 w-5" aria-label="Feito" /> : i + 1}</span>
            ) : (
              <button
                type="button" aria-pressed={step.done} aria-label={`${step.title}: marcar como feito`} onClick={() => save(togglePlanStep(user.plans, career.key, step.id))}
                className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-primary font-semibold transition-colors', step.done ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/10')}
              >{step.done ? <Check className="h-5 w-5" aria-hidden="true" /> : i + 1}</button>
            )}
            <div className="min-w-0 pt-1.5">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-muted-foreground">{step.detail}</p>
              {step.link && <Link to={step.link.to} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline dark:text-violet-300">{step.link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
            </div>
          </li>
        ))}
      </ol>
      {active && <p className="mt-4 text-sm text-muted-foreground">Toque no número para marcar. O dia de trabalho se marca sozinho quando você termina o caso.</p>}
    </section>
  );
};

export default CareerPlan;
