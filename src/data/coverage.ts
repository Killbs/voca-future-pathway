import { careerDetails } from '@/data/careerDetails';
import { TEXT_ONLY } from '@/data/textSimulations';
import { WORKDAYS } from '@/features/workdays';

const careers = Object.values(careerDetails);

/** Cobertura real do conteúdo. Os textos públicos usam estes números para não prometerem mais do que existe. */
export const coverage = {
  simulations: WORKDAYS.length + TEXT_ONLY.length,
  /** Destas, as completas, no formato atualizado ("Mesa de trabalho"). */
  updated: WORKDAYS.length,
  /** Carreiras com salário de contratação publicado. */
  market: careers.filter((career) => career.salary).length,
  /** Carreiras com formação e plano. */
  education: careers.length,
};
