import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useDismissCareer } from '@/components/portrait/useDismissCareer';
import Trends from '@/components/trends/Trends';
import { Button } from '@/components/ui/button';
import { riasecDimensions } from '@/data/riasecTypes';
import { findProfessionFutureVisionByKey } from '@/data/professionFutureVision';
import { findCareer } from '@/features/portrait/careers';
import { usePortrait } from '@/features/portrait/usePortrait';
import { WORKDAYS } from '@/features/workdays';

/** Uma carreira do catálogo: o que é, como é o dia, como chegar lá e por que apareceu. */
const CareerPage = () => {
  const career = findCareer(useParams().key);
  const portrait = usePortrait();
  const { dismissed, dismiss, restore } = useDismissCareer();

  if (!career) {
    return <DashboardLayout><p>Não encontramos esta carreira. <Link className="font-medium underline" to="/dashboard/perfil">Voltar à Minha Persona</Link></p></DashboardLayout>;
  }
  const workday = WORKDAYS.find((item) => item.key === career.key);
  const future = findProfessionFutureVisionByKey(career.key);
  const reason = portrait?.suggestions.find((item) => item.key === career.key)?.reason;
  const out = dismissed.includes(career.key);

  return (
    <DashboardLayout>
      <article className="mx-auto max-w-3xl space-y-8">
        <Link to="/dashboard/perfil" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Minha Persona</Link>
        <header className="space-y-3">
          <h1 className="text-3xl font-bold">{career.label}</h1>
          <p className="text-lg">{career.about}</p>
          {reason && <p className="rounded-xl bg-primary/10 px-4 py-3">{reason}</p>}
        </header>
        <section aria-labelledby="dia">
          <h2 id="dia" className="mb-2 text-xl font-semibold">Como é o dia</h2>
          <ul className="list-disc space-y-1 pl-5">{career.day.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section aria-labelledby="formacao">
          <h2 id="formacao" className="mb-2 text-xl font-semibold">Como chegar lá</h2>
          <p>{career.education}</p>
        </section>
        <section aria-labelledby="perfil">
          <h2 id="perfil" className="mb-2 text-xl font-semibold">Interesses que costumam combinar</h2>
          <p>{[...career.riasec].map((letter) => riasecDimensions.find((item) => item.id === letter)?.name).join(', ')}, no teste RIASEC.</p>
        </section>
        <Trends only careers={[career.key]} />
        <div className="flex flex-wrap gap-3">
          {workday && <Button asChild className="h-auto min-h-11 whitespace-normal"><Link to={workday.route}>Viver {workday.subtitle} <ArrowRight aria-hidden="true" /></Link></Button>}
          {future && <Button asChild variant="outline" className="min-h-11"><Link to={`/dashboard/futuro?profession=${career.key}`}>Ver salário e futuro</Link></Button>}
          <Button variant="ghost" className="min-h-11" onClick={() => (out ? restore(career.key) : dismiss(career.key))}>{out ? 'Trazer de volta às sugestões' : 'Não é para mim'}</Button>
        </div>
        {!workday && !future && <p className="text-muted-foreground">Ainda não temos um dia de trabalho nem dados de salário desta carreira.</p>}
      </article>
    </DashboardLayout>
  );
};

export default CareerPage;
