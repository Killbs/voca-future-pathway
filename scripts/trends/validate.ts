import { CAREERS, type CareerKey } from '../../src/features/portrait/careers.ts';
import type { Trend } from '../../src/features/trends/types.ts';
import { type NewsItem, plain } from './collect.ts';

/** O que a IA devolve. Fontes são só ids: link, veículo e data vêm sempre da coleta. */
export interface Draft {
  title: string;
  summary: string;
  tip: string;
  careers: string[];
  sourceIds: string[];
}

export const LIMITS = { title: 90, summary: 360, tip: 200, sources: 5, careers: 4, trends: 8, signals: 4, minimum: 3 };
const PROMISES = /\b(garant\w+|com certeza|sem duvida|vai acabar|vao acabar|vai sumir|vao sumir|extint[oa]s?|emprego certo|nunca vai faltar|fique rico)\b/;
const UNSAFE = /\b(suicid\w*|se matar|drogas?|apostas?|sexua\w*)\b/;

/** "1.234", "39%", "5,62" e "2030" viram texto comparável. */
const numbers = (text: string): string[] => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((value) => value.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));

export function check(draft: Draft, items: NewsItem[]): { trend: Trend } | { rejected: string } {
  const text = `${draft.title} ${draft.summary} ${draft.tip}`;
  if (!draft.title.trim() || !draft.summary.trim() || !draft.tip.trim()) return { rejected: 'texto vazio' };
  if (draft.title.length > LIMITS.title || draft.summary.length > LIMITS.summary || draft.tip.length > LIMITS.tip) return { rejected: 'texto longo demais' };
  if (/https?:|www\.|[<>]/i.test(text)) return { rejected: 'link ou marcação no texto' };
  if (PROMISES.test(plain(text))) return { rejected: 'promessa ou alarme' };
  if (UNSAFE.test(plain(text))) return { rejected: 'assunto impróprio' };

  const careers = [...new Set(draft.careers)].filter((key): key is CareerKey => CAREERS.some((career) => career.key === key));
  if (careers.length === 0 || careers.length > LIMITS.careers) return { rejected: 'carreiras inválidas' };

  const ids = [...new Set(draft.sourceIds)];
  const sources = ids.flatMap((id) => items.find((item) => item.id === id) ?? []);
  if (sources.length === 0 || sources.length !== ids.length || sources.length > LIMITS.sources) return { rejected: 'fontes inválidas' };

  const known = new Set(sources.flatMap((item) => numbers(`${item.title} ${item.summary} ${item.date.slice(0, 4)}`)));
  const invented = numbers(text).filter((value) => !known.has(value));
  if (invented.length > 0) return { rejected: `número sem fonte: ${invented.join(', ')}` };

  const news = sources.filter((item) => !item.study);
  if (news.length === 0) return { rejected: 'só estudo, sem notícia' };
  const outlets = new Set(news.map((item) => item.outlet)).size;
  return {
    trend: {
      kind: outlets >= 3 || news.length < sources.length ? 'tendencia' : 'sinal',
      title: draft.title.trim(),
      summary: draft.summary.trim(),
      tip: draft.tip.trim(),
      careers,
      sources: sources.map(({ title, outlet, url, date }) => ({ title, outlet, url, date })),
    },
  };
}

/** Tendências antes de sinais, sem títulos repetidos e dentro dos limites. */
export function select(trends: Trend[]): Trend[] {
  const unique = trends.filter((trend, i) => trends.findIndex((other) => plain(other.title) === plain(trend.title)) === i);
  const signals = unique.filter((trend) => trend.kind === 'sinal').slice(0, LIMITS.signals);
  return [...unique.filter((trend) => trend.kind === 'tendencia'), ...signals].slice(0, LIMITS.trends);
}
