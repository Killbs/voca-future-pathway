import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import WorkdayGrid from '@/components/workday/WorkdayGrid';
import { TEXT_ONLY, textRoute } from '@/data/textSimulations';
import { usePortrait } from '@/features/portrait/usePortrait';

/** Só o que dá para abrir hoje: os casos completos e as versões em texto. */
const SimulatorPage = () => {
  const portrait = usePortrait();
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-10">
        <header>
          <h1 className="text-3xl font-bold">Simulador de Carreiras</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Viva uma manhã de trabalho: converse com colegas, analise documentos, decida e receba uma devolutiva. Os ligados a você vêm primeiro.</p>
        </header>
        {portrait && <WorkdayGrid userId={portrait.user.id} suggestions={portrait.suggestions} />}
        <section aria-labelledby="texto">
          <h2 id="texto" className="text-xl font-semibold">Versões curtas, em texto</h2>
          <p className="mb-2 mt-1 text-muted-foreground">Histórias mais simples, em que você escolhe entre opções.</p>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {TEXT_ONLY.map((item) => (
              <li key={item.key} className="border-b">
                <Link to={textRoute(item.key)} className="flex min-h-14 items-center justify-between gap-3 rounded-lg px-2 py-3 hover:bg-primary/10"><span><span className="block font-semibold">{item.profession}</span><span className="block text-sm text-muted-foreground">{item.description}</span></span><ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" /></Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default SimulatorPage;
