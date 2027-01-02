import { useRef, useState } from 'react';
import { Check, Circle, ListChecks, LogOut, LucideIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { isDemoMode } from '@/demo/demoMode';
import { isGroupDone, Pulse, StepGroup } from '@/features/workday/engine';
import { useWide } from './useDeskWindows';

const PULSE_OPTIONS: { value: Pulse; label: string }[] = [
  { value: 'gostei', label: 'Gostei' },
  { value: 'neutro', label: 'Tanto faz' },
  { value: 'nao-gostei', label: 'Não gostei' },
];

interface Notice { id: string; from: string; preview: string; go: () => void }

interface DeskShellProps<App extends string> {
  company: string;
  subtitle: string;
  /** Horário na história. */
  time: string;
  finished: boolean;
  finishLabel: string;
  onFinish: () => void;
  onExit: () => void;
  apps: { id: App; label: string; icon: LucideIcon; unread?: number }[];
  visible: App[];
  show: (app: App) => void;
  close: (app: App) => void;
  renderApp: (app: App) => React.ReactNode;
  groups: StepGroup[];
  /** Mensagens e e-mails recebidos, em ordem. */
  incoming: Notice[];
  seen: string[];
  nextPulse: { id: string; question: string } | null;
  onPulse: (id: string, value: Pulse) => void;
}

/** Moldura da mesa de trabalho: barra do dia, avisos, aplicativos, janelas e etapas. */
const DeskShell = <App extends string>({ company, subtitle, time, finished, finishLabel, onFinish, onExit, apps, visible, show, close, renderApp, groups, incoming, seen, nextPulse, onPulse }: DeskShellProps<App>) => {
  const roomy = useWide('(min-width: 1280px)');
  const [showSteps, setShowSteps] = useState(roomy);

  // Avisos em fila: some o que já foi visto e aparece o próximo. O que já existia ao abrir não avisa.
  const known = useRef<Set<string> | null>(null);
  if (!known.current) known.current = new Set(incoming.map((i) => i.id));
  const activeNotice = incoming.find((i) => !known.current!.has(i.id) && !seen.includes(i.id));
  // A pergunta só aparece quando não há aviso esperando: o trabalho vem antes.
  const pulse = activeNotice && !finished ? null : nextPulse;

  const currentIndex = groups.findIndex((g) => !isGroupDone(g));
  const doneCount = currentIndex === -1 ? groups.length : currentIndex;
  const later = currentIndex === -1 ? [] : groups.slice(currentIndex + 1);

  return (
    <div className={cn('fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-[#17102b] via-[#3a2069] to-[#8a4a32] text-foreground', isDemoMode && 'pb-9')}>
      <header className="flex h-14 shrink-0 items-center gap-3 bg-black/40 px-3 text-white">
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold">{company}<span className="hidden font-normal sm:inline">, {subtitle}</span></h1>
        <span className="text-sm tabular-nums" aria-label={`Horário na história: ${time}`}>{time}</span>
        <Button variant="ghost" size="sm" className="h-11 text-white hover:bg-white/15 hover:text-white" aria-expanded={showSteps} onClick={() => setShowSteps((v) => !v)}>
          <ListChecks aria-hidden="true" /> Etapas {doneCount}/{groups.length}
        </Button>
        <Button variant="ghost" size="sm" className="h-11 text-white hover:bg-white/15 hover:text-white" onClick={onExit} aria-label="Sair e continuar depois">
          <LogOut aria-hidden="true" /> <span className="hidden sm:inline">Sair</span>
        </Button>
      </header>

      <div role="status" className="shrink-0">
        {finished ? (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-800 px-4 py-2 text-sm text-white">
            <span>Expediente concluído.</span>
            <Button size="sm" variant="secondary" className="min-h-10" onClick={onFinish}>{finishLabel}</Button>
          </div>
        ) : activeNotice && (
          <div className="flex items-center gap-3 bg-white px-4 py-2 text-sm text-neutral-900">
            <p className="min-w-0 flex-1 truncate"><strong>{activeNotice.from}:</strong> {activeNotice.preview}</p>
            <Button size="sm" className="min-h-10" onClick={activeNotice.go}>Abrir</Button>
          </div>
        )}
      </div>
      {pulse && (
        <div role="group" aria-label={pulse.question} className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-violet-100 px-4 py-2 text-sm text-violet-950">
          <p>{pulse.question}</p>
          <div className="flex gap-2">
            {PULSE_OPTIONS.map(({ value, label }) => (
              <button key={value} type="button" className="min-h-10 rounded-md border border-violet-900 bg-white px-3 font-medium hover:bg-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-900" onClick={() => onPulse(pulse.id, value)}>{label}</button>
            ))}
          </div>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav aria-label="Aplicativos" className="flex shrink-0 justify-around bg-black/40 p-1 md:w-24 md:flex-col md:justify-start md:gap-1 md:p-2">
          {apps.map(({ id, label, icon: Icon, unread }) => (
            <button
              key={id}
              type="button"
              onClick={() => show(id)}
              aria-pressed={visible.includes(id)}
              className={cn('relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md px-0.5 text-[10px] text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:min-h-14 md:flex-none md:text-xs', visible.includes(id) && 'bg-white/20')}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-full truncate">{label}</span>
              {!!unread && (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-semibold text-black">{unread}<span className="sr-only"> não lidas</span></span>
              )}
            </button>
          ))}
        </nav>

        <main className="flex min-h-0 min-w-0 flex-1 gap-3 p-2 md:p-3">
          {visible.length === 0 && <p className="m-auto text-sm text-white">Abra um aplicativo para continuar.</p>}
          {apps.filter((a) => visible.includes(a.id)).map(({ id, label }) => (
            <section key={id} aria-label={label} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xl">
              <div className="flex h-10 shrink-0 items-center justify-between border-b bg-muted pl-4 pr-1">
                <h2 className="text-sm font-semibold">{label}</h2>
                <Button variant="ghost" size="icon" className="hidden h-8 w-8 md:inline-flex" onClick={() => close(id)} aria-label={`Fechar ${label}`}><X /></Button>
              </div>
              {renderApp(id)}
            </section>
          ))}
        </main>

        {showSteps && (
          <aside aria-label="Etapas do dia" className="absolute inset-y-0 right-0 z-10 w-72 max-w-full overflow-y-auto bg-[#17102b] p-4 text-sm text-white shadow-xl xl:static xl:w-64 xl:bg-black/40">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">Etapas do dia</h2>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-white hover:bg-white/15 hover:text-white" onClick={() => setShowSteps(false)} aria-label="Fechar etapas"><X /></Button>
            </div>
            <ol className="space-y-5">
              {groups.slice(0, doneCount + 1).map((group) => {
                const done = isGroupDone(group);
                return (
                  <li key={group.title}>
                    <p className={cn('font-medium', done && 'text-emerald-300')}>{group.title}{done && <span className="sr-only">, concluída</span>}</p>
                    <ul className="mt-2 space-y-2">
                      {group.steps.map((step) => (
                        <li key={step.label} className={cn('flex gap-2', step.done && 'text-emerald-300')}>
                          {step.done ? <Check className="mt-0.5 h-4 w-4 shrink-0" aria-label="Feito" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0" aria-label="A fazer" />}
                          <span>{step.label}{step.optional && ' (opcional)'}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
            {later.length > 0 && (
              <p className="mt-5 text-white/80">Depois: {later.length} {later.length === 1 ? 'etapa' : 'etapas'}, cerca de {later.reduce((sum, g) => sum + g.minutes, 0)} min.</p>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

export default DeskShell;
