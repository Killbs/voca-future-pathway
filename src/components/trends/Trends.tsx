import data from '@/data/trends.json';
import { freshTrends, trendsFor } from '@/features/trends/select';
import type { TrendsFile } from '@/features/trends/types';

const file = data as TrendsFile;
const date = (iso: string) => iso.split('-').reverse().join('/');

interface TrendsProps {
  /** Carreiras da pessoa, da mais para a menos sugerida. */
  careers: string[];
  /** Só tendências destas carreiras; sem nenhuma, a seção não aparece. */
  only?: boolean;
  limit?: number;
  source?: TrendsFile;
}

/** Tendências escritas pelo motor semanal (`scripts/trends`), sempre com fonte, data e link. */
const Trends = ({ careers, only, limit = 3, source = file }: TrendsProps) => {
  const fresh = freshTrends(source);
  const related = only ? fresh.filter((trend) => trend.careers.some((key) => careers.includes(key))) : fresh;
  const items = trendsFor(related, careers).slice(0, limit);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="tendencias">
      <h2 id="tendencias" className="text-xl font-semibold">O que está mudando no mercado</h2>
      <p className="mb-4 mt-1 text-sm text-muted-foreground">Texto escrito por IA a partir das fontes abaixo e atualizado em {date(source.updatedAt!)}. Pode ter erros: confira os links.</p>
      <ul className="divide-y rounded-2xl border bg-card">
        {items.map((trend) => (
          <li key={trend.title} className="space-y-2 p-5">
            <p className="text-sm font-medium text-primary dark:text-violet-300">{trend.kind === 'tendencia' ? 'Tendência' : 'Sinal: ainda com poucas fontes'}</p>
            <h3 className="text-lg font-semibold">{trend.title}</h3>
            <p>{trend.summary}</p>
            <p><span className="font-semibold">Para você:</span> {trend.tip}</p>
            <ul aria-label={`Fontes: ${trend.title}`} className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
              {trend.sources.map((item) => (
                <li key={item.url}><a className="inline-flex min-h-11 items-center underline sm:min-h-8" href={item.url} title={item.title} target="_blank" rel="noopener noreferrer">{item.outlet}, {date(item.date)}</a></li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Trends;
