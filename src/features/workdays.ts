import { CASES } from '@/features/cases';
import type { CaseKey } from '@/features/cases/types';
import { ACTIVITIES } from '@/features/workday/hrStory';
import { loadExperience, loadCase, loadCaseExperience, loadWorkday } from '@/features/workday/storage';

/** As simulações no formato atualizado ("Mesa de trabalho"), em um lugar só. */
export interface WorkdayEntry {
  key: 'hr_manager' | CaseKey;
  profession: string;
  /** "um dia em RH" */
  subtitle: string;
  description: string;
  minutes: number;
  route: string;
  activities: { id: string; label: string }[];
}

const routeFor = (key: string) => `/dashboard/simulador/${key}/mesa`;
const fromCase = (key: CaseKey): WorkdayEntry => {
  const { profession, subtitle, intro, minutes, activities } = CASES[key];
  return { key, profession, subtitle, description: intro.card, minutes, route: routeFor(key), activities };
};

export const UPDATED_LABEL = 'Formato atualizado';

export const WORKDAYS: WorkdayEntry[] = [
  {
    key: 'hr_manager', profession: 'RH', subtitle: 'um dia em RH', minutes: 20, route: routeFor('hr_manager'), activities: ACTIVITIES,
    description: 'Analise quatro currículos, lide com uma mudança na vaga, defenda sua indicação e corrija um anúncio feito por IA.',
  },
  fromCase('dev_software'),
  fromCase('advocacia'),
  fromCase('marketing'),
  fromCase('enfermagem'),
  fromCase('educacao'),
  fromCase('meio_ambiente'),
];

/** O que a pessoa já fez nesta simulação, neste navegador. */
export const progressOf = (key: WorkdayEntry['key'], userId: string) => {
  const experience = key === 'hr_manager' ? loadExperience(userId) : loadCaseExperience(userId, key);
  return { experience, inProgress: !experience && !!(key === 'hr_manager' ? loadWorkday(userId) : loadCase(userId, key)) };
};
