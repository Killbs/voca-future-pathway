import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PlanList from '@/components/career/PlanList';
import { money } from '@/components/career/SalaryInfo';
import Suggestions from '@/components/portrait/Suggestions';
import { Input } from '@/components/ui/input';
import { careerDetails } from '@/data/careerDetails';
import { CAREERS } from '@/features/portrait/careers';
import { careerUrl } from '@/features/portrait/suggest';
import { usePortrait } from '@/features/portrait/usePortrait';
import { WORKDAYS } from '@/features/workdays';
import { normalize } from '@/features/workday/understand';

const GROUPS = [['R', 'Construir e consertar'], ['I', 'Investigar'], ['A', 'Criar'], ['S', 'Cuidar e ensinar'], ['E', 'Liderar e organizar']] as const;

/** Catálogo das carreiras: as em andamento, as sugeridas e todas as outras. */
const CareersPage = () => {
  const portrait = usePortrait();
  const [search, setSearch] = useState('');
  if (!portrait) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;
  const text = normalize(search);
  const found = CAREERS.filter((career) => normalize(`${career.label} ${career.about} ${careerDetails[career.key].courses.join(' ')}`).includes(text));

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-10">
        <header>
          <h1 className="text-3xl font-bold">Carreiras</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Rotina, formação, salário de contratação e um plano para explorar cada uma.</p>
        </header>

        <PlanList user={portrait.user} />

        {portrait.suggestions.length > 0 && (
          <section aria-labelledby="sugestoes">
            <h2 id="sugestoes" className="mb-4 text-xl font-semibold">Sugeridas para você</h2>
            <Suggestions items={portrait.suggestions.slice(0, 3)} />
          </section>
        )}

        <section aria-labelledby="todas" className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="todas" className="text-xl font-semibold">Todas as carreiras</h2>
            <Input type="search" aria-label="Buscar carreira ou curso" placeholder="Buscar carreira ou curso" className="h-11 sm:max-w-xs" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <p aria-live="polite" className="sr-only">{found.length} carreiras</p>
          {found.length === 0 && <p className="text-muted-foreground">Não temos essa carreira ainda. Tente uma palavra parecida.</p>}
          {GROUPS.map(([letter, title]) => {
            const items = found.filter((career) => career.riasec[0] === letter);
            if (items.length === 0) return null;
            return (
              <div key={letter}>
                <h3 className="mb-3 font-semibold text-muted-foreground">{title}</h3>
                <ul className="grid gap-x-8 sm:grid-cols-2">
                  {items.map((career) => {
                    const { salary } = careerDetails[career.key];
                    return (
                      <li key={career.key} className="border-b">
                        <Link to={careerUrl(career.key)} className="block rounded-lg px-2 py-3 hover:bg-primary/10">
                          <span className="font-semibold">{career.label}</span>
                          <span className="block text-sm text-muted-foreground">{career.about}</span>
                          <span className="mt-1 block text-sm">{[salary ? `Na contratação: ${money(salary.mid)}` : 'Sem dado de salário', WORKDAYS.some((day) => day.key === career.key) && 'Tem um dia para viver'].filter(Boolean).join(' · ')}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default CareersPage;
