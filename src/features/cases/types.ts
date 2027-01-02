/**
 * Formato dos casos da "Mesa de trabalho" escritos como dados. Todos seguem o
 * mesmo arco: pedido → análise → imprevisto → entrega com devolutiva → revisão
 * de um texto de IA → conversa difícil. Empresa, pessoas e dados são
 * fictícios. A leitura do que a pessoa escreve é por regras, sem IA.
 *
 * Todos os testes de texto (`RegExp` e funções) recebem o texto normalizado:
 * minúsculo e sem acentos (`normalize`).
 */
export type CaseKey = 'dev_software' | 'advocacia' | 'marketing' | 'enfermagem' | 'educacao' | 'meio_ambiente';
export type Role = 'manager' | 'stakeholder' | 'colleague';
type Matches = (text: string) => boolean;

export interface CaseDoc {
  id: string;
  name: string;
  title: string;
  subtitle?: string;
  sections: { title: string; items: string[] }[];
  /** Aviso exibido depois do imprevisto, quando o documento ficou desatualizado. */
  stale?: string;
}

export interface Topic { match: RegExp; reply: string; /** Só depois do imprevisto ou da revisão chegar. */ from?: 'twist' | 'review' }

export interface DecisionOption {
  id: string;
  label: string;
  detail: string;
  ok: boolean;
  /** Resposta de quem recebe a entrega. */
  reply: string[];
  /** Devolutiva no fim, se esta foi a primeira escolha. */
  lesson: string;
}

export interface Criterion { id: string; label: string; missing: string; test: Matches }

export interface ReviewLine {
  id: string;
  text: string;
  /** Comentário se a linha não puder ficar assim, ou null. Texto vazio = retirada. */
  check: (text: string) => string | null;
}

export type DilemmaIntent = 'recusa' | 'aceita' | 'duvida' | null;
export type ClosingIntent = 'boa' | 'vaga' | 'errada' | null;
export type ClosingResult = 'boa' | 'vaga' | 'nada';

export interface CaseDef {
  key: CaseKey;
  /** Como aparece no catálogo: "Dev de Software". */
  profession: string;
  /** Completa "um dia ..." */
  subtitle: string;
  company: string;
  /** Duração estimada, em minutos. */
  minutes: number;
  intro: { title: string; lead: string; tasks: string[]; note?: string; card: string };
  contacts: Record<Role, { name: string; role: string; initials: string; color: string }>;
  /** Gestora com artigo, para frases: "a Lívia". */
  managerRef: string;
  welcome: string[];
  request: { subject: string; body: string[] };
  docs: CaseDoc[];
  twist: string[];
  dilemma: {
    ask: string;
    hint: string;
    /** Palavras próprias do caso que indicam recusa. */
    principle: RegExp;
    replies: { recusa: string; aceita: string; duvida: string; confuso: string; depois: string };
    /** A gestora corrige quem aceita. */
    correction: string;
    example: string;
    title: string;
    lesson: { good: string; bad: string };
  };
  chat: {
    manager: { topics: Topic[]; confused: string };
    stakeholder: { before: string; topics: Topic[]; confused: string };
    colleagueBefore: string;
  };
  decision: {
    app: string;
    title: string;
    to: Role;
    question: string;
    textLabel: string;
    placeholder: string;
    subject: string;
    options: DecisionOption[];
    criteria: Criterion[];
    returned: string;
    thanks: string;
    accepted: string;
    stepLabel: string;
    reference: { choice: string; text: string; why: { title: string; text: string }[] };
  };
  review: {
    step: string;
    title: string;
    intro: string;
    code?: boolean;
    ask: string[];
    reminder: string;
    source: CaseDoc;
    sourceButton: string;
    criteria: string[];
    lines: ReviewLine[];
    errors: { id: string; title: string; why: string }[];
    /** "frase" ou "linha", para os textos da gestora. */
    unit: string;
    approved: string;
    finished: string;
    thanks: string;
    cardTitle: string;
  };
  closing: {
    person: string;
    subject: string;
    body: string[];
    read: (text: string) => ClosingIntent;
    /** Na segunda tentativa, basta cumprir isto. */
    enough: Matches;
    criteria: string[];
    hint: string;
    askAgain: string;
    wrong: string;
    confused: string;
    results: Record<ClosingResult, string>;
    example: string;
    title: string;
    stepLabel: string;
    lessons: Record<ClosingResult, string>;
  };
  glossary: { term: string; meaning: string }[];
  skills: string[];
  activities: { id: string; label: string }[];
  pulses: { comparar: string; mudanca: string; escrever: string; revisar: string; dificil: string };
  compareIntro: string;
}
