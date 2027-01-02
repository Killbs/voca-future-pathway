import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import FeedbackCard from '@/components/workday/FeedbackCard';
import Reflection from '@/components/workday/Reflection';
import { SideBySide } from '@/components/workday/SideBySide';
import { caseFeedback, CaseState, deriveCase, Found, reviewResults } from '@/features/cases/engine';
import type { CaseDef } from '@/features/cases/types';
import type { Experience } from '@/features/workday/storage';
import type { EnneagramType } from '@/data/enneagramTypes';

interface CaseDebriefProps {
  def: CaseDef;
  state: CaseState;
  experience: Experience | null;
  persona: EnneagramType | null;
  onContinue: () => void;
  onSave: (experience: Experience) => void;
  onRestart: () => void;
}

const Version = ({ title, choice, text }: { title: string; choice: string; text: string }) => (
  <div className="space-y-2 text-sm"><p className="font-semibold">{title}</p><p className="font-medium">{choice}</p><p className="whitespace-pre-line break-words">{text}</p></div>
);

const CaseDebrief = ({ def, state, experience, persona, onContinue, onSave, onRestart }: CaseDebriefProps) => {
  const desk = deriveCase(def, state.log);
  const mine = desk.deliveries[desk.deliveries.length - 1];

  if (state.phase !== 'compare' || !mine) {
    return (
      <Reflection
        title={`Seu dia: ${def.profession}`} done={state.phase === 'done'} activities={def.activities} skills={def.skills} pulses={state.pulses} futureKey={def.key}
        experience={experience} persona={persona} onSave={onSave} onRestart={onRestart}
      />
    );
  }

  const first = desk.deliveries[0];
  const manager = def.contacts.manager.name.split(' ')[0];
  const label = (id: string) => def.decision.options.find((o) => o.id === id)?.label ?? '';
  const found: Record<Found, string> = { primeira: 'Você corrigiu no primeiro envio.', depois: `Você corrigiu depois do comentário de ${manager}.`, gestora: `${manager} acertou no fim.` };
  const { reference } = def.decision;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Conversa com {def.managerRef}</h1>
        <p className="mt-1 text-muted-foreground">{def.compareIntro}</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Sua decisão</CardTitle></CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Version title="Você" choice={label(mine.choice)} text={mine.text} />
          <Version title={`Como ${def.managerRef} escreveria`} choice={reference.choice} text={reference.text} />
        </CardContent>
      </Card>
      {first !== mine && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Da primeira à última versão</CardTitle>
            <CardDescription>Sua entrega voltou e você refez. Veja o que mudou.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Version title="Primeira" choice={label(first.choice)} text={first.text} />
            <Version title="Última" choice={label(mine.choice)} text={mine.text} />
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader><CardTitle className="text-lg">O que pesou em cada opção</CardTitle></CardHeader>
        <CardContent>
          <dl className="space-y-3 text-sm">{reference.why.map((w) => <div key={w.title}><dt className="font-semibold">{w.title}</dt><dd className="text-muted-foreground">{w.text}</dd></div>)}</dl>
        </CardContent>
      </Card>
      <SideBySide title={def.dilemma.title} mine={desk.dilemmaText} example={def.dilemma.example} reference={manager} />
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{def.review.cardTitle}</CardTitle>
          <CardDescription>O texto soava certo. Só a comparação com o documento oficial mostrava os erros.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4 text-sm">
            {reviewResults(def, desk).map((r) => {
              const error = def.review.errors.find((e) => e.id === r.id)!;
              return (
                <li key={r.id}>
                  <p className="font-semibold">{error.title}</p>
                  <p>“{def.review.lines.find((l) => l.id === r.id)!.text}”</p>
                  <p className="text-muted-foreground">{error.why} {found[r.found]}</p>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
      <SideBySide title={def.closing.title} mine={desk.closingText} example={def.closing.example} reference={manager} />
      <FeedbackCard items={caseFeedback(def, desk)} />
      <Button className="min-h-11" onClick={onContinue}>Continuar</Button>
    </div>
  );
};

export default CaseDebrief;
