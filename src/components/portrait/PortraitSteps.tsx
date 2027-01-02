import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import type { PortraitStep } from '@/features/portrait/portrait';
import { cn } from '@/lib/utils';

/** As partes do retrato: o que a pessoa já descobriu e o que falta. */
const PortraitSteps = ({ steps }: { steps: PortraitStep[] }) => {
  const done = steps.filter((step) => step.done).length;
  return (
    <section aria-labelledby="retrato" className="rounded-2xl border bg-card p-5 sm:p-6">
      <h2 id="retrato" className="text-xl font-semibold">{done === steps.length ? 'Seu retrato está completo' : `Seu retrato tem ${done} de ${steps.length} partes`}</h2>
      <p className="mt-1 text-muted-foreground">{done === steps.length ? 'Ele continua mudando: viva outras profissões e reveja seus interesses.' : 'Cada parte mostra um lado seu e melhora as sugestões.'}</p>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {steps.map((step) => (
          <li key={step.id} className={cn('flex flex-col rounded-xl p-4', step.done ? 'bg-primary/10' : 'border border-dashed border-muted-foreground/50')}>
            <h3 className="flex items-center gap-2 font-semibold">
              {step.done && <Check className="h-5 w-5 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" />} {step.title}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">{step.done ? 'Feito' : step.invite}</p>
            {(!step.done || step.review) && (
              <Link to={step.to} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-2 text-sm font-semibold text-primary hover:underline dark:text-violet-300">{step.done ? step.review : step.action} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};

export default PortraitSteps;
