import { academicPathsData } from '@/data/academicPathsData';
import { professionFutureVisionData } from '@/data/professionFutureVision';

/** Cobertura real do conteúdo. Os textos públicos usam estes números para não prometerem mais do que existe. */
export const coverage = {
  /** Conferido contra ProfessionCards em coverage.spec.tsx. */
  simulations: 5,
  market: professionFutureVisionData.length,
  education: academicPathsData.length,
};
