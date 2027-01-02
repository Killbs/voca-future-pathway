import { Link } from 'react-router-dom';
import { ArrowRight, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { careerUrl, Suggestion } from '@/features/portrait/suggest';
import { cn } from '@/lib/utils';
import { useDismissCareer } from './useDismissCareer';

interface SuggestionsProps {
  items: Suggestion[];
  /** Opção fora do óbvio, sempre a última e sempre identificada. */
  surprise?: Suggestion | null;
}

/** Carreiras para experimentar, cada uma com o motivo de ter aparecido. */
const Suggestions = ({ items, surprise }: SuggestionsProps) => {
  const { dismiss } = useDismissCareer();
  const cards = surprise ? [...items, surprise] : items;
  if (cards.length === 0) {
    return <p className="text-muted-foreground">Ainda não temos uma sugestão ligada ao que você marcou. Experimente qualquer caso do <Link className="font-medium underline" to="/dashboard/simulador">Simulador de Carreiras</Link>.</p>;
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((item) => {
        const { key, label, reason, action } = item;
        return (
          <li key={key} className={cn('flex flex-col rounded-xl border bg-card p-5', item === surprise && 'border-dashed border-primary')}>
            <h3 className="flex items-start gap-2 text-lg font-semibold">
              {item === surprise && <Shuffle className="mt-1 h-5 w-5 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" />}
              <Link className="underline-offset-4 hover:underline" to={careerUrl(key)}>{label}</Link>
            </h3>
            <p className="mb-4 mt-1 text-muted-foreground">{reason}</p>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button asChild variant="outline" className="h-auto min-h-11 flex-1 whitespace-normal">
                <Link to={action.to} aria-label={`${action.label}: ${label}`}>{action.label} <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button variant="ghost" className="min-h-11 px-3" aria-label={`Não é para mim: ${label}`} onClick={() => dismiss(key)}>Não é para mim</Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default Suggestions;
