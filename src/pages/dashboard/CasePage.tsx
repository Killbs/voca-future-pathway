import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Clock, Gauge } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import CaseDebrief from '@/components/cases/CaseDebrief';
import CaseDesk from '@/components/cases/CaseDesk';
import { professionsData } from '@/components/sections/simulator/ProfessionCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { findCase } from '@/features/cases';
import { CaseState, initialCase } from '@/features/cases/engine';
import type { CaseDef } from '@/features/cases/types';
import { UPDATED_LABEL } from '@/features/workdays';
import { clearCase, Experience, loadCase, loadCaseExperience, saveCase, saveCaseExperience } from '@/features/workday/storage';
import { useAuth } from '@/hooks/useAuth';

/** Um caso no formato "Mesa de trabalho": abertura → expediente → conversa → reflexão → resumo. */
const Case = ({ def, userId }: { def: CaseDef; userId: string }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<CaseState>(() => loadCase(userId, def.key) ?? initialCase());
  const [started, setStarted] = useState(state.phase !== 'work');
  const [experience, setExperience] = useState<Experience | null>(() => loadCaseExperience(userId, def.key));
  const textVersion = professionsData.find((p) => p.workdayRoute === `/dashboard/simulador/${def.key}/mesa`)?.simulationRoute;

  useEffect(() => {
    if (started) saveCase(userId, def.key, state);
  }, [started, state, userId, def.key]);

  const setPhase = (phase: CaseState['phase']) => {
    setState((s) => ({ ...s, phase }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const restart = () => {
    clearCase(userId, def.key);
    setExperience(null);
    setState(initialCase());
    setStarted(false);
  };

  if (started && state.phase === 'work') {
    return <CaseDesk def={def} state={state} setState={setState} onExit={() => navigate('/dashboard/simulador')} onFinish={() => setPhase('compare')} />;
  }
  if (started) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-4xl">
          <CaseDebrief
            def={def} state={state} experience={experience} persona={user?.enneagramResult ?? null} onContinue={() => setPhase('reflect')} onRestart={restart}
            onSave={(e) => { saveCaseExperience(userId, def.key, e); setExperience(e); setPhase('done'); }}
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <Badge className="mb-3">{UPDATED_LABEL}</Badge>
          <h1 className="text-3xl font-bold">{def.intro.title}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{def.intro.lead}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2"><Clock className="h-4 w-4" aria-hidden="true" /> Cerca de {def.minutes} minutos</span>
            <span className="flex items-center gap-2"><Gauge className="h-4 w-4" aria-hidden="true" /> Não precisa de experiência</span>
          </div>
        </div>
        <section>
          <h2 className="mb-3 text-xl font-semibold">O que você vai fazer</h2>
          <ol className="list-inside list-decimal space-y-2">{def.intro.tasks.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">O que vai praticar</h2>
          <div className="flex flex-wrap gap-2">{def.skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</div>
        </section>
        {def.intro.note && <p className="rounded-md border p-3 text-sm">{def.intro.note}</p>}
        <p className="text-sm text-muted-foreground">Empresa, pessoas e dados são fictícios, e as respostas são automáticas: se alguém não entender, escreva de outro jeito. Não há nota, e você pode sair e continuar depois neste mesmo navegador. O que você escrever fica salvo só nele, então não coloque dados pessoais.</p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="min-h-11" onClick={() => setStarted(true)}>{state.log.length ? 'Continuar o dia' : 'Começar o dia'}</Button>
          {textVersion && <Button size="lg" variant="outline" className="h-auto min-h-11 whitespace-normal" asChild><Link to={textVersion}>Fazer a versão rápida, em texto</Link></Button>}
        </div>
      </div>
    </DashboardLayout>
  );
};

const CasePage = () => {
  const { user } = useAuth();
  const { caseKey } = useParams<{ caseKey: string }>();
  const def = findCase(caseKey);
  if (!def) return <Navigate to="/dashboard/simulador" replace />;
  return user ? <Case key={`${def.key}:${user.id}`} def={def} userId={user.id} /> : null;
};

export default CasePage;
