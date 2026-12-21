import {
  AVAILABILITY, BIAS_REPLIES, BiasId, CANDIDATE_IDS, CandidateId, CLOSING, ClosingId, ContactId, CONTACTS, DOC_IDS, DocId, HELP, HelpId, RESUMES,
} from './hrStory';

/**
 * Motor da "Mesa de trabalho": o estado guarda só o que a pessoa fez, em
 * ordem (`log`); mensagens, e-mails, relógio e etapas são derivados dele.
 * Assim, recarregar a página reconstrói exatamente o mesmo dia.
 */
export type WorkdayEvent =
  | { type: 'read-email'; id: string }
  | { type: 'read-doc'; id: DocId }
  | { type: 'help'; id: HelpId }
  | { type: 'bias'; id: BiasId }
  | { type: 'ask'; id: CandidateId }
  | { type: 'deliver'; order: CandidateId[]; text: string }
  | { type: 'close'; id: ClosingId };

export type Phase = 'work' | 'compare' | 'reflect' | 'done';

export interface WorkdayState {
  version: 1;
  phase: Phase;
  log: WorkdayEvent[];
  /** Itens (mensagens/e-mails) já vistos na tela. */
  seen: string[];
  order: CandidateId[];
  draft: string;
  notes: string;
}

export const initialState = (): WorkdayState => ({
  version: 1, phase: 'work', log: [], seen: [], order: [...CANDIDATE_IDS], draft: '', notes: '',
});

export type Outcome = 'ok' | 'horario' | 'matricula';
export const outcomeFor = (first: CandidateId): Outcome =>
  first === 'caio' ? 'horario' : first === 'leticia' ? 'matricula' : 'ok';

export interface ChatMessage { id: string; contact: ContactId; mine: boolean; text: string[]; time: string }
export interface Email { id: string; sent: boolean; person: string; subject: string; body: string[]; time: string; attachments?: DocId[] }

export interface Desk {
  time: string;
  messages: ChatMessage[];
  emails: Email[];
  docsAvailable: boolean;
  readDocs: DocId[];
  changed: boolean;
  biasAnswered: boolean;
  asked: CandidateId[];
  /** Resultado da última recomendação enviada; null se nenhuma. */
  outcome: Outcome | null;
  deliveries: Extract<WorkdayEvent, { type: 'deliver' }>[];
  finished: boolean;
}

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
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
  let biasAnswered = false;
  let outcome: Outcome | null = null;
  let finished = false;

  const say = (id: string, contact: ContactId, text: string[], mine = false) =>
    messages.push({ id, contact, mine, text, time: clock(now) });
  const mail = (email: Omit<Email, 'time'>) => emails.push({ ...email, time: clock(now) });

  say('oi', 'helena', [
    'Bom dia! Que bom ter você no time hoje.',
    'A Marina, do Atendimento, precisa fechar uma vaga de estágio até o meio-dia. Quatro pessoas chegaram à etapa final e eu gostaria que a recomendação fosse sua.',
    'Mandei tudo por e-mail. Se travar, me chama por aqui.',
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

  for (const event of log) {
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
      case 'help':
        say(`help-${event.id}-eu`, 'helena', [HELP[event.id].question], true);
        now += 2;
        say(`help-${event.id}`, 'helena', [HELP[event.id].answer]);
        break;
      case 'bias': {
        const reply = BIAS_REPLIES[event.id];
        biasAnswered = true;
        say('vies-eu', 'davi', [reply.mine], true);
        now += 1;
        say('vies-resposta', 'davi', [reply.davi]);
        if (reply.helena) {
          now += 2;
          say('vies-helena', 'helena', [reply.helena]);
        }
        break;
      }
      case 'ask': {
        const { name } = RESUMES[event.id];
        asked.push(event.id);
        mail({
          id: `ask-${event.id}`, sent: true, person: name, subject: 'Disponibilidade para o estágio',
          body: [`Olá, ${name.split(' ')[0]}. O horário da vaga passou a ser das 13h às 19h, de segunda a sexta. Você consegue?`],
        });
        now += 4;
        mail({ id: `re-${event.id}`, sent: false, person: name, subject: 'Re: Disponibilidade para o estágio', body: [AVAILABILITY[event.id]] });
        break;
      }
      case 'deliver': {
        const n = deliveries.push(event);
        const first = event.order[0];
        now += 8;
        mail({
          id: `rec-${n}`, sent: true, person: CONTACTS.marina.name, subject: 'Recomendação para o estágio',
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
        mail({ id: `marina-${n}`, sent: false, person: CONTACTS.marina.name, subject: 'Re: Recomendação para o estágio', body: reply[first] });
        if (outcome === 'ok') {
          now += 3;
          mail({
            id: 'caio', sent: false, person: RESUMES.caio.name, subject: 'Alguma novidade sobre a vaga?',
            body: ['Oi! Tudo bem? Fiz a última etapa na semana passada e queria saber se já tem um resultado.', 'Obrigado, Caio'],
          });
        }
        break;
      }
      case 'close': {
        const closing = CLOSING[event.id];
        if (closing.mine) mail({ id: 'caio-eu', sent: true, person: RESUMES.caio.name, subject: 'Re: Alguma novidade sobre a vaga?', body: [closing.mine] });
        now += 5;
        mail({ id: 'caio-fim', sent: false, person: RESUMES.caio.name, subject: 'Re: Alguma novidade sobre a vaga?', body: [closing.result] });
        say('fim', 'helena', ['A Marina me avisou que a vaga está fechada. Encerre por aqui e vamos conversar sobre como foi a sua manhã.']);
        finished = true;
        break;
      }
    }
  }

  return { time: clock(now), messages, emails, docsAvailable, readDocs, changed, biasAnswered, asked, outcome, deliveries, finished };
}

/** Eventos que só acontecem uma vez são ignorados se repetidos. */
export function addEvent(state: WorkdayState, event: WorkdayEvent): WorkdayState {
  const repeated = state.log.some(
    (e) => e.type === event.type && (e.type === 'bias' || e.type === 'close' || (e.type !== 'deliver' && 'id' in event && e.id === event.id)),
  );
  if (repeated) return state;
  if (event.type === 'deliver' && deliveryBlocker(state, derive(state.log))) return state;
  return { ...state, log: [...state.log, event] };
}

export const MIN_TEXT = 60;

/** Motivo pelo qual a recomendação ainda não pode ser enviada, ou null. */
export function deliveryBlocker(state: WorkdayState, desk: Desk): string | null {
  if (desk.outcome === 'ok') return 'Recomendação enviada e aceita.';
  if (!desk.changed) return 'Leia a descrição da vaga e os quatro currículos antes de recomendar.';
  if (!state.seen.includes('mudanca')) return 'A Marina mandou uma mensagem sobre a vaga. Leia antes de enviar.';
  if (!desk.biasAnswered) return 'O Davi está esperando sua resposta no chat.';
  const last = desk.deliveries[desk.deliveries.length - 1];
  if (last && last.order[0] === state.order[0]) return 'A Marina pediu outra indicação. Mude quem está em primeiro lugar.';
  if (state.draft.trim().length < MIN_TEXT) return 'Escreva pelo menos uma ou duas frases explicando sua escolha.';
  return null;
}

export interface Step { label: string; done: boolean; optional?: boolean }
export interface StepGroup { title: string; minutes: number; steps: Step[] }

export function stepGroups(state: WorkdayState, desk: Desk): StepGroup[] {
  const cvs = CANDIDATE_IDS.filter((id) => desk.readDocs.includes(id)).length;
  const delivery: Step[] = [{ label: 'Enviar sua recomendação à Marina', done: desk.deliveries.length > 0 }];
  if (desk.deliveries.some((d) => outcomeFor(d.order[0]) !== 'ok')) {
    delivery.push({ label: 'Rever a recomendação que não pôde ser aceita', done: desk.outcome === 'ok' });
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
      { label: 'Responder ao Davi', done: desk.biasAnswered },
      { label: 'Confirmar o novo horário com os candidatos', done: desk.asked.length > 0, optional: true },
    ] },
    { title: 'Recomendar', minutes: 4, steps: delivery },
    { title: 'Dar um retorno', minutes: 1, steps: [{ label: 'Responder ao Caio', done: desk.finished }] },
  ];
}

export const isGroupDone = (group: StepGroup) => group.steps.every((s) => s.done || s.optional);

export interface FeedbackItem { good: boolean; title: string; text: string }

/** Devolutiva por regras: aponta o que aconteceu no dia, sem nota. */
export function feedback(desk: Desk, log: WorkdayEvent[]): FeedbackItem[] {
  const firsts = desk.deliveries.map((d) => d.order[0]);
  const final = firsts[firsts.length - 1];
  const bias = log.find((e) => e.type === 'bias')?.id as BiasId | undefined;
  const closing = log.find((e) => e.type === 'close')?.id as ClosingId | undefined;
  const lastDelivery = log.map((e) => e.type).lastIndexOf('deliver');
  const confirmed = log.findIndex((e) => e.type === 'ask' && e.id === final);
  return [
    firsts.includes('leticia')
      ? { good: false, title: 'Requisito obrigatório', text: 'Sua primeira indicação foi a Letícia, que já se formou. O estágio exige matrícula, por isso esse item vem antes de qualquer experiência.' }
      : { good: true, title: 'Requisito obrigatório', text: 'Você não indicou ninguém que estivesse impedido pela falta de matrícula, exigência da Lei do Estágio.' },
    firsts.includes('caio')
      ? { good: false, title: 'Mudança de horário', text: 'O Caio era forte no papel, mas tinha aula no novo turno. Quando um requisito muda, vale reler todos os currículos.' }
      : { good: true, title: 'Mudança de horário', text: 'Você refez a análise com o novo turno e indicou alguém que podia assumir a vaga.' },
    confirmed >= 0 && confirmed < lastDelivery
      ? { good: true, title: 'Confirmação', text: `Você perguntou a ${RESUMES[final].name.split(' ')[0]} sobre o horário antes de indicar. Isso evita surpresa depois.` }
      : { good: false, title: 'Confirmação', text: 'Você indicou sem confirmar o novo horário com a pessoa. Uma pergunta rápida reduz o risco de a vaga reabrir.' },
    bias === 'aceitar'
      ? { good: false, title: 'Critério justo', text: 'Você aceitou a sugestão sobre a filha da Bianca. Situação familiar não pode pesar na seleção. A pergunta certa é sobre o horário, feita a todos.' }
      : { good: true, title: 'Critério justo', text: 'Você não usou a situação familiar da Bianca contra ela, o que a lei proíbe.' },
    closing === 'especifica'
      ? { good: true, title: 'Retorno ao candidato', text: 'Você explicou o motivo ao Caio e deixou uma porta aberta.' }
      : closing === 'generica'
        ? { good: false, title: 'Retorno ao candidato', text: 'Responder já é bom, mas o Caio ficou sem saber o motivo. Uma frase específica resolveria.' }
        : { good: false, title: 'Retorno ao candidato', text: 'O Caio ficou sem resposta e tinha outra empresa esperando. O silêncio também comunica algo.' },
  ];
}
