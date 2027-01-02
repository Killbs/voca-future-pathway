import type { Trend, TrendsFile } from './types';

const MAX_AGE_DAYS = 45;

/** Se o motor parar, a seção some em vez de mostrar notícia velha como atual. */
export const freshTrends = ({ updatedAt, trends }: TrendsFile, now = new Date()): Trend[] =>
  updatedAt && now.getTime() - new Date(updatedAt).getTime() <= MAX_AGE_DAYS * 24 * 60 * 60 * 1000 ? trends : [];

/** Primeiro o que toca as carreiras da pessoa, na ordem das sugestões; depois o resto. */
export function trendsFor(trends: Trend[], careers: string[]): Trend[] {
  const rank = (trend: Trend) => {
    const positions = trend.careers.map((key) => careers.indexOf(key)).filter((at) => at >= 0);
    return positions.length > 0 ? Math.min(...positions) : careers.length;
  };
  return [...trends].sort((a, b) => rank(a) - rank(b));
}
