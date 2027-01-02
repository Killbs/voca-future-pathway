import type { User } from '@/contexts/AuthContext';
import type { Moment } from '@/data/testVersions';
import { careerDetails } from '@/data/careerDetails';
import { SKILLS, SkillKey } from '@/features/portrait/skills';
import type { CareerKey } from '@/features/portrait/careers';

type Status = NonNullable<User['status']>;

/** O momento de vida fica no campo `status` do perfil, que Configurações também edita. */
export const STATUS_OF: Record<Moment, Status> = { escola: 'Ensino Médio', faculdade: 'Universidade', mudanca: 'Transição de Carreira' };
const MOMENT_OF: Record<Status, Moment> = { 'Ensino Médio': 'escola', Universidade: 'faculdade', 'Transição de Carreira': 'mudanca', 'Já no mercado': 'mudanca' };
export const momentOf = (status: User['status']): Moment | null => (status ? MOMENT_OF[status] : null) ?? null;

/** Guardado entre o teste sem conta e o primeiro acesso. */
const PENDING = 'seufuturo:pending-moment';
export const savePendingMoment = (moment: Moment) => { try { sessionStorage.setItem(PENDING, moment); } catch { /* sem armazenamento, a pessoa escolhe no painel */ } };
export const takePendingMoment = (): Moment | null => {
  try {
    const saved = sessionStorage.getItem(PENDING);
    sessionStorage.removeItem(PENDING);
    return saved && saved in STATUS_OF ? (saved as Moment) : null;
  } catch {
    return null;
  }
};

/** O que a pessoa já faz e o que a carreira ainda pede. */
export function compareSkills(mine: SkillKey[], career: CareerKey) {
  const needed = careerDetails[career].skills;
  const label = (key: SkillKey) => SKILLS[key];
  return { have: needed.filter((key) => mine.includes(key)).map(label), missing: needed.filter((key) => !mine.includes(key)).map(label) };
}

/** Reserva para a transição: meses sem renda cheia mais o custo do curso. Valores não são salvos. */
export function transitionCost({ monthly, partial, months, course }: { monthly: number; partial: number; months: number; course: number }) {
  const gap = Math.max(0, monthly - partial);
  return { gap, total: gap * months + course };
}

export const DOUBTS = {
  materias: { label: 'Não gosto das matérias', advice: 'Os primeiros semestres costumam ser teóricos. Veja as matérias dos últimos anos e converse com alguém que já se formou antes de decidir.' },
  profissao: { label: 'Não me vejo na profissão', advice: 'Este é o sinal mais forte de que vale olhar outros cursos. Viva um dia em outra profissão aqui e compare como se sentiu.' },
  ambiente: { label: 'Não me adaptei à faculdade', advice: 'Talvez o problema seja o lugar, e não o curso. Mudar de turno, de campus ou de faculdade pode resolver sem recomeçar.' },
  dinheiro: { label: 'Está pesado pagar', advice: 'Antes de sair, pergunte na faculdade sobre bolsa, renegociação e trancamento. Trancar costuma ser melhor do que abandonar.' },
  cansaco: { label: 'Estou esgotado(a)', advice: 'Cansaço deixa tudo com cara de escolha errada. Procure o apoio ao estudante da faculdade e evite decidir no pior momento do semestre.' },
  familia: { label: 'Escolhi por pressão', advice: 'Separe o que é seu do que é dos outros. O que você escolheria se ninguém opinasse? Leve essa resposta para uma conversa com a família.' },
} as const;
export type DoubtKey = keyof typeof DOUBTS;
