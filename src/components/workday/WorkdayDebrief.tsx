import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, Lightbulb } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { AD_ERRORS, AD_LINES } from '@/features/workday/adReview';
import { AdFound, adResults, derive, feedback, Phase, Pulse, WorkdayState } from '@/features/workday/engine';
import { ACTIVITIES, BIAS_EXAMPLE, CandidateId, CLOSING_EXAMPLE, REFERENCE, RESUMES, SKILLS } from '@/features/workday/hrStory';
import { Experience, Feeling } from '@/features/workday/storage';
import { findProfessionFutureVisionByKey } from '@/data/professionFutureVision';
import type { EnneagramType } from '@/data/enneagramTypes';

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

/** O que a pessoa escreveu ao lado de um exemplo — comparar, não corrigir. */
const SideBySide = ({ title, mine, example }: { title: string; mine: string | null; example: string }) => (
  <Card>
    <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
    <CardContent className="grid gap-4 text-sm md:grid-cols-2">
      <div><p className="mb-1 font-semibold">Você</p><p className="whitespace-pre-line break-words">{mine ?? 'Você preferiu não responder.'}</p></div>
      <div><p className="mb-1 font-semibold">Helena</p><p>{example}</p></div>
    </CardContent>
  </Card>
);

const FOUND: Record<AdFound, string> = {
  primeira: 'Você corrigiu no primeiro envio.',
  depois: 'Você corrigiu depois do comentário da Helena.',
  helena: 'A Helena acertou no fim.',
};

/** O que foi marcado durante o dia já vem preenchido; "tanto faz" fica em branco. */
const fromPulses = (pulses: Record<string, Pulse>) =>
  Object.fromEntries(Object.entries(pulses).filter(([, v]) => v !== 'neutro')) as Record<string, Feeling>;

const WOULD_DO: { value: Experience['wouldDo']; label: string }[] = [
  { value: 'sim', label: 'Sim, gostei do ritmo' },
  { value: 'talvez', label: 'Talvez, quero saber mais' },
  { value: 'nao', label: 'Não, não é para mim' },
];

const WorkdayDebrief = ({ state, experience, persona, setPhase, onSave, onRestart }: WorkdayDebriefProps) => {
  const [feelings, setFeelings] = useState<Record<string, Feeling>>(experience?.feelings ?? fromPulses(state.pulses));
  const [wouldDo, setWouldDo] = useState<Experience['wouldDo'] | null>(experience?.wouldDo ?? null);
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
        <SideBySide title="Sua resposta ao Davi" mine={desk.biasText} example={BIAS_EXAMPLE} />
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
        <SideBySide title="Seu retorno ao Caio" mine={desk.closingText} example={CLOSING_EXAMPLE} />
        <Card>
          <CardHeader><CardTitle className="text-lg">O que aconteceu na sua manhã</CardTitle></CardHeader>
          <CardContent>
            <ul className="space-y-4 text-sm">
              {feedback(desk).map((item) => (
                <li key={item.title} className="flex gap-3">
                  {item.good
                    ? <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label="Ponto forte" />
                    : <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-label="Vale reparar" />}
                  <div><p className="font-semibold">{item.title}</p><p className="text-muted-foreground">{item.text}</p></div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Button className="min-h-11" onClick={() => setPhase('reflect')}>Continuar</Button>
      </div>
    );
  }

  if (state.phase === 'done' && experience) {
    const labels = (feeling: Feeling) => ACTIVITIES.filter((a) => experience.feelings[a.id] === feeling).map((a) => a.label);
    const liked = labels('gostei');
    const disliked = labels('nao-gostei');
    const futureEntry = findProfessionFutureVisionByKey('hr_manager');
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Seu dia em RH</h1>
          <p className="mt-1 text-muted-foreground">{WOULD_DO.find((w) => w.value === experience.wouldDo)?.label}.</p>
        </div>
        <Card>
          <CardContent className="grid gap-6 pt-6 md:grid-cols-2">
            <div><p className="font-semibold">Do que você gostou</p>{liked.length ? <ul className="mt-2 list-inside list-disc text-sm">{liked.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Nada marcado.</p>}</div>
            <div><p className="font-semibold">Do que você não gostou</p>{disliked.length ? <ul className="mt-2 list-inside list-disc text-sm">{disliked.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">Nada marcado.</p>}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">O que você praticou</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">{SKILLS.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</CardContent>
        </Card>
        {persona && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Compare com a sua persona</CardTitle>
              <CardDescription>O teste sugeriu {persona.name}. Veja se combina com o que você sentiu fazendo o trabalho.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="grid gap-4 md:grid-cols-2">
                <div><p className="mb-1 font-semibold">O teste disse</p><ul className="list-inside list-disc">{persona.workStyle.map((w) => <li key={w}>{w}</li>)}</ul></div>
                <div>
                  <p className="mb-1 font-semibold">Você sentiu</p>
                  <ul className="list-inside list-disc">
                    {liked.map((l) => <li key={l}>Gostou: {l.toLowerCase()}</li>)}
                    {disliked.map((l) => <li key={l}>Não gostou: {l.toLowerCase()}</li>)}
                    {!liked.length && !disliked.length && <li>Nada marcado.</li>}
                  </ul>
                </div>
              </div>
              <p className="text-muted-foreground">Se algo não bateu, confie mais na experiência do que no teste: ela mostra você em ação.</p>
            </CardContent>
          </Card>
        )}
        <div className="flex flex-wrap gap-3">
          {/* Visão de Futuro só abre profissões ligadas à persona. */}
          {futureEntry && persona?.careers.includes(futureEntry.profession) && (
            <Button asChild className="min-h-11"><Link to={`/dashboard/futuro?profession=${futureEntry.professionKey}`}>Ver salário e futuro em RH</Link></Button>
          )}
          <Button asChild variant="outline" className="min-h-11"><Link to="/dashboard/simulador">Experimentar outra profissão</Link></Button>
          <Button variant="ghost" className="min-h-11" onClick={onRestart}>Refazer o dia</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Agora, sobre você</h1>
        <p className="mt-1 text-muted-foreground">Suas respostas de durante o dia já estão marcadas. Ajuste se quiser e complete o resto. Pode deixar em branco o que tanto faz.</p>
      </div>
      <div className="space-y-3">
        {ACTIVITIES.map((a) => (
          <fieldset key={a.id} className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <legend className="sr-only">{a.label}</legend>
            <span className="text-sm font-medium" aria-hidden="true">{a.label}</span>
            <div className="flex gap-2">
              {([['gostei', 'Gostei'], ['nao-gostei', 'Não gostei']] as const).map(([value, label]) => {
                const active = feelings[a.id] === value;
                return (
                  <Button
                    key={value} type="button" variant={active ? 'default' : 'outline'} className="min-h-11 flex-1 sm:flex-none" aria-pressed={active}
                    onClick={() => setFeelings(({ [a.id]: _previous, ...rest }) => (active ? rest : { ...rest, [a.id]: value }))}
                  >{label}</Button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <fieldset>
        <legend className="mb-3 font-semibold">Você se vê fazendo isso todo dia?</legend>
        <div className="flex flex-col gap-2 sm:flex-row">
          {WOULD_DO.map((w) => (
            <Button key={w.value} type="button" variant={wouldDo === w.value ? 'default' : 'outline'} aria-pressed={wouldDo === w.value} className={cn('h-auto min-h-11 whitespace-normal')} onClick={() => setWouldDo(w.value)}>{w.label}</Button>
          ))}
        </div>
      </fieldset>
      <Button
        className="min-h-11" disabled={!wouldDo}
        onClick={() => { if (wouldDo) onSave({ completedAt: new Date().toISOString(), feelings, wouldDo }); }}
      >Ver meu resumo</Button>
    </div>
  );
};

export default WorkdayDebrief;
