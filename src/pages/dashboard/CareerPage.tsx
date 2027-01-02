import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CareerPlan from '@/components/career/CareerPlan';
import SalaryInfo from '@/components/career/SalaryInfo';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useDismissCareer } from '@/components/portrait/useDismissCareer';
import Trends from '@/components/trends/Trends';
import { Button } from '@/components/ui/button';
import { careerDetails } from '@/data/careerDetails';
import { riasecDimensions } from '@/data/riasecTypes';
import { findCareer } from '@/features/portrait/careers';
import { SKILLS } from '@/features/portrait/skills';
import { usePortrait } from '@/features/portrait/usePortrait';

const List = ({ title, items }: { title: string; items: readonly string[] }) => (
  <div><h3 className="mb-2 font-semibold">{title}</h3><ul className="list-disc space-y-1 pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul></div>
);

/** Tudo sobre uma carreira em um lugar: rotina, plano, formação e mercado. */
const CareerPage = () => {
  const career = findCareer(useParams().key);
  const portrait = usePortrait();
  const { dismissed, dismiss, restore } = useDismissCareer();

  if (!career) {
    return <DashboardLayout><p>Não encontramos esta carreira. <Link className="font-medium underline" to="/dashboard/carreiras">Ver todas as carreiras</Link></p></DashboardLayout>;
  }
  const details = careerDetails[career.key];
  const reason = portrait?.suggestions.find((item) => item.key === career.key)?.reason;
  const out = dismissed.includes(career.key);

  return (
    <DashboardLayout>
      <article className="mx-auto max-w-4xl space-y-10">
        <header className="space-y-3">
          <Link to="/dashboard/carreiras" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:underline"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Carreiras</Link>
          <h1 className="text-3xl font-bold">{career.label}</h1>
          <p className="text-lg">{career.about}</p>
          {reason && <p className="rounded-xl bg-primary/10 px-4 py-3">{reason}</p>}
        </header>

        <section className="grid gap-6 sm:grid-cols-2">
          <List title="Como é o dia" items={career.day} />
          <List title="O que você vai usar" items={details.skills.map((key) => SKILLS[key])} />
        </section>

        {portrait && <CareerPlan career={career} user={portrait.user} />}

        <section aria-labelledby="formacao" className="space-y-4">
          <h2 id="formacao" className="text-xl font-semibold">Formação</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <List title="Cursos que levam até lá" items={details.courses} />
            {details.shortcuts.length > 0 && <List title="Outros caminhos" items={details.shortcuts} />}
          </div>
          {details.requirement && <p><span className="font-semibold">Exigência:</span> {details.requirement}</p>}
          <p className="text-sm text-muted-foreground">Não fazemos ranking de faculdades. Antes de se matricular, confira se o curso é reconhecido e que nota ele tem no <a className="underline" href="https://emec.mec.gov.br/" target="_blank" rel="noopener noreferrer">e-MEC</a>, a consulta oficial do Ministério da Educação.</p>
        </section>

        <section aria-labelledby="mercado" className="space-y-5">
          <h2 id="mercado" className="text-xl font-semibold">Mercado hoje</h2>
          <SalaryInfo career={career.key} />
          <dl className="space-y-3">
            {[['O que está mudando', details.changing], ['Onde há espaço', details.opening], ['Vale saber', details.attention]].map(([term, text]) => <div key={term}><dt className="font-semibold">{term}</dt><dd>{text}</dd></div>)}
          </dl>
          <p className="text-sm text-muted-foreground">Estes três pontos são uma análise nossa, sem previsão em números. Use como ponto de partida para pesquisar.</p>
        </section>

        <Trends only careers={[career.key]} />

        <section aria-labelledby="perfil">
          <h2 id="perfil" className="mb-2 text-xl font-semibold">Interesses que costumam combinar</h2>
          <p>{[...career.riasec].map((letter) => riasecDimensions.find((item) => item.id === letter)?.name).join(', ')}, no teste RIASEC.</p>
        </section>

        <Button variant="outline" className="min-h-11" onClick={() => (out ? restore(career.key) : dismiss(career.key))}>{out ? 'Trazer de volta às sugestões' : 'Não é para mim'}</Button>
      </article>
    </DashboardLayout>
  );
};

export default CareerPage;
