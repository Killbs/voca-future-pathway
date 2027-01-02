import { Check, CircleAlert, Dot } from 'lucide-react';

interface CriteriaProps {
  title: string;
  /** `missing`: só existe depois de uma devolutiva. */
  items: { label: string; missing?: boolean }[];
}

/** O que se espera da entrega: visível antes do envio; depois, mostra o que faltou. */
const Criteria = ({ title, items }: CriteriaProps) => (
  <div className="rounded-md border bg-muted/40 p-3 text-sm">
    <p className="mb-2 font-medium">{title}</p>
    <ul className="space-y-1.5">
      {items.map(({ label, missing }) => (
        <li key={label} className="flex gap-2">
          {missing === undefined
            ? <Dot className="h-5 w-5 shrink-0" aria-hidden="true" />
            : missing
              ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-label="Faltou" />
              : <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label="Cumprido" />}
          <span>{label}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default Criteria;
