import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Undo2 } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import InterestsDialog from '@/components/portrait/InterestsDialog';
import InterestTags from '@/components/portrait/InterestTags';
import PersonaBanner from '@/components/portrait/PersonaBanner';
import PortraitSteps from '@/components/portrait/PortraitSteps';
import Suggestions from '@/components/portrait/Suggestions';
import { useDismissCareer } from '@/components/portrait/useDismissCareer';
import TestResults from '@/components/test/TestResults';
import { Button } from '@/components/ui/button';
import WorkdayCard from '@/components/workday/WorkdayCard';
import { chosenValues } from '@/features/portrait/values';
import { findCareer } from '@/features/portrait/careers';
import { usePortrait } from '@/features/portrait/usePortrait';

/**
 * Retrato que evolui: persona, interesses e o que a pessoa achou de cada dia
 * de trabalho. Tudo vem do que ela fez; nada é de exemplo.
 */
const ProfilePage = () => {
  const portrait = usePortrait();
  const { dismissed, restore } = useDismissCareer();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const edit = (open: boolean) => setParams(open ? { editar: 'interesses' } : {}, { replace: true });

  if (!portrait) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;

  const { user, types, name, mascot, steps, lived, achievements, suggestions, surprise, ready } = portrait;
  const meta = user.enneagramV2;
  const values = chosenValues(user.values);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-10">
        <PersonaBanner mascot={mascot} eyebrow={types.length > 0 ? `${user.name}, sua persona é` : undefined} title={types.length > 0 ? name : `${user.name}, quem é você no trabalho?`}>
          {types.length > 0 ? (
            <div className="max-w-2xl space-y-2">
              {types.map((type) => <p key={type.id}>{type.description}</p>)}
              <p><span className="font-semibold">O que te move:</span> {types.map((type) => type.motivation).join(' ')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p>O teste vocacional revela a sua persona em 21 cenas rápidas.</p>
              <Button asChild className="min-h-11"><Link to="/dashboard/teste">Fazer o teste</Link></Button>
            </div>
          )}
          <div>
            <h2 className="mb-2 font-semibold">Do que eu gosto</h2>
            <InterestTags interests={user.interests} onEdit={() => edit(true)} />
          </div>
        </PersonaBanner>

        {ready && <PortraitSteps steps={steps} />}

        {(types.length > 0 || user.interests.length > 0 || lived > 0) && (
          <section aria-labelledby="sugestoes">
            <h2 id="sugestoes" className="mb-4 text-xl font-semibold">Para você experimentar</h2>
            <Suggestions items={suggestions.slice(0, surprise ? 5 : 6)} surprise={surprise} />
            {dismissed.length > 0 && (
              <div className="mt-5">
                <h3 className="font-semibold">Você descartou</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {dismissed.map((key) => <li key={key}><Button variant="outline" size="sm" className="min-h-11" aria-label={`Trazer de volta ${findCareer(key)?.label}`} onClick={() => restore(key)}><Undo2 aria-hidden="true" /> {findCareer(key)?.label}</Button></li>)}
                </ul>
              </div>
            )}
          </section>
        )}

        {values.length > 0 && (
          <section aria-labelledby="valores">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="valores" className="text-xl font-semibold">O que importa para você no trabalho</h2><Link className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline dark:text-violet-300" to="/dashboard/valores">Rever minhas escolhas</Link></div>
            <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">{values.map((item) => <li key={item.id} className="border-b py-2">{item.label}</li>)}</ul>
          </section>
        )}

        {lived > 0 && (
          <section aria-labelledby="vivido">
            <h2 id="vivido" className="mb-4 text-xl font-semibold">O que você descobriu na prática</h2>
            <div className="grid gap-4 lg:grid-cols-2"><WorkdayCard userId={user.id} /></div>
          </section>
        )}

        {types.length > 0 && user.enneagramResult && (
          <section aria-labelledby="teste">
            <h2 id="teste" className="mb-4 text-xl font-semibold">O que o teste mostrou</h2>
            <TestResults
              bare
              result={{
                primaryTypeId: user.enneagramResult.id,
                isTie: meta?.isTie ?? false,
                tiedTypeIds: meta?.tiedTypeIds ?? null,
                secondaryTendencyTypeId: meta?.secondaryTendencyTypeId ?? null,
                wing: meta?.wing ?? null,
                inconsistentTypeIds: meta?.inconsistentTypeIds ?? [],
              }}
              onRetake={() => navigate('/dashboard/teste')}
            />
          </section>
        )}

        {ready && achievements.length > 0 && (
          <section aria-labelledby="conquistas">
            <h2 id="conquistas" className="mb-4 text-xl font-semibold">Minhas conquistas</h2>
            <ul className="flex flex-wrap gap-x-8 gap-y-4">
              {achievements.map(({ title, description, icon: Icon }) => (
                <li key={title} className="flex items-center gap-3">
                  <span className="rounded-xl bg-reward/15 p-3"><Icon className="h-6 w-6 text-reward" aria-hidden="true" /></span>
                  <span><span className="block font-semibold">{title}</span><span className="text-sm text-muted-foreground">{description}</span></span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <InterestsDialog open={params.get('editar') === 'interesses'} interests={user.interests} onClose={() => edit(false)} />
    </DashboardLayout>
  );
};

export default ProfilePage;
