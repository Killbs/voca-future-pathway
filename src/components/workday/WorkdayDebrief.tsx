import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AD_ERRORS, AD_LINES } from '@/features/workday/adReview';
import { AdFound, adResults, derive, feedback, Phase, WorkdayState } from '@/features/workday/engine';
import { ACTIVITIES, BIAS_EXAMPLE, CandidateId, CLOSING_EXAMPLE, REFERENCE, RESUMES, SKILLS } from '@/features/workday/hrStory';
import type { Experience } from '@/features/workday/storage';
import type { EnneagramType } from '@/data/enneagramTypes';
import FeedbackCard from './FeedbackCard';
import Reflection from './Reflection';
import { SideBySide } from './SideBySide';

interface WorkdayDebriefProps {
  state: WorkdayState;
  experience: Experience | null;
  persona: EnneagramType | null;
  setPhase: (phase: Phase) => void;
  onSave: (experience: Experience) => void;
  onRestart: () => void;
}

const Order = ({ order }: { order: CandidateId[] }) => (
  <ol className="list-inside list-decimal space-y-1 text-sm">{order.map((id) => <li key={id}>{RESUMES[id].name}</li>)}</ol>
);

const FOUND: Record<AdFound, string> = {
  primeira: 'Você corrigiu no primeiro envio.',
  depois: 'Você corrigiu depois do comentário da Helena.',
  helena: 'A Helena acertou no fim.',
};

const WorkdayDebrief = ({ state, experience, persona, setPhase, onSave, onRestart }: WorkdayDebriefProps) => {
  const desk = derive(state.log);
  const mine = desk.deliveries[desk.deliveries.length - 1];
  const first = desk.deliveries[0];

  if (state.phase === 'compare' && mine) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Conversa com a Helena</h1>
          <p className="mt-1 text-muted-foreground">Em RH, quase nunca existe uma resposta única. Compare o seu raciocínio com o dela.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-lg">Sua indicação</CardTitle></CardHeader>
            <CardContent className="space-y-4"><Order order={mine.order} /><p className="whitespace-pre-line break-words text-sm">{mine.text}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-lg">Como a Helena escreveria</CardTitle></CardHeader>
            <CardContent className="space-y-4"><Order order={REFERENCE.order} /><p className="text-sm">{REFERENCE.text}</p></CardContent>
          </Card>
        </div>
        {first && first !== mine && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Da primeira à última versão</CardTitle>
              <CardDescription>A Marina devolveu e você refez. Veja o que mudou.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm md:grid-cols-2">
              <div className="space-y-2"><p className="font-semibold">Primeira</p><Order order={first.order} /><p className="whitespace-pre-line break-words">{first.text}</p></div>
              <div className="space-y-2"><p className="font-semibold">Última</p><Order order={mine.order} /><p className="whitespace-pre-line break-words">{mine.text}</p></div>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader><CardTitle className="text-lg">Por que essa ordem</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              {REFERENCE.order.map((id) => (
                <div key={id}><dt className="font-semibold">{RESUMES[id].name}</dt><dd className="text-muted-foreground">{REFERENCE.why[id]}</dd></div>
              ))}
            </dl>
          </CardContent>
        </Card>
        <SideBySide title="Sua resposta ao Davi" mine={desk.biasText} example={BIAS_EXAMPLE} reference="Helena" />
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">O que a IA errou no anúncio</CardTitle>
            <CardDescription>O texto soava certo. Só a comparação com a ficha mostrava os erros.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4 text-sm">
              {adResults(desk).map(({ id, found }) => {
                const error = AD_ERRORS.find((e) => e.id === id)!;
                return (
                  <li key={id}>
                    <p className="font-semibold">{error.title}</p>
                    <p>“{AD_LINES.find((l) => l.id === id)!.text}”</p>
                    <p className="text-muted-foreground">{error.why} {FOUND[found]}</p>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
        <SideBySide title="Seu retorno ao Caio" mine={desk.closingText} example={CLOSING_EXAMPLE} reference="Helena" />
        <FeedbackCard items={feedback(desk)} />
        <Button className="min-h-11" onClick={() => setPhase('reflect')}>Continuar</Button>
      </div>
    );
  }

  return (
    <Reflection
      title="Seu dia em RH" done={state.phase === 'done'} activities={ACTIVITIES} skills={SKILLS} pulses={state.pulses} futureKey="hr_manager"
      experience={experience} persona={persona} onSave={onSave} onRestart={onRestart}
    />
  );
};

export default WorkdayDebrief;
