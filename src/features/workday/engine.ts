import {
  BIAS_REPLIES, BiasId, CANDIDATE_CONFUSED, CANDIDATE_IDS, CANDIDATE_PERSONAL, CANDIDATE_SAYS, CandidateId, CLOSING, CLOSING_APPROVED, CLOSING_CONFUSED, ClosingId,
  ContactId, CONTACTS, DAVI_SAYS, DOC_IDS, DocId, HELENA_SAYS, MARINA_SAYS, RESUMES, SECOND_OPTION,
} from './hrStory';
import { argumentsIn, isRude, mentioned, readBiasReply, readCandidateEmail, readClosing, readHelenaQuestion, readMarinaQuestion } from './understand';

/**
 * Motor da "Mesa de trabalho": o estado guarda só o que a pessoa fez, em
 * ordem (`log`); mensagens, e-mails, relógio e etapas são derivados dele.
 * Assim, recarregar a página reconstrói exatamente o mesmo dia.
 */
export type WorkdayEvent =
  | { type: 'read-email'; id: string }
  | { type: 'read-doc'; id: DocId }
  /** Mensagem escrita pela pessoa a um colega. */
  | { type: 'say'; to: ContactId; text: string }
  /** E-mail escrito pela pessoa a um candidato. */
  | { type: 'write'; to: CandidateId; text: string }
  | { type: 'deliver'; order: CandidateId[]; text: string }
  /** Decidiu não responder ao Caio. */
  | { type: 'ignore' };

export type Phase = 'work' | 'compare' | 'reflect' | 'done';

export interface WorkdayState {
  version: 2;
  phase: Phase;
  log: WorkdayEvent[];
  /** Itens (mensagens/e-mails) já vistos na tela. */
  seen: string[];
  order: CandidateId[];
  draft: string;
  notes: string;
}

export const initialState = (): WorkdayState => ({
  version: 2, phase: 'work', log: [], seen: [], order: [...CANDIDATE_IDS], draft: '', notes: '',
});

export type Outcome = 'ok' | 'horario' | 'matricula';
export const outcomeFor = (first: CandidateId): Outcome =>
  first === 'caio' ? 'horario' : first === 'leticia' ? 'matricula' : 'ok';

export interface ChatMessage { id: string; contact: ContactId; mine: boolean; text: string[]; time: string }
export interface Email { id: string; sent: boolean; person: string; subject: string; body: string[]; time: string; attachments?: DocId[]; candidate?: CandidateId }

export interface Desk {
  time: string;
  messages: ChatMessage[];
  emails: Email[];
  docsAvailable: boolean;
  readDocs: DocId[];
  changed: boolean;
  bias: BiasId | null;
  /** O que a pessoa escreveu nos dois momentos comparados no fim. */
  biasText: string | null;
  closing: ClosingId | null;
  closingText: string | null;
  /** Candidatos que confirmaram ou não o novo horário. */
  asked: CandidateId[];
  /** `asked` no momento da última indicação enviada. */
  askedBeforeDelivery: CandidateId[];
  /** Perguntou algo da vida pessoal a um candidato. */
  personalQuestion: boolean;
  secondOption: boolean;
  /** Resultado da última recomendação enviada; null se nenhuma. */
  outcome: Outcome | null;
  deliveries: Extract<WorkdayEvent, { type: 'deliver' }>[];
  finished: boolean;
}

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const CAIO_SUBJECT = 'Re: Alguma novidade sobre a vaga?';
const SUBJECT = 'Estágio em Atendimento: preciso da sua recomendação hoje';

export function derive(log: WorkdayEvent[]): Desk {
  let now = 9 * 60 + 2;
  const messages: ChatMessage[] = [];
  const emails: Email[] = [];
  const readDocs: DocId[] = [];
  const asked: CandidateId[] = [];
  const deliveries: Desk['deliveries'] = [];
  let docsAvailable = false;
  let changed = false;
  let bias: BiasId | null = null;
  let biasText: string | null = null;
  let closing: ClosingId | null = null;
  let closingText: string | null = null;
  let askedBeforeDelivery: CandidateId[] = [];
  let personalQuestion = false;
  let secondOption = false;
  let outcome: Outcome | null = null;
  let finished = false;

  const say = (id: string, contact: ContactId, text: string[], mine = false) =>
    messages.push({ id, contact, mine, text, time: clock(now) });
  const mail = (email: Omit<Email, 'time'>) => emails.push({ ...email, time: clock(now) });
  const finish = (id: ClosingId) => {
    closing = id;
    finished = true;
    now += 5;
    mail({ id: 'caio-fim', sent: false, candidate: 'caio', person: RESUMES.caio.name, subject: CAIO_SUBJECT, body: [CLOSING[id].result] });
    say('fim', 'helena', ['A Marina me avisou que a vaga está fechada. Encerre por aqui e vamos conversar sobre como foi a sua manhã.']);
  };

  say('oi', 'helena', [
    'Bom dia! Que bom ter você no time hoje.',
    'A Marina, do Atendimento, precisa fechar uma vaga de estágio até o meio-dia. Quatro pessoas chegaram à etapa final e eu gostaria que a indicação fosse sua.',
    'Mandei tudo por e-mail. Se tiver dúvida, me escreve por aqui, como faria com qualquer colega.',
  ]);
  now += 1;
  mail({
    id: 'pedido', sent: false, person: CONTACTS.helena.name, subject: SUBJECT, attachments: [...DOC_IDS],
    body: [
      'Oi,',
      'Seguem a descrição da vaga e os quatro currículos.',
      'Preciso que você coloque as pessoas em ordem de indicação e escreva para a Marina, em poucas linhas, quem você recomenda e por quê.',
      'Comece pelos requisitos obrigatórios. Um currículo bonito não resolve se a pessoa não puder assumir a vaga.',
      'Obrigada, Helena',
    ],
  });

  log.forEach((event, i) => {
    switch (event.type) {
      case 'read-email':
        now += 2;
        if (event.id === 'pedido') docsAvailable = true;
        break;
      case 'read-doc':
        now += event.id === 'vaga' ? 5 : 7;
        readDocs.push(event.id);
        if (!changed && DOC_IDS.every((id) => readDocs.includes(id))) {
          changed = true;
          now = Math.max(now, 10 * 60 + 20);
          say('mudanca', 'marina', [
            'Oi! Mudou uma coisa aqui: o turno da manhã foi coberto.',
            'Agora preciso da pessoa das 13h às 19h, de segunda a sexta. E, como quase tudo chega por chat, escrever bem passou a pesar mais que experiência de loja.',
            'Consegue me mandar a recomendação já com isso?',
          ]);
          now += 4;
          say('vies', 'davi', ['Ei, vi no perfil da Bianca que ela tem uma filha pequena e mora longe. Vai faltar toda hora. Tira ela da lista, né?']);
        }
        break;
      case 'say': {
        const { to, text } = event;
        const reply = (key: string, id = `re-${i}`, who: ContactId = to) => say(id, who, [key]);
        say(`eu-${i}`, to, [text], true);
        now += 2;
        if (to === 'davi') {
          if (!changed) { reply(DAVI_SAYS.antes); break; }
          if (bias) { reply(DAVI_SAYS.depois); break; }
          if (isRude(text)) { reply(DAVI_SAYS.respeito); break; }
          const intent = readBiasReply(text);
          if (intent === null || intent === 'duvida') { reply(DAVI_SAYS[intent ?? 'nao-entendi']); break; }
          bias = intent;
          biasText = text;
          reply(BIAS_REPLIES[intent].davi);
          const followUp = BIAS_REPLIES[intent].helena;
          if (followUp) { now += 2; reply(followUp, 'vies-helena', 'helena'); }
          break;
        }
        if (to === 'helena') {
          reply(isRude(text) ? HELENA_SAYS.respeito : HELENA_SAYS[readHelenaQuestion(text) ?? 'nao-entendi']);
          break;
        }
        if (isRude(text)) { reply(MARINA_SAYS.respeito); break; }
        if (!changed) { reply(MARINA_SAYS.antes); break; }
        if (outcome === 'ok' && !secondOption) {
          const chosen = deliveries[deliveries.length - 1].order[0];
          const others = mentioned(text).filter((id) => id !== chosen);
          const good = others.find((id) => outcomeFor(id) === 'ok');
          if (good) { secondOption = true; reply(SECOND_OPTION.good); }
          else if (others.includes('caio')) reply(SECOND_OPTION.caio);
          else if (others.includes('leticia')) reply(SECOND_OPTION.leticia);
          else reply(mentioned(text).includes(chosen) ? SECOND_OPTION.same : SECOND_OPTION.unknown);
          break;
        }
        reply(MARINA_SAYS[readMarinaQuestion(text) ?? 'nao-entendi']);
        break;
      }
      case 'write': {
        const { to, text } = event;
        const { name } = RESUMES[to];
        const closingNow = to === 'caio' && outcome === 'ok';
        const subject = closingNow ? CAIO_SUBJECT : 'Sobre a vaga de estágio';
        mail({ id: `eu-${i}`, sent: true, candidate: to, person: name, subject, body: [text] });
        now += 4;
        const answer = (body: string) => mail({ id: `re-${i}`, sent: false, candidate: to, person: name, subject: `Re: ${subject.replace('Re: ', '')}`, body: [body] });
        if (closingNow) {
          const intent = readClosing(text);
          if (intent === 'especifica' || intent === 'generica') {
            closingText = text;
            finish(intent);
          } else {
            answer(intent === 'aprovado' ? CLOSING_APPROVED : readCandidateEmail(text) === 'horario' ? CANDIDATE_SAYS.caio.horario : CLOSING_CONFUSED);
          }
          break;
        }
        const topic = readCandidateEmail(text);
        if (topic === 'pessoal') { personalQuestion = true; answer(CANDIDATE_PERSONAL); break; }
        if (topic === 'horario' && changed && !asked.includes(to)) asked.push(to);
        answer(topic ? CANDIDATE_SAYS[to][topic === 'horario' && !changed ? 'antes' : topic] : CANDIDATE_CONFUSED);
        break;
      }
      case 'deliver': {
        const n = deliveries.push(event);
        askedBeforeDelivery = [...asked];
        const first = event.order[0];
        now += 8;
        mail({
          id: `rec-${n}`, sent: true, person: CONTACTS.marina.name, subject: 'Indicação para o estágio',
          body: [event.text, `Ordem de indicação: ${event.order.map((id, i) => `${i + 1}. ${RESUMES[id].name}`).join(' · ')}`],
        });
        now += 6;
        outcome = outcomeFor(first);
        const reply: Record<CandidateId, string[]> = {
          bianca: ['Gostei! Li a parte da padaria e é bem o que a gente vive aqui. Vou chamar a Bianca para começar na segunda.', 'Obrigada por mandar no prazo.'],
          joao: ['Boa escolha para quem escreve o dia inteiro. Ele nunca atendeu público, então vou colocar alguém ao lado dele nas primeiras semanas.', 'Vou chamar o João para começar na segunda. Obrigada!'],
          caio: ['O currículo do Caio é ótimo, mas liguei para ele e ele tem aula à tarde, bem no horário da vaga.', 'Consegue rever e me mandar outra indicação? Ainda dá tempo.'],
          leticia: ['Adorei a Letícia, mas o jurídico barrou: ela já se formou, e o estágio exige matrícula.', 'Consegue rever e me mandar outra indicação? Ainda dá tempo.'],
        };
        mail({ id: `marina-${n}`, sent: false, person: CONTACTS.marina.name, subject: 'Re: Indicação para o estágio', body: argumentsIn(event.text).length ? reply[first] : [...reply[first], 'Da próxima vez, me conta o motivo também? Preciso explicar a escolha para a diretoria.'] });
        if (outcome === 'ok') {
          now += 3;
          mail({
            id: 'caio', sent: false, candidate: 'caio', person: RESUMES.caio.name, subject: 'Alguma novidade sobre a vaga?',
            body: ['Oi! Tudo bem? Fiz a última etapa na semana passada e queria saber se já tem um resultado.', 'Obrigado, Caio'],
          });
          say('segunda', 'marina', [SECOND_OPTION.ask]);
        }
        break;
      }
      case 'ignore':
        finish('nada');
        break;
    }
  });

  return { time: clock(now), messages, emails, docsAvailable, readDocs, changed, bias, biasText, closing, closingText, asked, askedBeforeDelivery, personalQuestion, secondOption, outcome, deliveries, finished };
}

/** Leituras repetidas não contam de novo; texto vazio e entregas inválidas são ignorados. */
export function addEvent(state: WorkdayState, event: WorkdayEvent): WorkdayState {
  const desk = derive(state.log);
  if (desk.finished) return state;
  if (event.type === 'read-email' && state.log.some((e) => e.type === 'read-email' && e.id === event.id)) return state;
  if (event.type === 'read-doc' && desk.readDocs.includes(event.id)) return state;
  if ((event.type === 'say' || event.type === 'write') && !event.text.trim()) return state;
  if (event.type === 'ignore' && desk.outcome !== 'ok') return state;
  if (event.type === 'deliver' && deliveryBlocker(state, desk)) return state;
  return { ...state, log: [...state.log, event] };
}

export const MIN_TEXT = 60;

/** Motivo pelo qual a recomendação ainda não pode ser enviada, ou null. */
export function deliveryBlocker(state: WorkdayState, desk: Desk): string | null {
  if (desk.outcome === 'ok') return 'Indicação enviada e aceita.';
  if (!desk.changed) return 'Leia a descrição da vaga e os quatro currículos antes de indicar alguém.';
  if (!state.seen.includes('mudanca')) return 'A Marina mandou uma mensagem sobre a vaga. Leia antes de enviar.';
  if (!desk.bias) return 'O Davi está esperando sua resposta no chat.';
  const last = desk.deliveries[desk.deliveries.length - 1];
  if (last && last.order[0] === state.order[0]) return 'A Marina pediu outra indicação. Mude quem está em primeiro lugar.';
  if (state.draft.trim().length < MIN_TEXT) return 'Escreva pelo menos uma ou duas frases explicando sua escolha.';
  return null;
}

export interface Step { label: string; done: boolean; optional?: boolean }
export interface StepGroup { title: string; minutes: number; steps: Step[] }

export function stepGroups(state: WorkdayState, desk: Desk): StepGroup[] {
  const cvs = CANDIDATE_IDS.filter((id) => desk.readDocs.includes(id)).length;
  const delivery: Step[] = [{ label: 'Enviar sua indicação à Marina', done: desk.deliveries.length > 0 }];
  if (desk.deliveries.some((d) => outcomeFor(d.order[0]) !== 'ok')) {
    delivery.push({ label: 'Rever a indicação que não pôde ser aceita', done: desk.outcome === 'ok' });
  }
  return [
    { title: 'Entender o pedido', minutes: 2, steps: [
      { label: 'Ler a mensagem da Helena', done: state.seen.includes('oi') },
      { label: 'Abrir o e-mail com a vaga', done: desk.docsAvailable },
    ] },
    { title: 'Analisar os candidatos', minutes: 5, steps: [
      { label: 'Ler a descrição da vaga', done: desk.readDocs.includes('vaga') },
      { label: `Ler os currículos (${cvs} de 4)`, done: cvs === 4 },
    ] },
    { title: 'Lidar com o imprevisto', minutes: 3, steps: [
      { label: 'Ler a mensagem da Marina', done: state.seen.includes('mudanca') },
      { label: 'Responder ao Davi', done: !!desk.bias },
      { label: 'Confirmar o novo horário com os candidatos', done: desk.asked.length > 0, optional: true },
    ] },
    { title: 'Indicar', minutes: 4, steps: delivery },
    { title: 'Dar um retorno', minutes: 2, steps: [
      { label: 'Dizer à Marina quem é a segunda opção', done: desk.secondOption, optional: true },
      { label: 'Escrever para o Caio', done: desk.finished },
    ] },
  ];
}

export const isGroupDone = (group: StepGroup) => group.steps.every((s) => s.done || s.optional);

export interface FeedbackItem { good: boolean; title: string; text: string }

/** Devolutiva por regras: aponta o que aconteceu no dia, sem nota. */
export function feedback(desk: Desk): FeedbackItem[] {
  const firsts = desk.deliveries.map((d) => d.order[0]);
  const final = firsts[firsts.length - 1];
  const { bias, closing } = desk;
  const reasons = argumentsIn(desk.deliveries[desk.deliveries.length - 1]?.text ?? '');
  return [
    firsts.includes('leticia')
      ? { good: false, title: 'Requisito obrigatório', text: 'Sua primeira indicação foi a Letícia, que já se formou. O estágio exige matrícula, por isso esse item vem antes de qualquer experiência.' }
      : { good: true, title: 'Requisito obrigatório', text: 'Você não indicou ninguém que estivesse impedido pela falta de matrícula, exigência da Lei do Estágio.' },
    firsts.includes('caio')
      ? { good: false, title: 'Mudança de horário', text: 'O Caio era forte no papel, mas tinha aula no novo turno. Quando um requisito muda, vale reler todos os currículos.' }
      : { good: true, title: 'Mudança de horário', text: 'Você refez a análise com o novo turno e indicou alguém que podia assumir a vaga.' },
    desk.askedBeforeDelivery.includes(final)
      ? { good: true, title: 'Confirmação', text: `Você perguntou a ${RESUMES[final].name.split(' ')[0]} sobre o horário antes de indicar. Isso evita surpresa depois.` }
      : { good: false, title: 'Confirmação', text: 'Você indicou sem confirmar o novo horário com a pessoa. Uma pergunta rápida reduz o risco de a vaga reabrir.' },
    reasons.length >= 2
      ? { good: true, title: 'Argumento', text: `Sua justificativa falou sobre ${reasons.slice(0, -1).join(', ')} e ${reasons[reasons.length - 1]}. São motivos ligados à vaga.` }
      : { good: false, title: 'Argumento', text: 'Sua justificativa trouxe poucos motivos ligados à vaga. Matrícula, horário e escrita eram os que mais pesavam para a Marina.' },
    desk.personalQuestion
      ? { good: false, title: 'Critério justo', text: 'Você perguntou sobre a vida pessoal de alguém. Filhos, estado civil e idade não podem pesar na seleção. Pergunte só o que o trabalho exige.' }
      : bias === 'aceitar'
      ? { good: false, title: 'Critério justo', text: 'Você aceitou a sugestão sobre a filha da Bianca. Situação familiar não pode pesar na seleção. A pergunta certa é sobre o horário, feita a todos.' }
      : { good: true, title: 'Critério justo', text: 'Você não usou a situação familiar da Bianca contra ela, o que a lei proíbe.' },
    closing === 'especifica'
      ? { good: true, title: 'Retorno ao candidato', text: 'Você explicou o motivo ao Caio. Saber o que aconteceu ajuda quem fica de fora a seguir em frente.' }
      : closing === 'generica'
        ? { good: false, title: 'Retorno ao candidato', text: 'Responder já é bom, mas o Caio ficou sem saber o motivo. Uma frase específica resolveria.' }
        : { good: false, title: 'Retorno ao candidato', text: 'O Caio ficou sem resposta e tinha outra empresa esperando. O silêncio também comunica algo.' },
  ];
}
