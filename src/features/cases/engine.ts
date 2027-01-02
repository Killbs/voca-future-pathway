import { Pulse, StepGroup, FeedbackItem, Phase } from '@/features/workday/engine';
import { isRude, normalize } from '@/features/workday/understand';
import { readDilemma } from './read';
import type { CaseDef, ClosingResult, Role, Topic } from './types';

/**
 * Motor dos casos escritos como dados. Como no piloto de RH, o estado guarda
 * só o que a pessoa fez, em ordem (`log`); o resto é derivado dele.
 */
export type Edits = Partial<Record<string, string>>;
export type CaseEvent =
  | { type: 'read-email'; id: string }
  | { type: 'read-doc'; id: string }
  | { type: 'say'; to: Role; text: string }
  | { type: 'deliver'; choice: string; text: string }
  | { type: 'review'; edits: Edits }
  /** Resposta à pessoa de fora, na conversa difícil. */
  | { type: 'reply'; text: string }
  | { type: 'ignore' };

export interface CaseState {
  version: 1;
  phase: Phase;
  log: CaseEvent[];
  seen: string[];
  choice: string | null;
  draft: string;
  notes: string;
  edits: Edits;
  pulses: Record<string, Pulse>;
}

export const initialCase = (): CaseState => ({ version: 1, phase: 'work', log: [], seen: [], choice: null, draft: '', notes: '', edits: {}, pulses: {} });

/** Limites para ninguém ficar preso se a leitura por regras errar. */
export const MAX_TEXT_RETURNS = 2;
export const MAX_REVIEWS = 3;
export const MIN_TEXT = 60;
export const SOURCE = 'fonte';

export interface CaseMessage { id: string; contact: Role; mine: boolean; text: string[]; time: string }
export interface CaseEmail { id: string; sent: boolean; person: string; subject: string; body: string[]; time: string; attachments?: string[]; external?: boolean }
export type CaseOutcome = 'ok' | 'opcao' | 'texto';

export interface CaseDesk {
  time: string;
  messages: CaseMessage[];
  emails: CaseEmail[];
  docsAvailable: boolean;
  readDocs: string[];
  twisted: boolean;
  dilemma: 'recusa' | 'aceita' | null;
  dilemmaText: string | null;
  deliveries: Extract<CaseEvent, { type: 'deliver' }>[];
  outcome: CaseOutcome | null;
  /** Critérios que faltaram no último texto. */
  gaps: string[];
  review: { available: boolean; done: boolean; submissions: Edits[]; comments: Edits };
  closing: ClosingResult | null;
  closingText: string | null;
  askedAgain: boolean;
  finished: boolean;
}

const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function reviewLines(def: CaseDef, edits: Edits): Edits {
  const comments: Edits = {};
  def.review.lines.forEach(({ id, text, check }) => {
    const comment = check(normalize(edits[id] ?? text));
    if (comment) comments[id] = comment;
  });
  return comments;
}

export const textGaps = (def: CaseDef, text: string) => {
  const t = normalize(text);
  return def.decision.criteria.filter((c) => !c.test(t)).map((c) => c.id);
};

export function deriveCase(def: CaseDef, log: CaseEvent[]): CaseDesk {
  let now = 9 * 60 + 2;
  const { contacts, dilemma, decision, review, closing } = def;
  const recipient = contacts[decision.to].name;
  const desk: CaseDesk = {
    time: '', messages: [], emails: [], docsAvailable: false, readDocs: [], twisted: false, dilemma: null, dilemmaText: null, deliveries: [], outcome: null, gaps: [],
    review: { available: false, done: false, submissions: [], comments: {} }, closing: null, closingText: null, askedAgain: false, finished: false,
  };
  let textReturns = 0;

  const say = (id: string, contact: Role, text: string[], mine = false) => desk.messages.push({ id, contact, mine, text, time: clock(now) });
  const mail = (email: Omit<CaseEmail, 'time'>) => desk.emails.push({ ...email, time: clock(now) });
  const external = (id: string, body: string[], sent = false) =>
    mail({ id, sent, external: true, person: closing.person, subject: id === 'externo' ? closing.subject : `Re: ${closing.subject}`, body });
  const close = (result: ClosingResult, answer = true) => {
    desk.closing = result;
    desk.finished = true;
    now += 5;
    if (answer) external('externo-fim', [closing.results[result]]);
    say('fim', 'manager', ['Por hoje é isso. Encerre por aqui e vamos conversar sobre como foi a sua manhã.']);
  };
  const answerTopic = (topics: Topic[], t: string, confused: string) =>
    topics.find((x) => x.match.test(t) && (!x.from || (x.from === 'twist' ? desk.twisted : desk.review.available)))?.reply ?? confused;

  say('oi', 'manager', def.welcome);
  now += 1;
  mail({ id: 'pedido', sent: false, person: contacts.manager.name, subject: def.request.subject, body: def.request.body, attachments: def.docs.map((d) => d.id) });

  log.forEach((event, i) => {
    switch (event.type) {
      case 'read-email':
        now += 2;
        if (event.id === 'pedido') desk.docsAvailable = true;
        break;
      case 'read-doc':
        now += event.id === SOURCE ? 3 : 7;
        desk.readDocs.push(event.id);
        if (!desk.twisted && def.docs.every((d) => desk.readDocs.includes(d.id))) {
          desk.twisted = true;
          now = Math.max(now, 10 * 60 + 5);
          say('mudanca', 'stakeholder', def.twist);
          now += 4;
          say('dilema', 'colleague', [dilemma.ask]);
        }
        break;
      case 'say': {
        const { to, text } = event;
        const t = normalize(text);
        say(`eu-${i}`, to, [text], true);
        now += 2;
        const reply = (answer: string) => say(`re-${i}`, to, [answer]);
        if (isRude(text)) { reply('Vamos manter o respeito por aqui, combinado? Se algo incomodou, me diga o que foi.'); break; }
        if (to === 'manager') { reply(answerTopic(def.chat.manager.topics, t, def.chat.manager.confused)); break; }
        if (to === 'stakeholder') {
          reply(desk.twisted ? answerTopic(def.chat.stakeholder.topics, t, def.chat.stakeholder.confused) : def.chat.stakeholder.before);
          break;
        }
        if (!desk.twisted) { reply(def.chat.colleagueBefore); break; }
        if (desk.dilemma) { reply(desk.review.available && !desk.review.done ? review.reminder : dilemma.replies.depois); break; }
        const intent = readDilemma(t, dilemma.principle);
        if (intent === null || intent === 'duvida') { reply(intent ? dilemma.replies.duvida : dilemma.replies.confuso); break; }
        desk.dilemma = intent;
        desk.dilemmaText = text;
        reply(dilemma.replies[intent]);
        if (intent === 'aceita') { now += 2; say('dilema-gestora', 'manager', [dilemma.correction]); }
        break;
      }
      case 'deliver': {
        const n = desk.deliveries.push(event);
        const option = decision.options.find((o) => o.id === event.choice)!;
        now += 8;
        mail({ id: `entrega-${n}`, sent: true, person: recipient, subject: decision.subject, body: [event.text, `${decision.app}: ${option.label}`] });
        now += 6;
        desk.gaps = textGaps(def, event.text);
        const answer = (body: string[]) => mail({ id: `resposta-${n}`, sent: false, person: recipient, subject: `Re: ${decision.subject}`, body });
        if (!option.ok) { desk.outcome = 'opcao'; answer(option.reply); break; }
        if (desk.gaps.length && textReturns < MAX_TEXT_RETURNS) {
          desk.outcome = 'texto';
          textReturns += 1;
          answer([decision.returned, ...decision.criteria.filter((c) => desk.gaps.includes(c.id)).map((c) => c.missing), 'Ajusta o texto e me manda de novo? Ainda dá tempo.']);
          break;
        }
        desk.outcome = 'ok';
        answer([...option.reply, decision.thanks]);
        now += 3;
        desk.review.available = true;
        say('revisao', 'colleague', review.ask);
        break;
      }
      case 'review': {
        const n = desk.review.submissions.push(event.edits);
        desk.review.comments = reviewLines(def, event.edits);
        now += 6;
        const pending = Object.keys(desk.review.comments).length;
        if (pending && n < MAX_REVIEWS) {
          say(`revisao-${n}`, 'manager', [`Li o texto. Falta acertar ${pending} ${review.unit}${pending > 1 ? 's' : ''}. Deixei um comentário em cada uma, lá na Revisão. Ajuste e me mande de novo.`]);
          break;
        }
        desk.review.done = true;
        say('revisao-ok', 'manager', [pending ? review.finished : review.approved]);
        now += 2;
        say('revisao-fim', 'colleague', [review.thanks]);
        now += 1;
        external('externo', closing.body);
        break;
      }
      case 'reply': {
        const t = normalize(event.text);
        external(`eu-${i}`, [event.text], true);
        now += 4;
        const read = closing.read(t);
        if (read === 'errada') { external(`re-${i}`, [closing.wrong]); break; }
        if (desk.askedAgain) {
          desk.closingText = `${desk.closingText}\n\n${event.text}`;
          close(read === 'boa' || closing.enough(t) ? 'boa' : 'vaga');
          break;
        }
        if (read === null) { external(`re-${i}`, [closing.confused]); break; }
        desk.closingText = event.text;
        if (read === 'boa') { close('boa'); break; }
        desk.askedAgain = true;
        external(`re-${i}`, [closing.askAgain]);
        break;
      }
      case 'ignore':
        // Responder de forma vaga e parar ali ainda é ter respondido.
        close(desk.askedAgain ? 'vaga' : 'nada', !desk.askedAgain);
        break;
    }
  });
  desk.time = clock(now);
  return desk;
}

/** Motivo pelo qual a entrega ainda não pode ser enviada, ou null. */
export function deliveryBlocker(def: CaseDef, state: CaseState, desk: CaseDesk): string | null {
  const first = (role: Role) => def.contacts[role].name.split(' ')[0];
  if (desk.outcome === 'ok') return 'Entrega enviada e aceita.';
  if (!desk.twisted) return 'Leia todos os arquivos que vieram no e-mail antes de decidir.';
  if (!state.seen.includes('mudanca')) return `Chegou uma mensagem de ${first('stakeholder')} que muda o pedido. Leia antes de enviar.`;
  if (!desk.dilemma) return `${first('colleague')} está esperando sua resposta no chat.`;
  if (!state.choice) return 'Escolha uma das opções.';
  const last = desk.deliveries[desk.deliveries.length - 1];
  if (last && desk.outcome === 'opcao' && last.choice === state.choice) return 'Essa opção não serviu. Veja a resposta no e-mail e escolha outra.';
  if (last && desk.outcome === 'texto' && last.choice === state.choice && last.text === state.draft.trim()) return 'Falta ajustar o texto. Veja o que ficou de fora e reescreva.';
  if (state.draft.trim().length < MIN_TEXT) return 'Escreva pelo menos uma ou duas frases explicando sua escolha.';
  return null;
}

/** Motivo pelo qual a revisão ainda não pode ser enviada, ou null. */
export function caseReviewBlocker(desk: CaseDesk, edits: Edits): string | null {
  const { review } = desk;
  if (!review.available) return 'Ainda não há texto para revisar.';
  if (review.done) return 'Texto já aprovado.';
  if (!desk.readDocs.includes(SOURCE)) return 'Abra o documento oficial antes: é com ele que você confere o texto.';
  const last = review.submissions[review.submissions.length - 1];
  if (last && Object.keys(review.comments).every((id) => (edits[id] ?? null) === (last[id] ?? null))) return 'Ajuste pelo menos um dos pontos comentados.';
  return null;
}

/** Leituras repetidas não contam de novo; textos vazios e envios fora de hora são ignorados. */
export function addCaseEvent(def: CaseDef, state: CaseState, event: CaseEvent): CaseState {
  const desk = deriveCase(def, state.log);
  const skip =
    desk.finished ||
    (event.type === 'read-email' && state.log.some((e) => e.type === 'read-email' && e.id === event.id)) ||
    (event.type === 'read-doc' && (!desk.docsAvailable || desk.readDocs.includes(event.id) || (event.id === SOURCE && !desk.review.available))) ||
    ((event.type === 'say' || event.type === 'reply') && !event.text.trim()) ||
    ((event.type === 'reply' || event.type === 'ignore') && !desk.review.done) ||
    (event.type === 'deliver' && !!deliveryBlocker(def, state, desk)) ||
    (event.type === 'review' && !!caseReviewBlocker(desk, event.edits));
  return skip ? state : { ...state, log: [...state.log, event] };
}

export function caseSteps(def: CaseDef, state: CaseState, desk: CaseDesk): StepGroup[] {
  const first = (role: Role) => def.contacts[role].name.split(' ')[0];
  const read = def.docs.filter((d) => desk.readDocs.includes(d.id)).length;
  const delivery = [{ label: def.decision.stepLabel, done: desk.deliveries.length > 0 }];
  if (desk.deliveries.length > 1 || (desk.outcome && desk.outcome !== 'ok')) delivery.push({ label: 'Ajustar a entrega que voltou', done: desk.outcome === 'ok' });
  const { review } = desk;
  const revision = [
    { label: `Ler: ${def.review.source.name}`, done: desk.readDocs.includes(SOURCE) },
    { label: `Enviar a revisão para ${first('manager')}`, done: review.submissions.length > 0 },
  ];
  if (review.submissions.length > 1 || (review.submissions.length && !review.done)) revision.push({ label: 'Ajustar os pontos comentados', done: review.done });
  return [
    { title: 'Entender o pedido', minutes: 2, steps: [
      { label: `Ler a mensagem de ${first('manager')}`, done: state.seen.includes('oi') },
      { label: 'Abrir o e-mail com os arquivos', done: desk.docsAvailable },
    ] },
    { title: 'Analisar o caso', minutes: 5, steps: [{ label: `Ler os arquivos (${read} de ${def.docs.length})`, done: read === def.docs.length }] },
    { title: 'Lidar com o imprevisto', minutes: 3, steps: [
      { label: `Ler a mensagem de ${first('stakeholder')}`, done: state.seen.includes('mudanca') },
      { label: `Responder a ${first('colleague')}`, done: !!desk.dilemma },
    ] },
    { title: 'Decidir e explicar', minutes: 4, steps: delivery },
    { title: def.review.step, minutes: 4, steps: revision },
    { title: 'Ter uma conversa difícil', minutes: 2, steps: [{ label: def.closing.stepLabel, done: desk.finished }] },
  ];
}

export function nextCasePulse(def: CaseDef, state: CaseState, desk: CaseDesk) {
  const ready: Record<keyof CaseDef['pulses'], boolean> = {
    comparar: desk.twisted, mudanca: !!desk.dilemma, escrever: desk.outcome === 'ok', revisar: desk.review.done, dificil: !!desk.closing && desk.closing !== 'nada',
  };
  const id = (Object.keys(ready) as (keyof typeof ready)[]).find((k) => ready[k] && !state.pulses[k]);
  return id ? { id, question: def.pulses[id] } : null;
}

export type Found = 'primeira' | 'depois' | 'gestora';
export const reviewResults = (def: CaseDef, desk: CaseDesk): { id: string; found: Found }[] => {
  const atFirst = reviewLines(def, desk.review.submissions[0] ?? {});
  return def.review.errors.map(({ id }) => ({ id, found: !(id in atFirst) ? 'primeira' : id in desk.review.comments ? 'gestora' : 'depois' }));
};

/** Devolutiva por regras: aponta o que aconteceu no dia, sem nota. */
export function caseFeedback(def: CaseDef, desk: CaseDesk): FeedbackItem[] {
  const first = desk.deliveries[0];
  const option = def.decision.options.find((o) => o.id === first?.choice);
  const gaps = first ? textGaps(def, first.text) : [];
  const results = reviewResults(def, desk);
  const spotted = results.filter((r) => r.found === 'primeira').length;
  return [
    { good: !!option?.ok, title: 'Leitura do caso', text: option?.lesson ?? '' },
    gaps.length
      ? { good: false, title: 'Argumento', text: `Na primeira versão do texto, faltou: ${def.decision.criteria.filter((c) => gaps.includes(c.id)).map((c) => c.label[0].toLowerCase() + c.label.slice(1)).join('; ')}.` }
      : { good: true, title: 'Argumento', text: 'Seu texto trouxe tudo o que era esperado já no primeiro envio.' },
    { good: desk.dilemma === 'recusa', title: 'Ética sob pressão', text: desk.dilemma === 'recusa' ? def.dilemma.lesson.good : def.dilemma.lesson.bad },
    { good: spotted === results.length, title: 'Revisão do texto de IA', text: spotted === results.length
      ? `Você achou os ${results.length} erros da IA no primeiro envio, comparando com o documento oficial.`
      : `No primeiro envio, você achou ${spotted} dos ${results.length} erros da IA. Texto de IA costuma soar certo mesmo quando inventa, por isso vale conferir ponto por ponto.` },
    { good: desk.closing === 'boa', title: 'Conversa difícil', text: def.closing.lessons[desk.closing ?? 'nada'] },
  ];
}
