import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { User } from '@/contexts/AuthContext';
import { momentOf } from '@/features/moment/moment';
import { activePlans, planFor } from '@/features/plan/plan';
import { findCareer } from '@/features/portrait/careers';
import { careerUrl } from '@/features/portrait/suggest';

/** Planos em andamento, com o próximo passo de cada um. */
const PlanList = ({ user }: { user: User }) => {
  const plans = activePlans(user);
  if (plans.length === 0) return null;
  return (
    <section aria-labelledby="planos">
      <h2 id="planos" className="mb-4 text-xl font-semibold">Seus planos</h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {plans.map((key) => {
          const steps = planFor(user, key, momentOf(user.status));
          const next = steps.find((step) => !step.done);
          const done = steps.filter((step) => step.done).length;
          return (
            <li key={key}>
              <Link to={careerUrl(key)} className="flex h-full items-center justify-between gap-4 rounded-2xl border bg-card p-5 hover:border-primary">
                <span>
                  <span className="block text-lg font-semibold">{findCareer(key)?.label}</span>
                  <span className="block text-muted-foreground">{next ? `Próximo passo: ${next.title.toLowerCase()}` : 'Todos os passos feitos'}</span>
                  <span className="mt-1 block text-sm">{done} de {steps.length} passos</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default PlanList;
