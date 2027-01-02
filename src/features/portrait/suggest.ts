import type { Experience } from '@/features/workday/storage';
import { findProfessionFutureVisionByKey } from '@/data/professionFutureVision';
import { WORKDAYS } from '@/features/workdays';
import { CareerKey, findInterest } from './interests';

/** Carreiras ligadas a cada tipo, tiradas da lista `careers` de enneagramTypes.ts. */
const BY_TYPE: Record<number, CareerKey[]> = {
  1: ['advocacia'],
  2: ['hr_manager', 'psicologia'],
  3: ['marketing', 'empreendedorismo'],
  4: [],
  5: ['dev_software', 'ciencia_de_dados'],
  6: ['advocacia'],
  7: ['marketing'],
  8: ['empreendedorismo', 'advocacia'],
  9: ['hr_manager', 'psicologia'],
};

const LABELS: Record<CareerKey, string> = {
  dev_software: 'Desenvolvimento de Software',
  ciencia_de_dados: 'Ciência de Dados',
  advocacia: 'Advocacia',
  marketing: 'Marketing',
  hr_manager: 'Recursos Humanos',
  psicologia: 'Psicologia',
  empreendedorismo: 'Empreendedorismo',
};

export interface Suggestion {
  key: CareerKey;
  label: string;
  /** Por que apareceu. Sempre escrito, para a pessoa poder discordar. */
  reason: string;
  /** "Viver um dia" enquanto a pessoa não concluiu o caso; depois, salário e futuro. */
  action: { label: string; to: string };
}

const list = (items: string[]) => items.join(', ').replace(/, ([^,]*)$/, ' e $1');

/**
 * Sugestões por regra simples e explicável, sem IA: cada interesse e a persona
 * somam 2; "eu faria isso" depois de viver o caso soma 3; "não faria" retira.
 */
export function suggestCareers(input: { interests: string[]; typeIds: number[]; experiences: Partial<Record<string, Experience>> }): Suggestion[] {
  return (Object.keys(LABELS) as CareerKey[])
    .map((key) => {
      const experience = input.experiences[key];
      const interests = input.interests.map(findInterest).flatMap((item) => (item?.careers.includes(key) ? [item.label] : []));
      const persona = input.typeIds.some((id) => BY_TYPE[id]?.includes(key));
      const would = experience?.wouldDo === 'sim';
      const reasons = [
        would && 'viveu um dia nela e disse que faria',
        interests.length > 0 && `marcou ${list(interests)}`,
        persona && 'tem uma persona que combina com ela',
      ].filter((reason): reason is string => !!reason);
      const workday = WORKDAYS.find((item) => item.key === key);
      const future = findProfessionFutureVisionByKey(key);
      const action =
        workday && (!experience || !future)
          ? { label: experience ? 'Ver meu resumo' : `Viver ${workday.subtitle}`, to: workday.route }
          : { label: 'Ver salário e futuro', to: `/dashboard/futuro?profession=${key}` };
      return {
        score: experience?.wouldDo === 'nao' ? 0 : interests.length * 2 + (persona ? 2 : 0) + (would ? 3 : 0),
        suggestion: { key, label: LABELS[key], reason: `Porque você ${list(reasons)}.`, action },
      };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ suggestion }) => suggestion);
}
