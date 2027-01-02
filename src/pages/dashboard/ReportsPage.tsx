import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { money } from '@/components/career/SalaryInfo';
import DashboardLayout from '@/components/layout/DashboardLayout';
import PersonalProfileSection from '@/components/reports/PersonalProfileSection';
import { Button } from '@/components/ui/button';
import { careerDetails, SALARY_SOURCE } from '@/data/careerDetails';
import { MOMENTS } from '@/data/testVersions';
import { momentOf } from '@/features/moment/moment';
import { activePlans, planFor } from '@/features/plan/plan';
import { findCareer } from '@/features/portrait/careers';
import { careerUrl } from '@/features/portrait/suggest';
import { usePortrait } from '@/features/portrait/usePortrait';
import { chosenValues } from '@/features/portrait/values';
import { progressOf, WORKDAYS } from '@/features/workdays';
import { ENNEAGRAM_TRANSPARENCY_NOTE } from '@/utils/enneagramCalculator';

const WOULD = { sim: 'faria esse trabalho', talvez: 'ficou na dúvida', nao: 'não faria esse trabalho' };

/** Tudo o que a pessoa descobriu, em uma página para imprimir ou salvar em PDF. Lê o mesmo retrato do painel. */
const ReportsPage = () => {
  const portrait = usePortrait();
  if (!portrait) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;
  const { user, types, name, suggestions, lived } = portrait;
  const moment = momentOf(user.status);
  const values = chosenValues(user.values);
  const plans = activePlans(user);
  const days = WORKDAYS.flatMap((day) => { const { experience } = progressOf(day.key, user.id); return experience ? [{ day, experience }] : []; });

  if (types.length === 0 && user.interests.length === 0 && lived === 0) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-2xl space-y-4">
          <h1 className="text-3xl font-bold">Meu relatório</h1>
          <p>Ele se monta com o que você for descobrindo. Comece pelo teste ou pelos seus interesses.</p>
          <div className="flex flex-wrap gap-3"><Button asChild className="min-h-11"><Link to="/dashboard/teste">Fazer o teste</Link></Button><Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/perfil?editar=interesses">Escolher interesses</Link></Button></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <article className="mx-auto max-w-4xl space-y-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Relatório de {user.name}</h1>
            <p className="mt-2 text-muted-foreground">{moment ? `${MOMENTS[moment].label}. ` : ''}Seu Futuro, {new Date().toLocaleDateString('pt-BR')}.</p>
          </div>
          <Button className="min-h-11 shrink-0 print:hidden" onClick={() => window.print()}><Printer aria-hidden="true" /> Imprimir ou salvar em PDF</Button>
        </header>

        <section aria-labelledby="quem" className="space-y-3">
          <h2 id="quem" className="text-2xl font-semibold">Quem eu sou hoje</h2>
          {types.map((type) => <p key={type.id}><strong>{type.professionalTitle}.</strong> {type.description}</p>)}
          {user.interests.length > 0 && <p><strong>Do que eu gosto:</strong> {user.interests.join(', ')}.</p>}
          {values.length > 0 && <p><strong>O que importa para mim:</strong> {values.map((item) => item.label.toLowerCase()).join('; ')}.</p>}
        </section>

        <section aria-labelledby="carreiras" className="space-y-4">
          <h2 id="carreiras" className="text-2xl font-semibold">Carreiras para explorar</h2>
          {suggestions.length === 0 ? <p>Ainda não há sugestões. Marque seus interesses para recebê-las.</p> : (
            <ol className="space-y-5">
              {suggestions.slice(0, 5).map((item) => {
                const details = careerDetails[item.key];
                return (
                  <li key={item.key} className="break-inside-avoid border-b pb-5 last:border-0">
                    <h3 className="text-lg font-semibold"><Link className="underline-offset-4 hover:underline" to={careerUrl(item.key)}>{item.label}</Link></h3>
                    <p>{item.reason}</p>
                    <p><strong>Formação:</strong> {details.courses.join(', ')}.</p>
                    <p><strong>Salário na contratação:</strong> {details.salary ? `metade ganha até ${money(details.salary.mid)} (${details.salary.occupation.toLowerCase()})` : details.noSalary}</p>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="text-sm text-muted-foreground">Salários: {SALARY_SOURCE.label}, {SALARY_SOURCE.period}. Só contratações com carteira assinada.</p>
        </section>

        {days.length > 0 && (
          <section aria-labelledby="vivi" className="space-y-3">
            <h2 id="vivi" className="text-2xl font-semibold">O que eu experimentei</h2>
            {days.map(({ day, experience }) => {
              const felt = (feeling: string) => day.activities.filter((item) => experience.feelings[item.id] === feeling).map((item) => item.label.toLowerCase()).join(', ');
              return <p key={day.key} className="break-inside-avoid"><strong>{day.profession}:</strong> {WOULD[experience.wouldDo]}.{felt('gostei') && ` Gostou de: ${felt('gostei')}.`}{felt('nao-gostei') && ` Não gostou de: ${felt('nao-gostei')}.`}</p>;
            })}
          </section>
        )}

        {plans.length > 0 && (
          <section aria-labelledby="plano" className="space-y-3">
            <h2 id="plano" className="text-2xl font-semibold">Meus planos</h2>
            {plans.map((key) => <div key={key} className="break-inside-avoid"><h3 className="font-semibold">{findCareer(key)?.label}</h3><ul className="list-disc pl-5">{planFor(user, key, moment).map((step) => <li key={step.id}>{step.title}{step.done ? ' (feito)' : ''}</li>)}</ul></div>)}
          </section>
        )}

        {types[0] && (
          <section aria-labelledby="perfil" className="space-y-4">
            <h2 id="perfil" className="text-2xl font-semibold">Jeito de trabalhar: {name}</h2>
            <p className="text-sm text-muted-foreground">Isto descreve o que é típico desta persona. As notas não são uma medição sua. {ENNEAGRAM_TRANSPARENCY_NOTE}</p>
            <PersonalProfileSection persona={types[0]} />
          </section>
        )}
      </article>
    </DashboardLayout>
  );
};

export default ReportsPage;
