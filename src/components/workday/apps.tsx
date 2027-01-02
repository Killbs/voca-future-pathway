import { useState } from 'react';
import { ArrowDown, ArrowUp, FileText, Paperclip, Reply, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { addEvent, deliveryBlocker, derive, Desk, WorkdayEvent, WorkdayState } from '@/features/workday/engine';
import {
  CANDIDATE_IDS, CandidateId, ContactId, CONTACTS, DOC_IDS, DocId, CLOSING_CRITERIA, GLOSSARY, JOB_DESCRIPTION, REPORT_CRITERIA, RESUMES,
} from '@/features/workday/hrStory';
import { JOB_SHEET } from '@/features/workday/adReview';
import { isCrisis } from '@/features/workday/understand';
import Composer, { SupportPanel } from './Composer';
import ChatView from './ChatView';
import Criteria from './Criteria';
import { rowClass } from './rowClass';
import { BackButton, Empty, MailList, Sections, Split, UnreadDot } from './ui';

export type AppId = 'chat' | 'mail' | 'docs' | 'report' | 'review' | 'glossary' | 'notes';

export interface Selection {
  contact: ContactId | null;
  email: string | null;
  /** E-mail novo sendo escrito para um candidato. */
  compose: CandidateId | null;
  doc: DocId | null;
}

export interface AppProps {
  state: WorkdayState;
  desk: Desk;
  selection: Selection;
  select: (next: Partial<Selection>) => void;
  send: (event: WorkdayEvent) => void;
  update: (patch: Partial<Pick<WorkdayState, 'order' | 'draft' | 'notes' | 'adEdits' | 'pulses'>>) => void;
  open: (app: AppId, next?: Partial<Selection>) => void;
}

const chatHint = (contact: ContactId, desk: Desk): string => {
  if (contact === 'davi' && desk.changed && !desk.bias) return 'O Davi quer saber o que você acha. Responda com as suas palavras.';
  if (contact === 'marina' && desk.outcome === 'ok' && !desk.secondOption) return 'Diga o nome da segunda opção e o motivo.';
  if (contact === 'marina' && desk.changed && !desk.outcome) return 'Pode perguntar sobre horário, perfil ou bolsa. A indicação vai pelo aplicativo Indicação.';
  if (contact === 'helena' && desk.ad.available && !desk.ad.done) return 'Se travar na revisão do anúncio, pergunte à Helena.';
  if (contact === 'helena') return 'Pode perguntar sobre a vaga, os currículos, o prazo ou o texto.';
  return 'Resposta automática. Não escreva dados pessoais.';
};

export const ChatApp = ({ state, desk, selection, select, send }: AppProps) => (
  <ChatView
    contacts={CONTACTS} contact={selection.contact} onSelect={(contact) => select({ contact })} messages={desk.messages} seen={state.seen}
    hint={selection.contact ? chatHint(selection.contact, desk) : ''} finished={desk.finished} onSend={(to, text) => send({ type: 'say', to, text })}
  />
);

export const MailApp = ({ state, desk, selection, select, send, open }: AppProps) => {
  const { compose } = selection;
  const email = compose ? undefined : desk.emails.find((e) => e.id === selection.email);
  const back = () => select({ email: null, compose: null });
  const closingCaio = (candidate?: CandidateId) => candidate === 'caio' && desk.outcome === 'ok' && !desk.closing;
  /** Envia e já abre a resposta. */
  const write = (event: WorkdayEvent) => {
    const replies = derive(addEvent(state, event).log).emails.filter((e) => !e.sent);
    send(event);
    select({ compose: null, email: replies[replies.length - 1].id });
  };
  return (
    <Split
      showDetail={!!email || !!compose}
      list={<MailList emails={desk.emails} current={email?.id} seen={state.seen} onOpen={(id) => select({ email: id, compose: null })} />}
      detail={
        compose ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <BackButton onClick={back} label="Voltar aos e-mails" />
            <h3 className="font-semibold">Nova mensagem</h3>
            <p className="mb-4 text-xs text-muted-foreground">Para: {RESUMES[compose].name}</p>
            <Composer
              key={compose} id="mail-new" kind="email" label="Sua mensagem" submitLabel="Enviar e-mail" placeholder={`Olá, ${RESUMES[compose].name.split(' ')[0]}!`}
              hint="Pergunte o que ajuda a decidir: horário, experiência, curso ou motivação." onSend={(text) => write({ type: 'write', to: compose, text })}
            />
          </div>
        ) : email ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            <BackButton onClick={back} label="Voltar aos e-mails" />
            <h3 className="font-semibold">{email.subject}</h3>
            <p className="mb-4 text-xs text-muted-foreground">{email.sent ? 'Para' : 'De'}: {email.person}, {email.time}</p>
            <div className="space-y-3 text-sm">{email.body.map((p) => <p key={p}>{p}</p>)}</div>
            {email.attachments && (
              <div className="mt-6">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Paperclip className="h-3.5 w-3.5" aria-hidden="true" /> {email.attachments.length} anexos</p>
                <div className="flex flex-wrap gap-2">
                  {email.attachments.map((id) => (
                    <Button key={id} variant="outline" size="sm" className="min-h-10" onClick={() => open('docs', { doc: id })}><FileText aria-hidden="true" /> {docName(id)}</Button>
                  ))}
                </div>
              </div>
            )}
            {!email.sent && !desk.finished && (email.candidate ? (
              <div className="mt-6 space-y-3 border-t pt-4">
                {closingCaio(email.candidate) && <Criteria title="Uma boa resposta aqui" items={CLOSING_CRITERIA.map((label) => ({ label }))} />}
                <Composer
                  key={email.id} id="mail-reply" kind="email" label={`Responder a ${email.person}`} submitLabel="Enviar resposta" placeholder="Escreva sua resposta"
                  hint={!closingCaio(email.candidate) ? undefined : desk.askedWhy ? 'Ele quer saber o motivo. Você pode tentar de novo.' : 'O Caio não ficou com a vaga. Conte o que aconteceu do jeito que você gostaria de ouvir.'}
                  onSend={(text) => write({ type: 'write', to: email.candidate!, text })}
                />
                {closingCaio(email.candidate) && desk.ad.done && (
                  <Button variant="ghost" className="min-h-11" onClick={() => write({ type: 'ignore' })}>{desk.askedWhy ? 'Encerrar o dia assim' : 'Encerrar o dia sem responder'}</Button>
                )}
              </div>
            ) : (
              <Button variant="outline" className="mt-6 min-h-11" onClick={() => open('chat', { contact: email.person === CONTACTS.helena.name ? 'helena' : 'marina' })}><Reply aria-hidden="true" /> Responder por mensagem</Button>
            ))}
          </div>
        ) : <Empty>Escolha um e-mail para ler.</Empty>
      }
    />
  );
};

export const docName = (id: DocId) => (id === 'vaga' ? 'Descrição da vaga' : id === 'ficha' ? 'Ficha: Auxiliar' : RESUMES[id].name);

export const DocsApp = ({ desk, selection, select, open }: AppProps) => {
  if (!desk.docsAvailable) return <Empty>Nenhum documento ainda. Eles chegam pelo e-mail da Helena.</Empty>;
  const { doc } = selection;
  const resume = doc && doc !== 'vaga' && doc !== 'ficha' ? RESUMES[doc] : null;
  const docs: DocId[] = desk.ad.available ? ['ficha', ...DOC_IDS] : DOC_IDS;
  return (
    <Split
      showDetail={!!doc}
      list={docs.map((id) => (
        <button key={id} type="button" className={rowClass(id === doc)} onClick={() => select({ doc: id })}>
          <FileText className="h-4 w-4 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" />
          <span className="min-w-0">{docName(id)}</span>
          {!desk.readDocs.includes(id) && <UnreadDot />}
        </button>
      ))}
      detail={
        doc ? (
          <div className="min-h-0 flex-1 overflow-y-auto p-4" key={doc}>
            <BackButton onClick={() => select({ doc: null })} label="Voltar aos documentos" />
            {resume ? (
              <>
                <h3 className="text-lg font-semibold">{resume.name}</h3>
                <p className="text-sm text-muted-foreground">{resume.headline}</p>
                <Sections sections={resume.sections} />
                {!desk.finished && (
                  <div className="mt-6 border-t pt-4">
                    <Button variant="outline" className="h-auto min-h-11 whitespace-normal" onClick={() => open('mail', { compose: doc as CandidateId })}><Send aria-hidden="true" /> Escrever para {resume.name.split(' ')[0]}</Button>
                  </div>
                )}
              </>
            ) : doc === 'ficha' ? (
              <>
                <h3 className="text-lg font-semibold">{JOB_SHEET.title}</h3>
                <p className="text-sm text-muted-foreground">Documento oficial, aprovado pela Helena e pela Marina.</p>
                <Sections sections={JOB_SHEET.sections} />
                <Button variant="outline" className="mt-6 min-h-11" onClick={() => open('review')}>Ir para a revisão do anúncio</Button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold">{JOB_DESCRIPTION.title}</h3>
                {desk.changed && <p className="mt-2 rounded-md bg-amber-100 p-2 text-sm text-amber-950 dark:bg-amber-950 dark:text-amber-100">Documento anterior à mensagem da Marina: o horário mudou.</p>}
                <Sections sections={JOB_DESCRIPTION.sections} />
              </>
            )}
          </div>
        ) : <Empty>Abra a descrição da vaga e os currículos.</Empty>
      }
    />
  );
};

export const ReportApp = ({ state, desk, send, update, open }: AppProps) => {
  const accepted = desk.outcome === 'ok';
  const [tried, setTried] = useState(false);
  const [support, setSupport] = useState(false);
  const blocker = deliveryBlocker(state, desk);

  const move = (index: number, delta: number) => {
    const next = [...state.order];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    update({ order: next });
  };
  const submit = () => {
    if (isCrisis(state.draft)) { update({ draft: '' }); setSupport(true); return; }
    setTried(true);
    if (blocker) return;
    send({ type: 'deliver', order: state.order, text: state.draft.trim() });
    setTried(false);
    open('mail', { email: `marina-${desk.deliveries.length + 1}`, compose: null });
  };

  if (support) return <SupportPanel onClose={() => setSupport(false)} />;

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
      <div>
        <h3 className="font-semibold">Indicação para o estágio</h3>
        <p className="text-sm text-muted-foreground">Para: Marina Couto, gerente de Atendimento</p>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium">1. Coloque em ordem de indicação</p>
        <ol className="space-y-2">
          {state.order.map((id, i) => (
            <li key={id} className="flex items-center gap-2 rounded-md border bg-background p-1.5 pl-3">
              <span className="w-5 text-sm font-semibold tabular-nums">{i + 1}</span>
              <button type="button" className="min-h-11 min-w-0 flex-1 text-left text-sm underline-offset-4 hover:underline disabled:no-underline" disabled={!desk.docsAvailable} onClick={() => open('docs', { doc: id })}>{RESUMES[id].name}</button>
              {!accepted && (
                <>
                  <Button variant="ghost" size="icon" className="h-11 w-11" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Subir ${RESUMES[id].name}`}><ArrowUp /></Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11" disabled={i === CANDIDATE_IDS.length - 1} onClick={() => move(i, 1)} aria-label={`Descer ${RESUMES[id].name}`}><ArrowDown /></Button>
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
      <Criteria
        title={desk.outcome === 'texto' ? 'O que a Marina achou do último texto' : 'O que a Marina espera do texto'}
        items={REPORT_CRITERIA.map((c) => ({ label: c.label, missing: desk.outcome === 'texto' ? desk.gaps.includes(c.id) : undefined }))}
      />
      <div>
        <label htmlFor="workday-text" className="mb-2 block text-sm font-medium">2. Explique sua escolha em poucas linhas</label>
        <Textarea id="workday-text" rows={5} value={state.draft} readOnly={accepted} maxLength={800} placeholder="Marina, indico… porque…" onChange={(e) => update({ draft: e.target.value })} />
      </div>
      {accepted ? (
        <p className="rounded-md bg-emerald-100 p-3 text-sm text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">Indicação enviada e aceita pela Marina.</p>
      ) : (
        <div className="space-y-2">
          <Button className="min-h-11" onClick={submit}><Send aria-hidden="true" /> {desk.deliveries.length ? 'Enviar de novo para a Marina' : 'Enviar para a Marina'}</Button>
          <p role="status" className="min-h-5 text-sm text-destructive dark:text-red-300">{tried && blocker}</p>
        </div>
      )}
    </div>
  );
};

export const GlossaryApp = () => (
  <dl className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm">
    {GLOSSARY.map((g) => (
      <div key={g.term}><dt className="font-semibold">{g.term}</dt><dd className="text-muted-foreground">{g.meaning}</dd></div>
    ))}
  </dl>
);

export const NotesApp = ({ state, update }: AppProps) => (
  <div className="flex min-h-0 flex-1 flex-col p-3">
    <Textarea aria-label="Suas anotações" className="min-h-0 flex-1 resize-none" value={state.notes} placeholder="Anote o que achar importante sobre cada pessoa. Só você vê." onChange={(e) => update({ notes: e.target.value })} />
  </div>
);
