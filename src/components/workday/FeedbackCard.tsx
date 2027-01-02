import { CircleCheck, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { FeedbackItem } from '@/features/workday/engine';

/** Devolutiva do dia, sem nota. */
const FeedbackCard = ({ items }: { items: FeedbackItem[] }) => (
  <Card>
    <CardHeader><CardTitle className="text-lg">O que aconteceu na sua manhã</CardTitle></CardHeader>
    <CardContent>
      <ul className="space-y-4 text-sm">
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            {item.good
              ? <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label="Ponto forte" />
              : <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-label="Vale reparar" />}
            <div><p className="font-semibold">{item.title}</p><p className="text-muted-foreground">{item.text}</p></div>
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

export default FeedbackCard;
