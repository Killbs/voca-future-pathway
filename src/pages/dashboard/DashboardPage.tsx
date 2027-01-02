import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import InterestTags from '@/components/portrait/InterestTags';
import PersonaBanner from '@/components/portrait/PersonaBanner';
import Suggestions from '@/components/portrait/Suggestions';
import Trends from '@/components/trends/Trends';
import { Button } from '@/components/ui/button';
import { usePortrait } from '@/features/portrait/usePortrait';

/** Resumo da Minha Persona e um único próximo passo. Os dois leem o mesmo retrato. */
const DashboardPage = () => {
  const portrait = usePortrait();
  if (!portrait) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;

  const { user, types, name, mascot, steps, next, suggestions, surprise, ready } = portrait;
  const done = steps.filter((step) => step.done).length;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <PersonaBanner mascot={mascot} title={`Oi, ${user.name}!`}>
          <p className="text-lg">{types.length > 0 ? <>Sua persona é <strong>{name}</strong>.</> : 'Vamos descobrir o que combina com você?'}</p>
          <InterestTags interests={user.interests} />
          {types.length > 0 && <Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/perfil">Ver minha persona <ArrowRight aria-hidden="true" /></Link></Button>}
        </PersonaBanner>

        {ready && next && (
          <section aria-labelledby="proximo" className="flex flex-col gap-4 rounded-2xl bg-primary p-5 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 id="proximo" className="text-xl font-semibold">Próximo passo: {next.title.toLowerCase()}</h2>
              <p className="mt-1">{next.invite} Seu retrato tem {done} de {steps.length} partes.</p>
            </div>
            <Button asChild variant="secondary" className="min-h-11 shrink-0"><Link to={next.to}>{next.action} <ArrowRight aria-hidden="true" /></Link></Button>
          </section>
        )}

        {(types.length > 0 || user.interests.length > 0) && (
          <section aria-labelledby="sugestoes">
            <h2 id="sugestoes" className="mb-4 text-xl font-semibold">Para você experimentar</h2>
            <Suggestions items={suggestions.slice(0, surprise ? 2 : 3)} surprise={surprise} />
          </section>
        )}

        <Trends careers={suggestions.map((item) => item.key)} />

        <nav aria-label="Outras áreas" className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/simulador">Todas as simulações</Link></Button>
          <Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/futuro">Salário e futuro das profissões</Link></Button>
          <Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/relatorios">Meu relatório</Link></Button>
        </nav>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
