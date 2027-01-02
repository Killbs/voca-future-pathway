import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Circle, ClipboardCheck, FolderOpen, ListChecks, LogOut, LucideIcon, Mail, MessagesSquare, NotebookPen, SpellCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { isDemoMode } from '@/demo/demoMode';
import { addEvent, derive, isGroupDone, nextPulse, Pulse, stepGroups, WorkdayEvent, WorkdayState } from '@/features/workday/engine';
import { COMPANY, CONTACTS } from '@/features/workday/hrStory';
import { AppId, AppProps, ChatApp, DocsApp, GlossaryApp, MailApp, NotesApp, ReportApp, Selection } from './apps';
import ReviewApp from './ReviewApp';

const APPS: { id: AppId; label: string; icon: LucideIcon; Component: (props: AppProps) => React.ReactNode }[] = [
  { id: 'chat', label: 'Mensagens', icon: MessagesSquare, Component: ChatApp },
  { id: 'mail', label: 'E-mail', icon: Mail, Component: MailApp },
  { id: 'docs', label: 'Arquivos', icon: FolderOpen, Component: DocsApp },
  { id: 'report', label: 'Indicação', icon: ClipboardCheck, Component: ReportApp },
  { id: 'review', label: 'Revisão', icon: SpellCheck, Component: ReviewApp },
  { id: 'glossary', label: 'Glossário', icon: BookOpen, Component: GlossaryApp },
  { id: 'notes', label: 'Notas', icon: NotebookPen, Component: NotesApp },
];

const PULSE_OPTIONS: { value: Pulse; label: string }[] = [
  { value: 'gostei', label: 'Gostei' },
  { value: 'neutro', label: 'Tanto faz' },
  { value: 'nao-gostei', label: 'Não gostei' },
];

/** Duas janelas lado a lado só quando cabem. */
function useWide(query: string) {
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return wide;
}

interface WorkdayDeskProps {
  state: WorkdayState;
  setState: React.Dispatch<React.SetStateAction<WorkdayState>>;
  onExit: () => void;
  onFinish: () => void;
}

const WorkdayDesk = ({ state, setState, onExit, onFinish }: WorkdayDeskProps) => {
  const desk = useMemo(() => derive(state.log), [state.log]);
  const twoPanes = useWide('(min-width: 1024px)');
  const roomy = useWide('(min-width: 1280px)');
  const [opened, setOpened] = useState<AppId[]>(['chat']);
  const [selection, setSelection] = useState<Selection>({ contact: 'helena', email: null, compose: null, doc: null });
  const [showSteps, setShowSteps] = useState(roomy);
  const [notices, setNotices] = useState<{ id: string; from: string; preview: string; go: () => void }[]>([]);

  const visible = twoPanes ? opened.slice(-2) : opened.slice(-1);

  const select = useCallback((next: Partial<Selection>) => setSelection((s) => ({ ...s, ...next })), []);
  const open = useCallback((app: AppId, next?: Partial<Selection>) => {
    if (next) select(next);
    // Já visível: não troca as janelas de lugar. Senão, entra no lugar da mais antiga.
    setOpened((current) => (current.slice(twoPanes ? -2 : -1).includes(app) ? current : [...current.filter((a) => a !== app), app]));
  }, [select, twoPanes]);
  const close = (app: AppId) => setOpened((current) => current.filter((a) => a !== app));
  const send = useCallback((event: WorkdayEvent) => setState((s) => addEvent(s, event)), [setState]);
  const update: AppProps['update'] = useCallback((patch) => setState((s) => ({ ...s, ...patch })), [setState]);

  const chatVisible = visible.includes('chat');
  const mailVisible = visible.includes('mail');
  const docsVisible = visible.includes('docs');

  // O que está aberto na tela conta como lido.
  useEffect(() => {
    const ids = [
      ...(chatVisible ? desk.messages.filter((m) => m.contact === selection.contact).map((m) => m.id) : []),
      ...(mailVisible && selection.email && !selection.compose ? [selection.email] : []),
    ].filter((id) => !state.seen.includes(id));
    if (ids.length) setState((s) => ({ ...s, seen: [...new Set([...s.seen, ...ids])] }));
  }, [chatVisible, mailVisible, selection.contact, selection.email, selection.compose, desk.messages, state.seen, setState]);

  useEffect(() => {
    if (mailVisible && selection.email === 'pedido') send({ type: 'read-email', id: 'pedido' });
  }, [mailVisible, selection.email, send]);
  useEffect(() => {
    if (docsVisible && desk.docsAvailable && selection.doc) send({ type: 'read-doc', id: selection.doc });
  }, [docsVisible, desk.docsAvailable, selection.doc, send]);

  // Avisos em fila: some o que já foi visto e aparece o próximo.
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    const incoming = [
      ...desk.messages.filter((m) => !m.mine).map((m) => ({ id: m.id, from: CONTACTS[m.contact].name, preview: m.text[0], go: () => open('chat', { contact: m.contact }) })),
      ...desk.emails.filter((e) => !e.sent).map((e) => ({ id: e.id, from: e.person, preview: e.subject, go: () => open('mail', { email: e.id, compose: null }) })),
    ];
    if (known.current) {
      const fresh = incoming.filter((i) => !known.current!.has(i.id));
      if (fresh.length) setNotices((current) => [...current, ...fresh]);
    }
    known.current = new Set(incoming.map((i) => i.id));
  }, [desk.messages, desk.emails, open]);
  const activeNotice = notices.find((n) => !state.seen.includes(n.id));

  // A pergunta só aparece quando não há aviso esperando: o trabalho vem antes.
  const pulse = activeNotice && !desk.finished ? null : nextPulse(state, desk);
  // O aplicativo só existe quando há algo para revisar.
  const apps = APPS.filter((a) => a.id !== 'review' || desk.ad.available);

  const unread: Partial<Record<AppId, number>> = {
    chat: desk.messages.filter((m) => !m.mine && !state.seen.includes(m.id)).length,
    mail: desk.emails.filter((e) => !e.sent && !state.seen.includes(e.id)).length,
  };

  const groups = stepGroups(state, desk);
  const currentIndex = groups.findIndex((g) => !isGroupDone(g));
  const doneCount = currentIndex === -1 ? groups.length : currentIndex;
  const later = currentIndex === -1 ? [] : groups.slice(currentIndex + 1);
  const props: AppProps = { state, desk, selection, select, send, update, open };

  return (
    <div className={cn('fixed inset-0 z-50 flex flex-col bg-gradient-to-br from-[#17102b] via-[#3a2069] to-[#8a4a32] text-foreground', isDemoMode && 'pb-9')}>
      <header className="flex h-14 shrink-0 items-center gap-3 bg-black/40 px-3 text-white">
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold">{COMPANY}<span className="hidden font-normal sm:inline">, um dia em RH</span></h1>
        <span className="text-sm tabular-nums" aria-label={`Horário na história: ${desk.time}`}>{desk.time}</span>
        <Button variant="ghost" size="sm" className="h-11 text-white hover:bg-white/15 hover:text-white" aria-expanded={showSteps} onClick={() => setShowSteps((v) => !v)}>
          <ListChecks aria-hidden="true" /> Etapas {doneCount}/{groups.length}
        </Button>
        <Button variant="ghost" size="sm" className="h-11 text-white hover:bg-white/15 hover:text-white" onClick={onExit} aria-label="Sair e continuar depois">
          <LogOut aria-hidden="true" /> <span className="hidden sm:inline">Sair</span>
        </Button>
      </header>

      <div role="status" className="shrink-0">
        {desk.finished ? (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-800 px-4 py-2 text-sm text-white">
            <span>Expediente concluído.</span>
            <Button size="sm" variant="secondary" className="min-h-10" onClick={onFinish}>Conversar com a Helena</Button>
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
              <button key={value} type="button" className="min-h-10 rounded-md border border-violet-900 bg-white px-3 font-medium hover:bg-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-900" onClick={() => update({ pulses: { ...state.pulses, [pulse.id]: value } })}>{label}</button>
            ))}
          </div>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav aria-label="Aplicativos" className="flex shrink-0 justify-around bg-black/40 p-1 md:w-24 md:flex-col md:justify-start md:gap-1 md:p-2">
          {apps.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => open(id)}
              aria-pressed={visible.includes(id)}
              className={cn('relative flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-md px-0.5 text-[10px] text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white md:min-h-14 md:flex-none md:text-xs', visible.includes(id) && 'bg-white/20')}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="max-w-full truncate">{label}</span>
              {!!unread[id] && (
                <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[11px] font-semibold text-black">{unread[id]}<span className="sr-only"> não lidas</span></span>
              )}
            </button>
          ))}
        </nav>

        <main className="flex min-h-0 min-w-0 flex-1 gap-3 p-2 md:p-3">
          {visible.length === 0 && <p className="m-auto text-sm text-white">Abra um aplicativo para continuar.</p>}
          {APPS.filter((a) => visible.includes(a.id)).map(({ id, label, Component }) => (
            <section key={id} aria-label={label} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-xl">
              <div className="flex h-10 shrink-0 items-center justify-between border-b bg-muted pl-4 pr-1">
                <h2 className="text-sm font-semibold">{label}</h2>
                <Button variant="ghost" size="icon" className="hidden h-8 w-8 md:inline-flex" onClick={() => close(id)} aria-label={`Fechar ${label}`}><X /></Button>
              </div>
              <Component {...props} />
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

export default WorkdayDesk;
