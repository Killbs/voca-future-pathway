import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, ClipboardCheck, FileText, FolderOpen, LucideIcon, Mail, MessagesSquare, NotebookPen, Paperclip, Reply, Send, SpellCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { addCaseEvent, CaseEvent, caseReviewBlocker, CaseState, caseSteps, deliveryBlocker, deriveCase, nextCasePulse, SOURCE } from '@/features/cases/engine';
import type { CaseDef, Role } from '@/features/cases/types';
import { isCrisis } from '@/features/workday/understand';
import ChatView from '@/components/workday/ChatView';
import Composer, { SupportPanel } from '@/components/workday/Composer';
import Criteria from '@/components/workday/Criteria';
import DeskShell from '@/components/workday/DeskShell';
import ReviewView from '@/components/workday/ReviewView';
import { rowClass } from '@/components/workday/rowClass';
import { BackButton, Empty, MailList, Sections, Split, UnreadDot } from '@/components/workday/ui';
import { useDeskWindows } from '@/components/workday/useDeskWindows';

type AppId = 'chat' | 'mail' | 'docs' | 'decision' | 'review' | 'glossary' | 'notes';
const ICONS: Record<AppId, LucideIcon> = { chat: MessagesSquare, mail: Mail, docs: FolderOpen, decision: ClipboardCheck, review: SpellCheck, glossary: BookOpen, notes: NotebookPen };

interface CaseDeskProps {
  def: CaseDef;
  state: CaseState;
  setState: React.Dispatch<React.SetStateAction<CaseState>>;
  onExit: () => void;
  onFinish: () => void;
}

/** Mesa de trabalho de um caso escrito como dados (`features/cases`). */
const CaseDesk = ({ def, state, setState, onExit, onFinish }: CaseDeskProps) => {
  const desk = useMemo(() => deriveCase(def, state.log), [def, state.log]);
  const { visible, show, close } = useDeskWindows<AppId>('chat');
  const [contact, setContact] = useState<Role | null>('manager');
  const [emailId, setEmailId] = useState<string | null>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [support, setSupport] = useState(false);

  const send = useCallback((event: CaseEvent) => setState((s) => addCaseEvent(def, s, event)), [def, setState]);
  const update = useCallback((patch: Partial<Pick<CaseState, 'choice' | 'draft' | 'notes' | 'edits' | 'pulses'>>) => setState((s) => ({ ...s, ...patch })), [setState]);
  const openChat = (id: Role) => { setContact(id); show('chat'); };
  const openMail = (id: string) => { setEmailId(id); show('mail'); };
  const openDoc = (id: string) => { setDocId(id); show('docs'); };

  const chatVisible = visible.includes('chat');
  const mailVisible = visible.includes('mail');
  const docsVisible = visible.includes('docs');

  // O que está aberto na tela conta como lido.
  useEffect(() => {
    const ids = [
      ...(chatVisible ? desk.messages.filter((m) => m.contact === contact).map((m) => m.id) : []),
      ...(mailVisible && emailId ? [emailId] : []),
    ].filter((id) => !state.seen.includes(id));
    if (ids.length) setState((s) => ({ ...s, seen: [...new Set([...s.seen, ...ids])] }));
  }, [chatVisible, mailVisible, contact, emailId, desk.messages, state.seen, setState]);
  useEffect(() => {
    if (mailVisible && emailId === 'pedido') send({ type: 'read-email', id: 'pedido' });
  }, [mailVisible, emailId, send]);
  useEffect(() => {
    if (docsVisible && desk.docsAvailable && docId) send({ type: 'read-doc', id: docId });
  }, [docsVisible, desk.docsAvailable, docId, send]);

  const first = (role: Role) => def.contacts[role].name.split(' ')[0];
  const docs = desk.review.available ? [{ ...def.review.source, id: SOURCE }, ...def.docs] : def.docs;
  const { decision, review, closing } = def;
  const accepted = desk.outcome === 'ok';

  const chatHint = () => {
    if (contact === 'colleague' && desk.twisted && !desk.dilemma) return def.dilemma.hint;
    if (contact === 'manager' && desk.review.available && !desk.review.done) return `Se travar na revisão, pergunte a ${first('manager')}.`;
    if (contact === 'manager') return 'Pode perguntar sobre os arquivos, a decisão ou o texto.';
    return 'Resposta automática. Não escreva dados pessoais.';
  };

  const renderMail = () => {
    const email = desk.emails.find((e) => e.id === emailId);
    /** Envia e já abre a resposta. */
    const answer = (event: CaseEvent) => {
      const replies = deriveCase(def, addCaseEvent(def, state, event).log).emails.filter((e) => !e.sent);
      send(event);
      setEmailId(replies[replies.length - 1].id);
    };
    return (
      <Split
        showDetail={!!email}
        list={<MailList emails={desk.emails} current={email?.id} seen={state.seen} onOpen={setEmailId} />}
        detail={email ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <BackButton onClick={() => setEmailId(null)} label="Voltar aos e-mails" />
            <h3 className="font-semibold">{email.subject}</h3>
            <p className="mb-4 text-xs text-muted-foreground">{email.sent ? 'Para' : 'De'}: {email.person}, {email.time}</p>
            <div className="space-y-3 whitespace-pre-line break-words text-sm">{email.body.map((p) => <p key={p}>{p}</p>)}</div>
            {email.attachments && (
              <div className="mt-6">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Paperclip className="h-3.5 w-3.5" aria-hidden="true" /> {email.attachments.length} anexos</p>
                <div className="flex flex-wrap gap-2">
                  {def.docs.map((d) => <Button key={d.id} variant="outline" size="sm" className="min-h-10" onClick={() => openDoc(d.id)}><FileText aria-hidden="true" /> {d.name}</Button>)}
                </div>
              </div>
            )}
            {!email.sent && !desk.finished && (email.external ? (
              <div className="mt-6 space-y-3 border-t pt-4">
                <Criteria title="Uma boa resposta aqui" items={closing.criteria.map((label) => ({ label }))} />
                <Composer
                  key={email.id} id="case-reply" kind="email" label={`Responder a ${email.person}`} submitLabel="Enviar resposta" placeholder="Escreva sua resposta"
                  hint={desk.askedAgain ? 'A pessoa ficou com uma dúvida. Você pode tentar de novo.' : closing.hint} onSend={(text) => answer({ type: 'reply', text })}
                />
                <Button variant="ghost" className="min-h-11" onClick={() => answer({ type: 'ignore' })}>{desk.askedAgain ? 'Encerrar o dia assim' : 'Encerrar o dia sem responder'}</Button>
              </div>
            ) : (
              <Button variant="outline" className="mt-6 min-h-11" onClick={() => openChat(email.person === def.contacts.manager.name ? 'manager' : 'stakeholder')}><Reply aria-hidden="true" /> Responder por mensagem</Button>
            ))}
          </div>
        ) : <Empty>Escolha um e-mail para ler.</Empty>}
      />
    );
  };

  const renderDocs = () => {
    if (!desk.docsAvailable) return <Empty>Nenhum arquivo ainda. Eles chegam pelo e-mail de {first('manager')}.</Empty>;
    const doc = docs.find((d) => d.id === docId);
    return (
      <Split
        showDetail={!!doc}
        list={docs.map((d) => (
          <button key={d.id} type="button" className={rowClass(d.id === docId)} onClick={() => setDocId(d.id)}>
            <FileText className="h-4 w-4 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" />
            <span className="min-w-0">{d.name}</span>
            {!desk.readDocs.includes(d.id) && <UnreadDot />}
          </button>
        ))}
        detail={doc ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4" key={doc.id}>
            <BackButton onClick={() => setDocId(null)} label="Voltar aos arquivos" />
            <h3 className="text-lg font-semibold">{doc.title}</h3>
            {doc.subtitle && <p className="text-sm text-muted-foreground">{doc.subtitle}</p>}
            {desk.twisted && doc.stale && <p className="mt-2 rounded-md bg-amber-100 p-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">{doc.stale}</p>}
            <Sections sections={doc.sections} />
            {doc.id === SOURCE && <Button variant="outline" className="mt-6 min-h-11" onClick={() => show('review')}>Ir para a revisão</Button>}
          </div>
        ) : <Empty>Abra cada arquivo que veio no e-mail.</Empty>}
      />
    );
  };

  const renderDecision = () => {
    const blocker = deliveryBlocker(def, state, desk);
    const rejected = desk.deliveries.filter((d) => !decision.options.find((o) => o.id === d.choice)?.ok).map((d) => d.choice);
    const submit = () => {
      if (isCrisis(state.draft)) { update({ draft: '' }); setSupport(true); return; }
      setTried(true);
      if (blocker || !state.choice) return;
      send({ type: 'deliver', choice: state.choice, text: state.draft.trim() });
      setTried(false);
      openMail(`resposta-${desk.deliveries.length + 1}`);
    };
    if (support) return <SupportPanel onClose={() => setSupport(false)} />;
    return (
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
        <div>
          <h3 className="font-semibold">{decision.title}</h3>
          <p className="text-sm text-muted-foreground">Para: {def.contacts[decision.to].name}</p>
        </div>
        <fieldset disabled={accepted} className="space-y-2">
          <legend className="mb-2 text-sm font-medium">{decision.question}</legend>
          {decision.options.map((o) => (
            <label key={o.id} className={cn('flex cursor-pointer gap-3 rounded-md border bg-background p-3 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring', state.choice === o.id && 'border-primary bg-primary/5')}>
              <input type="radio" name="case-choice" value={o.id} checked={state.choice === o.id} onChange={() => update({ choice: o.id })} className="mt-0.5 h-5 w-5 shrink-0 accent-violet-700" />
              <span>
                <span className="block font-medium">{o.label}</span>
                <span className="block text-muted-foreground">{o.detail}</span>
                {rejected.includes(o.id) && <span className="block font-medium text-amber-800 dark:text-amber-300">Você já tentou esta opção.</span>}
              </span>
            </label>
          ))}
        </fieldset>
        <Criteria
          title={desk.outcome === 'texto' ? `O que ${first(decision.to)} achou do último texto` : `O que ${first(decision.to)} espera do texto`}
          items={decision.criteria.map((c) => ({ label: c.label, missing: desk.outcome === 'texto' ? desk.gaps.includes(c.id) : undefined }))}
        />
        <div>
          <label htmlFor="case-text" className="mb-2 block text-sm font-medium">{decision.textLabel}</label>
          <Textarea id="case-text" rows={5} value={state.draft} readOnly={accepted} maxLength={800} placeholder={decision.placeholder} className="text-base md:text-sm" onChange={(e) => update({ draft: e.target.value })} />
        </div>
        {accepted ? (
          <p className="rounded-md bg-emerald-100 p-3 text-sm text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">{decision.accepted}</p>
        ) : (
          <div className="space-y-2">
            <Button className="min-h-11" onClick={submit}><Send aria-hidden="true" /> {desk.deliveries.length ? 'Enviar de novo' : 'Enviar'}</Button>
            <p role="status" className="min-h-5 text-sm text-destructive dark:text-red-300">{tried && blocker}</p>
          </div>
        )}
      </div>
    );
  };

  const renderApp = (app: AppId) => {
    switch (app) {
      case 'chat':
        return <ChatView contacts={def.contacts} contact={contact} onSelect={setContact} messages={desk.messages} seen={state.seen} hint={chatHint()} finished={desk.finished} onSend={(to, text) => send({ type: 'say', to, text })} />;
      case 'mail': return renderMail();
      case 'docs': return renderDocs();
      case 'decision': return renderDecision();
      case 'review':
        return (
          <ReviewView
            title={review.title} intro={review.intro} code={review.code} sourceLabel={review.sourceButton} onOpenSource={() => openDoc(SOURCE)}
            reviewer={def.managerRef} criteria={review.criteria} lines={review.lines} edits={state.edits} onEdits={(edits) => update({ edits })}
            last={desk.review.submissions[desk.review.submissions.length - 1]} comments={desk.review.comments} done={desk.review.done}
            blocker={caseReviewBlocker(desk, state.edits)} onSubmit={() => send({ type: 'review', edits: state.edits })}
            unit={review.unit} approved={`Texto aprovado por ${first('manager')}.`} finishedByReviewer={`Texto aprovado, com os últimos ajustes feitos por ${first('manager')}.`}
          />
        );
      case 'glossary':
        return (
          <dl className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm">
            {def.glossary.map((g) => <div key={g.term}><dt className="font-semibold">{g.term}</dt><dd className="text-muted-foreground">{g.meaning}</dd></div>)}
          </dl>
        );
      case 'notes':
        return (
          <div className="flex min-h-0 flex-1 flex-col p-3">
            <Textarea aria-label="Suas anotações" className="min-h-0 flex-1 resize-none text-base md:text-sm" value={state.notes} placeholder="Anote o que achar importante. Só você vê." onChange={(e) => update({ notes: e.target.value })} />
          </div>
        );
    }
  };

  const messages = desk.messages.filter((m) => !m.mine);
  const emails = desk.emails.filter((e) => !e.sent);
  const apps: { id: AppId; label: string; unread?: number }[] = [
    { id: 'chat', label: 'Mensagens', unread: messages.filter((m) => !state.seen.includes(m.id)).length },
    { id: 'mail', label: 'E-mail', unread: emails.filter((e) => !state.seen.includes(e.id)).length },
    { id: 'docs', label: 'Arquivos' },
    { id: 'decision', label: decision.app },
    // O aplicativo de revisão só existe quando há algo para revisar.
    ...(desk.review.available ? [{ id: 'review' as const, label: 'Revisão' }] : []),
    { id: 'glossary', label: 'Glossário' },
    { id: 'notes', label: 'Notas' },
  ];

  return (
    <DeskShell
      company={def.company} subtitle={def.subtitle} time={desk.time} finished={desk.finished} finishLabel={`Conversar com ${def.managerRef}`} onFinish={onFinish} onExit={onExit}
      apps={apps.map((a) => ({ ...a, icon: ICONS[a.id] }))} visible={visible} show={show} close={close} renderApp={renderApp}
      groups={caseSteps(def, state, desk)}
      incoming={[
        ...messages.map((m) => ({ id: m.id, from: def.contacts[m.contact].name, preview: m.text[0], go: () => openChat(m.contact) })),
        ...emails.map((e) => ({ id: e.id, from: e.person, preview: e.subject, go: () => openMail(e.id) })),
      ]}
      seen={state.seen} nextPulse={nextCasePulse(def, state, desk)} onPulse={(id, value) => update({ pulses: { ...state.pulses, [id]: value } })}
    />
  );
};

export default CaseDesk;
