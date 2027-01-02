import type { Experience } from '@/features/workday/storage';
import { WORKDAYS } from '@/features/workdays';
import type { RiasecDimension } from '@/data/riasecTypes';
import type { RiasecDimensionScores } from '@/utils/riasecCalculator';
import { Career, CareerKey, CAREERS } from './careers';
import { findInterest } from './interests';

/** Carreiras ligadas a cada tipo, tiradas da lista `careers` de enneagramTypes.ts. */
const BY_TYPE: Record<number, CareerKey[]> = {
  1: ['advocacia', 'engenharia'],
  2: ['psicologia', 'hr_manager', 'enfermagem'],
  3: ['marketing', 'empreendedorismo'],
  4: ['design', 'musica', 'artes_cenicas'],
  5: ['dev_software', 'ciencia_de_dados'],
  6: ['advocacia'],
  7: ['turismo_eventos', 'jornalismo', 'marketing'],
  8: ['empreendedorismo', 'advocacia'],
  9: ['psicologia', 'hr_manager', 'design'],
};

const ACTIVITY: Record<RiasecDimension, string> = {
  R: 'atividades práticas',
  I: 'investigar',
  A: 'criar',
  S: 'cuidar e ensinar',
  E: 'liderar e convencer',
  C: 'organizar',
};

/**
 * Ordem de peso decidida com o produto: vivência > RIASEC > interesses >
 * persona. Cada teto é maior que o do nível seguinte, e a persona (Eneagrama,
 * sem evidência de prever carreira) só desempata.
 */
export const WEIGHTS = { livedYes: 8, livedMaybe: 1, riasecMax: 4, interest: 1.5, interestMax: 3, persona: 0.5 };

export interface Suggestion {
  key: CareerKey;
  label: string;
  /** Por que apareceu. Sempre escrito, para a pessoa poder discordar. */
  reason: string;
  action: { label: string; to: string };
}

export interface SuggestInput {
  interests: string[];
  typeIds: number[];
  experiences: Partial<Record<string, Experience>>;
  riasec: RiasecDimensionScores | null;
  dismissed: string[];
  now?: Date;
}

export const careerUrl = (key: string) => `/dashboard/carreiras/${key}`;
const list = (items: string[]) => items.join(', ').replace(/, ([^,]*)$/, ' e $1');

/** Quanto a carreira fica acima da média da própria pessoa no RIASEC, de 0 a `riasecMax`. */
function riasecPoints(career: Career, scores: RiasecDimensionScores | null) {
  if (!scores) return 0;
  const values = Object.values(scores);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const weights = [0.6, 0.3, 0.1].slice(0, career.riasec.length);
  const fit = weights.reduce((sum, weight, i) => sum + weight * scores[career.riasec[i] as RiasecDimension], 0) / weights.reduce((a, b) => a + b, 0);
  const points = (fit - average) / 10;
  return points < 0.5 ? 0 : Math.min(WEIGHTS.riasecMax, points);
}

function suggestionFor(career: Career, experience: Experience | undefined, reason: string): Suggestion {
  const workday = WORKDAYS.find((item) => item.key === career.key);
  const action = workday && !experience ? { label: `Viver ${workday.subtitle}`, to: workday.route } : { label: 'Conhecer a carreira', to: careerUrl(career.key) };
  return { key: career.key, label: career.label, reason, action };
}

/** Sugestões por regra explicável, sem IA, mais uma opção fora do óbvio que muda a cada semana. */
export function suggestCareers({ interests, typeIds, experiences, riasec, dismissed, now = new Date() }: SuggestInput): { suggestions: Suggestion[]; surprise: Suggestion | null } {
  const open = CAREERS.filter(({ key }) => !dismissed.includes(key) && experiences[key]?.wouldDo !== 'nao');
  const ranked = open
    .map((career) => {
      const experience = experiences[career.key];
      const marked = interests.map(findInterest).flatMap((item) => (item?.careers.includes(career.key) ? [item.label] : []));
      const persona = typeIds.some((id) => BY_TYPE[id]?.includes(career.key));
      const fit = riasecPoints(career, riasec);
      const lived = experience?.wouldDo === 'sim' ? WEIGHTS.livedYes : experience ? WEIGHTS.livedMaybe : 0;
      const reasons = [
        experience?.wouldDo === 'sim' && 'viveu um dia nela e disse que faria',
        experience?.wouldDo === 'talvez' && 'viveu um dia nela e ficou na dúvida',
        fit > 0 && `mostrou no RIASEC que gosta de ${ACTIVITY[career.riasec[0] as RiasecDimension]}`,
        marked.length > 0 && `marcou ${list(marked)}`,
        persona && 'tem uma persona que combina com ela',
      ].filter((reason): reason is string => !!reason);
      // Empate: vale a ordem em que a carreira aparece no interesse, da mais para a menos ligada.
      const order = Math.min(...interests.map(findInterest).map((item) => item?.careers.indexOf(career.key) ?? -1).map((i) => (i < 0 ? 99 : i)), 99);
      const score = lived + fit + Math.min(WEIGHTS.interestMax, marked.length * WEIGHTS.interest) + (persona ? WEIGHTS.persona : 0);
      return { career, score, order, suggestion: suggestionFor(career, experience, `Porque você ${list(reasons)}.`) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);

  // Fora do óbvio: nada aponta para ela, e o tipo de atividade é outro.
  const shown = ranked.slice(0, 3).map(({ career }) => career.riasec[0]);
  const unexpected = open.filter((career) => !experiences[career.key] && !ranked.some((item) => item.career.key === career.key) && !shown.includes(career.riasec[0]));
  const week = Math.floor(now.getTime() / (7 * 24 * 60 * 60 * 1000));
  const pick = ranked.length > 0 ? unexpected[week % unexpected.length] : undefined;
  return {
    suggestions: ranked.map(({ suggestion }) => suggestion),
    surprise: pick ? suggestionFor(pick, undefined, 'Fora do óbvio: nada que você marcou aponta para cá. Às vezes a surpresa está aí.') : null,
  };
}
