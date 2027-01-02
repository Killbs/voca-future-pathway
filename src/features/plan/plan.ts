import type { User } from '@/contexts/AuthContext';
import { careerDetails } from '@/data/careerDetails';
import type { Moment } from '@/data/testVersions';
import { CareerKey, findCareer } from '@/features/portrait/careers';
import { progressOf, WORKDAYS } from '@/features/workdays';

export interface PlanStep {
  id: string;
  title: string;
  detail: string;
  /** Link interno que ajuda a cumprir o passo. */
  link?: { label: string; to: string };
  done: boolean;
  /** Marcado pelo que a pessoa fez na plataforma; não dá para marcar à mão. */
  auto?: boolean;
}

const STUDY: Record<Moment, { title: string; detail: string }> = {
  escola: { title: 'Comparar dois cursos', detail: 'Escolha dois cursos da lista de formação e compare as matérias do último ano, não só as do primeiro.' },
  faculdade: { title: 'Ver o que dá para aproveitar', detail: 'Pergunte à coordenação quais matérias do seu curso atual valeriam no outro.' },
  mudanca: { title: 'Calcular o custo da mudança', detail: 'Some o tempo de estudo, o custo do curso e os meses com renda menor.' },
};

/** Os cinco passos de uma carreira. O que é feito na plataforma se marca sozinho. */
export function planFor(user: User, key: CareerKey, moment: Moment | null): PlanStep[] {
  const marked = user.plans?.[key] ?? [];
  const workday = WORKDAYS.find((item) => item.key === key);
  const study = STUDY[moment ?? 'escola'];
  const manual = (id: string) => marked.includes(id);
  return [
    workday
      ? { id: 'viver', title: 'Viver um dia', detail: `Passe uma manhã no trabalho, em cerca de ${workday.minutes} minutos.`, link: { label: `Viver ${workday.subtitle}`, to: workday.route }, done: !!progressOf(workday.key, user.id).experience, auto: true }
      : { id: 'viver', title: 'Ver a rotina por dentro', detail: 'Ainda não temos um caso desta carreira. Procure um vídeo de alguém mostrando o dia de trabalho e anote uma coisa boa e uma ruim.', done: manual('viver') },
    { id: 'conversar', title: 'Conversar com quem trabalha na área', detail: 'Quinze minutos bastam. Pergunte: o que ocupa a maior parte do seu dia? O que ninguém te contou antes? O que você faria diferente?', done: manual('conversar') },
    { id: 'estudo', ...study, link: moment ? { label: 'Abrir as ferramentas do meu momento', to: '/dashboard/momento' } : undefined, done: manual('estudo') },
    { id: 'passo', title: 'Dar um primeiro passo', detail: careerDetails[key].firstStep, done: manual('passo') },
    { id: 'decidir', title: 'Decidir o próximo mês', detail: 'Continuo explorando, deixo de lado ou começo a me preparar? Anotar a decisão já é avançar.', done: manual('decidir') },
  ];
}

/** Carreiras em que a pessoa já começou o plano, na ordem em que começou. */
export const activePlans = (user: User) => Object.keys(user.plans ?? {}).filter((key): key is CareerKey => !!findCareer(key));

export function togglePlanStep(plans: User['plans'], key: CareerKey, id: string): NonNullable<User['plans']> {
  const marked = plans?.[key] ?? [];
  return { ...plans, [key]: marked.includes(id) ? marked.filter((item) => item !== id) : [...marked, id] };
}
export const startPlan = (plans: User['plans'], key: CareerKey) => ({ ...plans, [key]: plans?.[key] ?? [] });
export function stopPlan(plans: User['plans'], key: CareerKey): NonNullable<User['plans']> {
  const { [key]: _removed, ...rest } = plans ?? {};
  return rest;
}
