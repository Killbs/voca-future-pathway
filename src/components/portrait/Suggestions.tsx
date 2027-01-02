import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Suggestion } from '@/features/portrait/suggest';

/** Carreiras para experimentar, cada uma com o motivo de ter aparecido. */
const Suggestions = ({ items }: { items: Suggestion[] }) =>
  items.length === 0 ? (
    <p className="text-muted-foreground">Ainda não temos uma sugestão ligada ao que você marcou. Experimente qualquer caso do <Link className="font-medium underline" to="/dashboard/simulador">Simulador de Carreiras</Link>.</p>
  ) : (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map(({ key, label, reason, action }) => (
        <li key={key} className="flex flex-col rounded-xl border bg-card p-5">
          <h3 className="text-lg font-semibold">{label}</h3>
          <p className="mb-4 mt-1 text-muted-foreground">{reason}</p>
          <Button asChild variant="outline" className="mt-auto h-auto min-h-11 whitespace-normal">
            <Link to={action.to} aria-label={`${action.label}: ${label}`}>{action.label} <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </li>
      ))}
    </ul>
  );

export default Suggestions;
