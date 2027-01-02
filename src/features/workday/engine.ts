import {
  BIAS_REPLIES, BiasId, CANDIDATE_CONFUSED, CANDIDATE_IDS, CANDIDATE_PERSONAL, CANDIDATE_SAYS, CandidateId, CLOSING, CLOSING_APPROVED, CLOSING_ASK_WHY, CLOSING_CONFUSED, ClosingId,
  ContactId, CONTACTS, CriterionId, DAVI_SAYS, DOC_IDS, DocId, HELENA_SAYS, MARINA_SAYS, PULSES, REPORT_CRITERIA, RESUMES, SECOND_OPTION,
} from './hrStory';
import { AD_ERRORS, AD_SAYS, AdEdits, AdLineId, MAX_AD_REVIEWS, reviewAd } from './adReview';
import { argumentsIn, givesReason, isRude, mentioned, readBiasReply, readCandidateEmail, readClosing, readHelenaQuestion, readMarinaQuestion, reportGaps } from './understand';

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
  /** Mandou o anúncio revisado para a Helena. */
  | { type: 'review'; edits: AdEdits }
  /** Decidiu não responder ao Caio. */
  | { type: 'ignore' };

export type Pulse = 'gostei' | 'nao-gostei' | 'neutro';
export type Phase = 'work' | 'compare' | 'reflect' | 'done';

export interface WorkdayState {
  version: 3;
  phase: Phase;
  log: WorkdayEvent[];
  /** Itens (mensagens/e-mails) já vistos na tela. */
  seen: string[];
  order: CandidateId[];
  draft: string;
  notes: string;
  /** Frases do anúncio alteradas, ainda não enviadas. */
  adEdits: AdEdits;
  /** Respostas ao "você gostou disto?", por atividade. */
  pulses: Record<string, Pulse>;
}

export const initialState = (): WorkdayState => ({
  version: 3, phase: 'work', log: [], seen: [], order: [...CANDIDATE_IDS], draft: '', notes: '', adEdits: {}, pulses: {},
});

/** `texto`: a pessoa indicada serve, mas a justificativa voltou para ajuste. */
export type Outcome = 'ok' | 'horario' | 'matricula' | 'texto';
/** Depois disso a Marina aceita o texto como está: a leitura é por regras e pode errar. */
export const MAX_TEXT_RETURNS = 2;
export const outcomeFor = (first: CandidateId): Exclude<Outcome, 'texto'> =>
  first === 'caio' ? 'horario' : first === 'leticia' ? 'matricula' : 'ok';

export interface ChatMessage { id: string; contact: ContactId; mine: boolean; text: string[]; time: string }
export interface Email { id: string; sent: boolean; person: string; subject: string; body: string[]; time: string; attachments?: DocId[]; candidate?: CandidateId }

export interface AdDesk {
  available: boolean;
  done: boolean;
  submissions: AdEdits[];
  /** Comentários da Helena no último envio, por frase. */
  comments: AdEdits;
}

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
  /** Critérios que faltaram no último texto enviado. */
  gaps: CriterionId[];
  ad: AdDesk;
  /** O Caio já pediu o motivo depois de uma resposta vaga. */
  askedWhy: boolean;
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
  let textReturns = 0;
  let gaps: CriterionId[] = [];
  let askedWhy = false;
  const ad: AdDesk = { available: false, done: false, submissions: [], comments: {} };

  const say = (id: string, contact: ContactId, text: string[], mine = false) =>
    messages.push({ id, contact, mine, text, time: clock(now) });
  const mail = (email: Omit<Email, 'time'>) => emails.push({ ...email, time: clock(now) });
  /** O dia acaba quando o anúncio foi aprovado e o Caio teve (ou não) um retorno. */
  const endDay = () => {
    if (!ad.done || !closing) return;
    finished = true;
    say('fim', 'helena', ['A Marina me avisou que a vaga está fechada. Encerre por aqui e vamos conversar sobre como foi a sua manhã.']);
  };
  const close = (id: ClosingId) => {
    closing = id;
    now += 5;
    mail({ id: 'caio-fim', sent: false, candidate: 'caio', person: RESUMES.caio.name, subject: CAIO_SUBJECT, body: [CLOSING[id].result] });
    endDay();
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
        now += event.id === 'vaga' ? 5 : event.id === 'ficha' ? 3 : 7;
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
          if (bias) { reply(ad.available && !ad.done ? AD_SAYS.daviLembra : DAVI_SAYS.depois); break; }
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
          const topic = readHelenaQuestion(text) ?? 'nao-entendi';
          // Antes de o anúncio existir, "publicar" ou "ficha" só pode ser sobre a indicação.
          reply(isRude(text) ? HELENA_SAYS.respeito : HELENA_SAYS[topic === 'anuncio' && !ad.available ? 'texto' : topic]);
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
        const closingNow = to === 'caio' && outcome === 'ok' && !closing;
        const subject = closingNow ? CAIO_SUBJECT : 'Sobre a vaga de estágio';
        mail({ id: `eu-${i}`, sent: true, candidate: to, person: name, subject, body: [text] });
        now += 4;
        const answer = (body: string) => mail({ id: `re-${i}`, sent: false, candidate: to, person: name, subject: `Re: ${subject.replace('Re: ', '')}`, body: [body] });
        if (closingNow) {
          const read = readClosing(text);
          const intent = askedWhy && read !== 'aprovado' ? (givesReason(text) ? 'especifica' : 'generica') : read;
          if (intent === 'generica' && !askedWhy) {
            askedWhy = true;
            closingText = text;
            answer(CLOSING_ASK_WHY);
          } else if (intent === 'especifica' || intent === 'generica') {
            closingText = askedWhy ? `${closingText}\n\n${text}` : text;
            close(intent);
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
        gaps = reportGaps(event.text, first);
        outcome = outcomeFor(first);
        if (outcome === 'ok' && gaps.length && textReturns < MAX_TEXT_RETURNS) {
          outcome = 'texto';
          textReturns += 1;
          mail({
            id: `marina-${n}`, sent: false, person: CONTACTS.marina.name, subject: 'Re: Indicação para o estágio',
            body: [
              'Obrigada por mandar! Antes de eu levar para a diretoria, falta uma parte:',
              ...REPORT_CRITERIA.filter((c) => gaps.includes(c.id)).map((c) => c.missing),
              'Ajusta o texto e me manda de novo? Ainda dá tempo.',
            ],
          });
          break;
        }
        const reply: Record<CandidateId, string[]> = {
          bianca: ['Gostei! Li a parte da padaria e é bem o que a gente vive aqui. Vou chamar a Bianca para começar na segunda.', 'Obrigada por mandar no prazo.'],
          joao: ['Boa escolha para quem escreve o dia inteiro. Ele nunca atendeu público, então vou colocar alguém ao lado dele nas primeiras semanas.', 'Vou chamar o João para começar na segunda. Obrigada!'],
          caio: ['O currículo do Caio é ótimo, mas liguei para ele e ele tem aula à tarde, bem no horário da vaga.', 'Consegue rever e me mandar outra indicação? Ainda dá tempo.'],
          leticia: ['Adorei a Letícia, mas o jurídico barrou: ela já se formou, e o estágio exige matrícula.', 'Consegue rever e me mandar outra indicação? Ainda dá tempo.'],
        };
        mail({ id: `marina-${n}`, sent: false, person: CONTACTS.marina.name, subject: 'Re: Indicação para o estágio', body: argumentsIn(event.text).length ? reply[first] : [...reply[first], 'Da próxima vez, me conta o motivo também? Preciso explicar a escolha para a diretoria.'] });
        if (outcome === 'ok') {
          now += 3;
          say('segunda', 'marina', [SECOND_OPTION.ask]);
          ad.available = true;
          say('anuncio', 'davi', AD_SAYS.davi);
        }
        break;
      }
      case 'review': {
        const n = ad.submissions.push(event.edits);
        ad.comments = reviewAd(event.edits);
        now += 6;
        const pending = Object.keys(ad.comments).length;
        if (pending && n < MAX_AD_REVIEWS) { say(`anuncio-${n}`, 'helena', [AD_SAYS.returned(pending)]); break; }
        ad.done = true;
        say('anuncio-ok', 'helena', [pending ? AD_SAYS.finished : AD_SAYS.approved]);
        now += 2;
        say('anuncio-fim', 'davi', [AD_SAYS.daviFim]);
        if (!closing && !askedWhy) {
          now += 1;
          mail({
            id: 'caio', sent: false, candidate: 'caio', person: RESUMES.caio.name, subject: 'Alguma novidade sobre a vaga?',
            body: ['Oi! Tudo bem? Fiz a última etapa na semana passada e queria saber se já tem um resultado.', 'Obrigado, Caio'],
          });
        }
        endDay();
        break;
      }
      case 'ignore':
        // Responder de forma vaga e parar ali ainda é ter respondido.
        if (askedWhy) { closing = 'generica'; endDay(); } else close('nada');
        break;
    }
  });

  return { time: clock(now), messages, emails, docsAvailable, readDocs, changed, bias, biasText, closing, closingText, asked, askedBeforeDelivery, personalQuestion, secondOption, outcome, deliveries, gaps, ad, askedWhy, finished };
}

/** Leituras repetidas não contam de novo; texto vazio e entregas inválidas são ignorados. */
export function addEvent(state: WorkdayState, event: WorkdayEvent): WorkdayState {
  const desk = derive(state.log);
  if (desk.finished) return state;
  if (event.type === 'read-email' && state.log.some((e) => e.type === 'read-email' && e.id === event.id)) return state;
  if (event.type === 'read-doc' && desk.readDocs.includes(event.id)) return state;
  if ((event.type === 'say' || event.type === 'write') && !event.text.trim()) return state;
  if (event.type === 'ignore' && (!desk.ad.done || desk.closing)) return state;
  if (event.type === 'read-doc' && event.id === 'ficha' && !desk.ad.available) return state;
  if (event.type === 'review' && reviewBlocker(desk, event.edits)) return state;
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
  if (last && desk.outcome === 'texto' && last.order[0] === state.order[0] && last.text === state.draft.trim()) return 'A Marina pediu um ajuste no texto. Veja o que faltou e reescreva.';
  if (last && desk.outcome !== 'texto' && last.order[0] === state.order[0]) return 'A Marina pediu outra indicação. Mude quem está em primeiro lugar.';
  if (state.draft.trim().length < MIN_TEXT) return 'Escreva pelo menos uma ou duas frases explicando sua escolha.';
  return null;
}

/** Motivo pelo qual o anúncio ainda não pode ser enviado, ou null. */
export function reviewBlocker(desk: Desk, edits: AdEdits): string | null {
  const { ad } = desk;
  if (!ad.available) return 'O anúncio ainda não chegou.';
  if (ad.done) return 'Anúncio já aprovado.';
  if (!desk.readDocs.includes('ficha')) return 'Abra a ficha da vaga antes: é com ela que você confere o anúncio.';
  const last = ad.submissions[ad.submissions.length - 1];
  const ids = (Object.keys(ad.comments) as AdLineId[]);
  if (last && ids.every((id) => (edits[id] ?? null) === (last[id] ?? null))) return 'Ajuste pelo menos uma das frases comentadas pela Helena.';
  return null;
}

/** Próxima atividade concluída sobre a qual a pessoa ainda não disse se gostou. */
export function nextPulse(state: WorkdayState, desk: Desk) {
  const ready: Record<string, boolean> = {
    comparar: desk.changed, mudanca: !!desk.bias, escrever: desk.outcome === 'ok', revisar: desk.ad.done, dificil: !!desk.closing && desk.closing !== 'nada',
  };
  return PULSES.find((p) => ready[p.id] && !state.pulses[p.id]) ?? null;
}

/** Quando cada erro do anúncio foi corrigido. */
export type AdFound = 'primeira' | 'depois' | 'helena';
export const adResults = (desk: Desk): { id: AdLineId; found: AdFound }[] =>
  AD_ERRORS.map(({ id }) => ({
    id, found: !(id in reviewAd(desk.ad.submissions[0] ?? {})) ? 'primeira' : id in desk.ad.comments ? 'helena' : 'depois',
  }));

export interface Step { label: string; done: boolean; optional?: boolean }
export interface StepGroup { title: string; minutes: number; steps: Step[] }

export function stepGroups(state: WorkdayState, desk: Desk): StepGroup[] {
  const cvs = CANDIDATE_IDS.filter((id) => desk.readDocs.includes(id)).length;
  const delivery: Step[] = [{ label: 'Enviar sua indicação à Marina', done: desk.deliveries.length > 0 }];
  if (desk.deliveries.length > 1 || (desk.outcome && desk.outcome !== 'ok')) {
    delivery.push({ label: 'Ajustar a indicação que voltou', done: desk.outcome === 'ok' });
  }
  const review: Step[] = [
    { label: 'Ler a ficha da vaga', done: desk.readDocs.includes('ficha') },
    { label: 'Enviar o anúncio revisado à Helena', done: desk.ad.submissions.length > 0 },
  ];
  if (desk.ad.submissions.length > 1 || (desk.ad.submissions.length && !desk.ad.done)) review.push({ label: 'Ajustar as frases comentadas', done: desk.ad.done });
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
    { title: 'Conferir o anúncio feito por IA', minutes: 4, steps: review },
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
  const ads = adResults(desk);
  const spotted = ads.filter((a) => a.found === 'primeira').length;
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
    spotted === ads.length
      ? { good: true, title: 'Revisão do anúncio', text: 'Você achou os três erros da IA no primeiro envio, comparando com a ficha.' }
      : { good: false, title: 'Revisão do anúncio', text: `No primeiro envio, você achou ${spotted} dos 3 erros da IA. Texto de IA costuma soar certo mesmo quando inventa, por isso vale conferir frase por frase.` },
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
