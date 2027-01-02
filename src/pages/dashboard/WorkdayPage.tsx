import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Gauge } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import WorkdayDesk from '@/components/workday/WorkdayDesk';
import WorkdayDebrief from '@/components/workday/WorkdayDebrief';
import { SimulatorVideo } from '@/components/sections/simulator/SimulatorVideo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { initialState, WorkdayState } from '@/features/workday/engine';
import { COMPANY, SKILLS } from '@/features/workday/hrStory';
import { clearWorkday, Experience, loadExperience, loadWorkday, saveExperience, saveWorkday } from '@/features/workday/storage';
import { useAuth } from '@/hooks/useAuth';

const TASKS = [
  'Entender o pedido da sua gestora',
  'Comparar quatro currículos com o que a vaga exige',
  'Conversar com colegas e candidatos, escrevendo com as suas palavras',
  'Escrever sua indicação e melhorar o texto com a devolutiva',
  'Conferir um anúncio feito por IA antes de ele ser publicado',
  'Comparar sua decisão com a de uma profissional',
];

/** Piloto "Mesa de trabalho": abertura → expediente → conversa → reflexão → resumo. */
const Workday = ({ userId }: { userId: string }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [started, setStarted] = useState(() => (loadWorkday(userId)?.phase ?? 'work') !== 'work');
  const [state, setState] = useState<WorkdayState>(() => loadWorkday(userId) ?? initialState());
  const [experience, setExperience] = useState<Experience | null>(() => loadExperience(userId));
  const hasProgress = state.log.length > 0;

  useEffect(() => {
    if (started) saveWorkday(userId, state);
  }, [started, state, userId]);

  const setPhase = (phase: WorkdayState['phase']) => {
    setState((s) => ({ ...s, phase }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const restart = () => {
    clearWorkday(userId);
    setExperience(null);
    setState(initialState());
    setStarted(false);
  };

  if (started && state.phase === 'work') {
    return <WorkdayDesk state={state} setState={setState} onExit={() => navigate('/dashboard/simulador')} onFinish={() => setPhase('compare')} />;
  }

  if (started) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-4xl">
          <WorkdayDebrief
            state={state} experience={experience} persona={user?.enneagramResult ?? null} setPhase={setPhase} onRestart={restart}
            onSave={(e) => { saveExperience(userId, e); setExperience(e); setPhase('done'); }}
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <Badge className="mb-3">Formato atualizado</Badge>
          <h1 className="text-3xl font-bold">Trabalhe um dia em RH</h1>
          <p className="mt-3 text-lg text-muted-foreground">Você é analista júnior na {COMPANY} e precisa indicar alguém para uma vaga de estágio até o meio-dia.</p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2"><Clock className="h-4 w-4" aria-hidden="true" /> Cerca de 20 minutos</span>
            <span className="flex items-center gap-2"><Gauge className="h-4 w-4" aria-hidden="true" /> Não precisa de experiência</span>
          </div>
        </div>
        <section>
          <h2 className="mb-3 text-xl font-semibold">O que você vai fazer</h2>
          <ol className="list-inside list-decimal space-y-2">{TASKS.map((t) => <li key={t}>{t}</li>)}</ol>
        </section>
        <section>
          <h2 className="mb-3 text-xl font-semibold">O que vai praticar</h2>
          <div className="flex flex-wrap gap-2">{SKILLS.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</div>
        </section>
        <p className="text-sm text-muted-foreground">Empresa, pessoas e currículos são fictícios, e as respostas deles são automáticas: se alguém não entender, escreva de outro jeito. Não há nota, e você pode sair e continuar depois neste mesmo navegador. O que você escrever fica salvo só nele, então não coloque dados pessoais.</p>
        <div className="flex flex-wrap gap-3">
          <Button size="lg" className="min-h-11" onClick={() => setStarted(true)}>{hasProgress ? 'Continuar o dia' : 'Começar o dia'}</Button>
          <Button size="lg" variant="outline" className="h-auto min-h-11 whitespace-normal" asChild><Link to="/dashboard/simulador/hr_manager">Fazer a versão rápida, em texto</Link></Button>
        </div>
        <section>
          <h2 className="mb-3 text-xl font-semibold">Quer ver antes como funciona?</h2>
          <SimulatorVideo />
        </section>
      </div>
    </DashboardLayout>
  );
};

const WorkdayPage = () => {
  const { user } = useAuth();
  return user ? <Workday key={user.id} userId={user.id} /> : null;
};

export default WorkdayPage;
