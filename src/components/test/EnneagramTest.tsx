import { useEffect, useRef, useState } from 'react';
import {
  Annoyed, ArrowLeft, ArrowRight, CloudLightning, Compass, DoorOpen, Frown, Home, Laugh, Lightbulb, LucideIcon, MapPin, Meh, MessageCircleQuestion, PencilRuler, Quote, Rocket, Scale, Signpost, Smile, Sunset, Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { AGREEMENT, MAX_AGE, MIN_AGE, Moment, MOMENTS, stepsFor, suggestMoment } from '@/data/testVersions';
import { useAuth } from '@/hooks/useAuth';
import type { CreateTestResultPayload } from '@/lib/api';
import { savePendingName, savePendingTestResult } from '@/lib/pendingTestResult';
import { savePendingMoment, STATUS_OF } from '@/features/moment/moment';
import { cn } from '@/lib/utils';
import { calculateEnneagramV2Result, EnneagramV2Result } from '@/utils/enneagramCalculator';
import TestNextSteps from './TestNextSteps';
import TestResults from './TestResults';

/** Ícone e cor são da cena, nunca da opção: não podem sugerir uma resposta. */
const SCENE_ICONS: Record<string, LucideIcon> = {
  Q1: Users, Q2: Lightbulb, Q3: DoorOpen, Q4: PencilRuler, Q5: MessageCircleQuestion, Q6: Home, Q7: Scale, Q8: MapPin, Q9: CloudLightning, Q10: Signpost, Q11: Sunset, Q12: Rocket,
};
const SCENE_COLORS = ['bg-orange-300', 'bg-sky-300', 'bg-emerald-300', 'bg-pink-300', 'bg-amber-300', 'bg-violet-300'];
const AGREEMENT_ICONS = [Frown, Annoyed, Meh, Smile, Laugh];

type Stage = 'start' | 'name' | 'age' | 'moment' | 'questions' | 'result';

/** Tempo para a pessoa ver a própria escolha antes de a tela avançar. */
const ADVANCE_MS = 260;

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

const Back = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 font-medium text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white">
    <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Voltar
  </button>
);
const Tile = ({ icon: Icon, color }: { icon: LucideIcon; color: string }) => (
  <span aria-hidden="true" className={cn('flex h-14 w-14 -rotate-3 items-center justify-center rounded-2xl sm:h-16 sm:w-16 text-neutral-950', color)}><Icon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.2} /></span>
);

interface EnneagramTestProps {
  /** Dentro do painel: sem a faixa de tela cheia da área pública. */
  embedded?: boolean;
}

const EnneagramTest = ({ embedded = false }: EnneagramTestProps) => {
  const { isAuthenticated, user, saveTestResult, updateUser } = useAuth();
  const [stage, setStage] = useState<Stage>('start');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [ageError, setAgeError] = useState('');
  const [moment, setMoment] = useState<Moment>('escola');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<EnneagramV2Result | null>(null);
  const advancing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const knownName = user?.name ?? '';
  const called = firstName(knownName || name);
  const steps = stepsFor(moment);
  const step = steps[index];

  // Leitor de tela e teclado acompanham a troca de tela.
  useEffect(() => {
    if (stage !== 'start') heading.current?.focus({ preventScroll: true });
  }, [stage, index]);
  useEffect(() => () => { if (advancing.current) clearTimeout(advancing.current); }, []);

  const go = (next: Stage) => {
    setStage(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const finish = (all: Record<string, number>) => {
    const forced = steps.filter((s) => s.kind === 'forced-choice').map((s) => all[s.id]);
    const reverse = Object.fromEntries(steps.filter((s) => s.kind === 'reverse').map((s) => [s.id, all[s.id]]));
    const final = calculateEnneagramV2Result(forced, reverse);
    setResult(final);
    go('result');

    // Nome e idade não são guardados. O momento de vida vai para o perfil, não para o resultado.
    const payload: CreateTestResultPayload = {
      algorithmVersion: 'v2',
      resultTypeId: final.dominantTypeId ?? undefined,
      answers: forced,
      resultPayload: {
        wing: final.wing,
        secondaryTendency: final.secondaryTendencyTypeId,
        isTie: final.isTie,
        tiedTypeIds: final.tiedTypeIds,
        inconsistentTypeIds: final.inconsistentTypeIds,
      },
    };

    // Visitante vê o resultado sem precisar de login; ele fica guardado na aba
    // e é anexado à conta no primeiro acesso (ver AuthContext).
    if (!isAuthenticated) {
      savePendingTestResult(payload);
      savePendingName(name.trim());
      savePendingMoment(moment);
      return;
    }
    updateUser({ status: STATUS_OF[moment] }).catch((error) => {
      console.error(JSON.stringify({ level: 'error', scope: 'vocational-test', message: 'falha ao salvar o momento de vida', error: String(error) }));
    });
    saveTestResult(payload).catch((error) => {
      console.error(JSON.stringify({ level: 'error', scope: 'vocational-test', message: 'falha ao salvar resultado', error: String(error) }));
      toast.error('Não foi possível salvar seu resultado. Tente refazer o teste.');
    });
  };

  const answer = (value: number) => {
    // Toque duplo não pula a pergunta seguinte.
    if (advancing.current) return;
    const all = { ...answers, [step.id]: value };
    setAnswers(all);
    advancing.current = setTimeout(() => {
      advancing.current = null;
      if (index < steps.length - 1) setIndex(index + 1);
      else finish(all);
    }, ADVANCE_MS);
  };

  const submitAge = () => {
    const value = Number(age);
    if (!Number.isInteger(value) || value < 1 || value > MAX_AGE) { setAgeError('Digite sua idade em números.'); return; }
    if (value < MIN_AGE) { setAgeError(`O teste foi pensado para quem tem ${MIN_AGE} anos ou mais. Que tal explorar o site com alguém da sua família?`); return; }
    setAgeError('');
    setMoment(suggestMoment(value));
    go('moment');
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setResult(null);
    go('moment');
  };

  if (stage === 'result' && result) {
    return (
      // Na área pública, o menu é fixo e cobriria o topo do cartão.
      <div className={embedded ? undefined : 'pt-16'}>
        <TestResults
          greeting={called ? `${called}, sua persona é` : 'Sua persona é'}
          intro={MOMENTS[moment].result}
          result={{
            primaryTypeId: result.dominantTypeId,
            isTie: result.isTie,
            tiedTypeIds: result.tiedTypeIds,
            secondaryTendencyTypeId: result.secondaryTendencyTypeId,
            wing: result.wing,
            inconsistentTypeIds: result.inconsistentTypeIds,
          }}
          onRetake={restart}
          nextSteps={<TestNextSteps isAuthenticated={isAuthenticated} />}
        />
      </div>
    );
  }

  const primary = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange-400 px-7 text-lg font-semibold text-neutral-950 transition-colors hover:bg-orange-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white';
  const choice = 'flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 border-transparent bg-white px-4 py-3 text-left text-base font-medium text-neutral-900 transition-colors sm:px-5 sm:text-lg [@media(hover:hover)]:hover:border-violet-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-300 aria-pressed:border-orange-400 aria-pressed:bg-orange-100';
  const title = 'text-balance text-3xl font-bold leading-tight outline-none sm:text-4xl';
  const field = 'h-14 rounded-2xl border-0 bg-white px-5 text-xl text-neutral-900 md:text-xl placeholder:text-neutral-500 focus-visible:ring-4 focus-visible:ring-orange-300';

  const cheer = index === 7 ? 'Um terço já foi' : index === 14 ? 'Falta só um terço' : index === steps.length - 1 ? 'Última' : '';

  return (
    <section
      aria-label="Teste vocacional"
      className={cn('flex justify-center bg-gradient-to-br from-[#22123f] via-[#472081] to-[#6d2f5c] px-5 text-white', embedded ? 'min-h-[calc(100vh-7rem)] rounded-3xl py-8 sm:px-10' : 'min-h-screen pb-20 pt-20 md:pt-24')}
    >
      {/* A chave refaz a animação de entrada a cada tela. */}
      <div key={`${stage}-${index}`} className="w-full max-w-xl space-y-5 motion-safe:animate-[fade-in-up_0.35s] sm:space-y-6">
        {stage === 'start' && (
          <>
            <Tile icon={Compass} color="bg-orange-300" />
            <h1 className={title}>{called ? `${called}, o que combina com você?` : 'O que combina com você?'}</h1>
            <p className="text-lg text-white/90">São 21 cenas rápidas do seu dia a dia. Não existe resposta certa: escolha a que mais parece com você.</p>
            <button type="button" className={primary} onClick={() => go(knownName ? 'age' : 'name')}>Bora começar <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
            <p className="text-sm text-white/85">
              {user?.enneagramResult ? 'Você já tem uma persona. Ao terminar, o novo resultado fica no lugar dela.' : isAuthenticated ? 'O resultado fica salvo na sua conta.' : 'Você vê o resultado sem criar conta.'} Teste baseado no Eneagrama.
            </p>
          </>
        )}

        {stage === 'name' && (
          <form className="space-y-7" onSubmit={(e) => { e.preventDefault(); if (name.trim()) go('age'); }}>
            <Back onClick={() => go('start')} />
            <h1 ref={heading} tabIndex={-1} className={title}>Como a gente te chama?</h1>
            <div className="space-y-3">
              <label htmlFor="test-name" className="sr-only">Seu nome ou apelido</label>
              <Input id="test-name" className={field} value={name} maxLength={40} autoComplete="given-name" placeholder="Nome ou apelido" aria-describedby="test-name-hint" onChange={(e) => setName(e.target.value)} />
              <p id="test-name-hint" className="text-sm text-white/85">Fica só neste navegador. Se você criar uma conta, o nome já aparece preenchido.</p>
            </div>
            <button type="submit" className={cn(primary, !name.trim() && 'opacity-60')} aria-disabled={!name.trim()}>Continuar <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
          </form>
        )}

        {stage === 'age' && (
          <form className="space-y-7" noValidate onSubmit={(e) => { e.preventDefault(); submitAge(); }}>
            <Back onClick={() => go(knownName ? 'start' : 'name')} />
            <h1 ref={heading} tabIndex={-1} className={title}>{called ? `Oi, ${called}! Quantos anos você tem?` : 'Quantos anos você tem?'}</h1>
            <div className="space-y-3">
              <label htmlFor="test-age" className="sr-only">Sua idade</label>
              <Input id="test-age" className={cn(field, 'w-32')} value={age} inputMode="numeric" maxLength={3} placeholder="Ex.: 16" aria-invalid={!!ageError} aria-describedby="test-age-hint" onChange={(e) => { setAge(e.target.value.replace(/\D/g, '')); setAgeError(''); }} />
              <p id="test-age-hint" role={ageError ? 'alert' : undefined} className={cn('text-sm', ageError ? 'rounded-xl bg-white p-3 font-medium text-red-800' : 'text-white/85')}>{ageError || 'Usamos para escolher cenas que fazem sentido para você. Não guardamos sua idade.'}</p>
            </div>
            <button type="submit" className={primary}>Continuar <ArrowRight className="h-5 w-5" aria-hidden="true" /></button>
          </form>
        )}

        {stage === 'moment' && (
          <>
            <Back onClick={() => go('age')} />
            <h1 ref={heading} tabIndex={-1} className={title}>Qual destes é o seu momento?</h1>
            <ul className="space-y-3">
              {(Object.keys(MOMENTS) as Moment[]).map((id) => (
                <li key={id}>
                  <button type="button" className={choice} onClick={() => { setMoment(id); setIndex(0); setAnswers({}); go('questions'); }}>
                    <span>
                      <span className="block">{MOMENTS[id].label}</span>
                      <span className="block text-base font-normal text-neutral-600">{MOMENTS[id].detail}</span>
                      {age && suggestMoment(Number(age)) === id && <span className="mt-2 inline-block rounded-full bg-orange-200 px-3 py-0.5 text-sm font-semibold text-neutral-900">Parece ser o seu</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {stage === 'questions' && step && (
          <>
            <div className="space-y-3">
              <div className="flex min-h-11 items-center justify-between gap-3">
                <Back onClick={() => (index ? setIndex(index - 1) : go('moment'))} />
                <p className="text-sm font-medium">{cheer && <span className="mr-2 rounded-full bg-white/20 px-3 py-1">{cheer}</span>}{index + 1} de {steps.length}</p>
              </div>
              <div role="progressbar" aria-label="Progresso do teste" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={index + 1} className="h-2.5 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-orange-400 transition-[width]" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
              </div>
            </div>
            <Tile icon={step.kind === 'reverse' ? Quote : SCENE_ICONS[step.id]} color={SCENE_COLORS[index % SCENE_COLORS.length]} />
            {step.kind === 'reverse' && <p className="!-mb-3 text-base sm:text-lg text-white/90">O quanto isto parece com você?</p>}
            <h1 ref={heading} tabIndex={-1} className={cn(title, 'text-[1.375rem] sm:text-3xl')}>{step.kind === 'reverse' ? `“${step.text}”` : step.text}</h1>
            {step.kind === 'forced-choice' ? (
              <ul className="space-y-3">
                {step.options.map((o) => (
                  <li key={o.value}><button type="button" aria-pressed={answers[step.id] === o.value} className={choice} onClick={() => answer(o.value)}>{o.label}</button></li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2">
                {AGREEMENT.map((label, i) => {
                  const Icon = AGREEMENT_ICONS[i];
                  return (
                    <li key={label}><button type="button" aria-pressed={answers[step.id] === i + 1} className={cn(choice, 'min-h-12 py-2')} onClick={() => answer(i + 1)}><Icon className="h-7 w-7 shrink-0 text-violet-700" aria-hidden="true" /> {label}</button></li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default EnneagramTest;
