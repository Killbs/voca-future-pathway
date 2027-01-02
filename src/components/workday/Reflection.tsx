import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Pulse } from '@/features/workday/engine';
import { Experience, Feeling } from '@/features/workday/storage';
import { findProfessionFutureVisionByKey } from '@/data/professionFutureVision';
import type { EnneagramType } from '@/data/enneagramTypes';

/** O que foi marcado durante o dia já vem preenchido; "tanto faz" fica em branco. */
const fromPulses = (pulses: Record<string, Pulse>) =>
  Object.fromEntries(Object.entries(pulses).filter(([, v]) => v !== 'neutro')) as Record<string, Feeling>;

const WOULD_DO: { value: Experience['wouldDo']; label: string }[] = [
  { value: 'sim', label: 'Sim, gostei do ritmo' },
  { value: 'talvez', label: 'Talvez, quero saber mais' },
  { value: 'nao', label: 'Não, não é para mim' },
];

interface ReflectionProps {
  /** Título do resumo, ex.: "Seu dia em RH". */
  title: string;
  done: boolean;
  activities: { id: string; label: string }[];
  skills: string[];
  pulses: Record<string, Pulse>;
  /** Chave da profissão na Visão de Futuro, se existir. */
  futureKey: string;
  experience: Experience | null;
  persona: EnneagramType | null;
  onSave: (experience: Experience) => void;
  onRestart: () => void;
}

/** Do que a pessoa gostou e, depois de salvo, o resumo ao lado da persona. */
const Reflection = ({ title, done, activities, skills, pulses, futureKey, experience, persona, onSave, onRestart }: ReflectionProps) => {
  const [feelings, setFeelings] = useState<Record<string, Feeling>>(experience?.feelings ?? fromPulses(pulses));
  const [wouldDo, setWouldDo] = useState<Experience['wouldDo'] | null>(experience?.wouldDo ?? null);

  if (done && experience) {
    const labels = (feeling: Feeling) => activities.filter((a) => experience.feelings[a.id] === feeling).map((a) => a.label);
    const liked = labels('gostei');
    const disliked = labels('nao-gostei');
    const futureEntry = findProfessionFutureVisionByKey(futureKey);
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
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
          <CardContent className="flex flex-wrap gap-2">{skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}</CardContent>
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
            <Button asChild className="min-h-11"><Link to={`/dashboard/futuro?profession=${futureEntry.professionKey}`}>Ver salário e futuro da profissão</Link></Button>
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
        {activities.map((a) => (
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

export default Reflection;
