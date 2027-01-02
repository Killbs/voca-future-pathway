import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, ClipboardCheck, FolderOpen, LucideIcon, Mail, MessagesSquare, NotebookPen, SpellCheck } from 'lucide-react';
import { addEvent, derive, nextPulse, stepGroups, WorkdayEvent, WorkdayState } from '@/features/workday/engine';
import { COMPANY, CONTACTS } from '@/features/workday/hrStory';
import { AppId, AppProps, ChatApp, DocsApp, GlossaryApp, MailApp, NotesApp, ReportApp, Selection } from './apps';
import DeskShell from './DeskShell';
import ReviewApp from './ReviewApp';
import { useDeskWindows } from './useDeskWindows';

const APPS: { id: AppId; label: string; icon: LucideIcon; Component: (props: AppProps) => React.ReactNode }[] = [
  { id: 'chat', label: 'Mensagens', icon: MessagesSquare, Component: ChatApp },
  { id: 'mail', label: 'E-mail', icon: Mail, Component: MailApp },
  { id: 'docs', label: 'Arquivos', icon: FolderOpen, Component: DocsApp },
  { id: 'report', label: 'Indicação', icon: ClipboardCheck, Component: ReportApp },
  { id: 'review', label: 'Revisão', icon: SpellCheck, Component: ReviewApp },
  { id: 'glossary', label: 'Glossário', icon: BookOpen, Component: GlossaryApp },
  { id: 'notes', label: 'Notas', icon: NotebookPen, Component: NotesApp },
];

interface WorkdayDeskProps {
  state: WorkdayState;
  setState: React.Dispatch<React.SetStateAction<WorkdayState>>;
  onExit: () => void;
  onFinish: () => void;
}

const WorkdayDesk = ({ state, setState, onExit, onFinish }: WorkdayDeskProps) => {
  const desk = useMemo(() => derive(state.log), [state.log]);
  const { visible, show, close } = useDeskWindows<AppId>('chat');
  const [selection, setSelection] = useState<Selection>({ contact: 'helena', email: null, compose: null, doc: null });

  const select = useCallback((next: Partial<Selection>) => setSelection((s) => ({ ...s, ...next })), []);
  const open = useCallback((app: AppId, next?: Partial<Selection>) => {
    if (next) select(next);
    show(app);
  }, [select, show]);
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

  const messages = desk.messages.filter((m) => !m.mine);
  const emails = desk.emails.filter((e) => !e.sent);
  const unread: Partial<Record<AppId, number>> = {
    chat: messages.filter((m) => !state.seen.includes(m.id)).length,
    mail: emails.filter((e) => !state.seen.includes(e.id)).length,
  };
  const props: AppProps = { state, desk, selection, select, send, update, open };

  return (
    <DeskShell
      company={COMPANY} subtitle="um dia em RH" time={desk.time} finished={desk.finished} finishLabel="Conversar com a Helena" onFinish={onFinish} onExit={onExit}
      // O aplicativo de revisão só existe quando há algo para revisar.
      apps={APPS.filter((a) => a.id !== 'review' || desk.ad.available).map((a) => ({ ...a, unread: unread[a.id] }))}
      visible={visible} show={show} close={close}
      renderApp={(id) => { const { Component } = APPS.find((a) => a.id === id)!; return <Component {...props} />; }}
      groups={stepGroups(state, desk)}
      incoming={[
        ...messages.map((m) => ({ id: m.id, from: CONTACTS[m.contact].name, preview: m.text[0], go: () => open('chat', { contact: m.contact }) })),
        ...emails.map((e) => ({ id: e.id, from: e.person, preview: e.subject, go: () => open('mail', { email: e.id, compose: null }) })),
      ]}
      seen={state.seen} nextPulse={nextPulse(state, desk)} onPulse={(id, value) => update({ pulses: { ...state.pulses, [id]: value } })}
    />
  );
};

export default WorkdayDesk;
