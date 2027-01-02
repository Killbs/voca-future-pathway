import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, Code, GraduationCap, HeartPulse, Leaf, Megaphone, Scale } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Suggestion } from '@/features/portrait/suggest';
import { progressOf, UPDATED_LABEL, WorkdayEntry, WORKDAYS } from '@/features/workdays';

const ICONS: Record<WorkdayEntry['key'], typeof Code> = { hr_manager: BriefcaseBusiness, dev_software: Code, advocacia: Scale, marketing: Megaphone, enfermagem: HeartPulse, educacao: GraduationCap, meio_ambiente: Leaf };

/** As sugeridas vêm primeiro; as outras continuam na ordem de sempre. */
const inOrder = (suggestions: Suggestion[]) => {
  const position = (key: string) => { const at = suggestions.findIndex((item) => item.key === key); return at < 0 ? suggestions.length : at; };
  return [...WORKDAYS].sort((a, b) => position(a.key) - position(b.key));
};

/**
 * As simulações no formato atualizado. Com `userId`, mostra o
 * andamento e leva à simulação; sem ele (área pública), leva ao cadastro.
 */
const WorkdayGrid = ({ userId, suggestions = [] }: { userId?: string; suggestions?: Suggestion[] }) => (
  <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
    {inOrder(suggestions).map(({ key, profession, subtitle, description, minutes, route }) => {
      const Icon = ICONS[key];
      const progress = userId ? progressOf(key, userId) : null;
      const reason = suggestions.find((item) => item.key === key)?.reason;
      const action = progress?.experience ? 'Ver meu resumo' : progress?.inProgress ? 'Continuar de onde parei' : `Viver ${subtitle}`;
      return (
        <li key={key}>
          <Card className="flex h-full flex-col border-primary/40">
            <CardHeader>
              <div className="mb-2 flex items-center justify-between gap-2">
                <Icon className="h-8 w-8 text-primary dark:text-violet-300" aria-hidden="true" />
                <Badge>{progress?.experience ? 'Concluída' : UPDATED_LABEL}</Badge>
              </div>
              <CardTitle className="text-xl">{profession}</CardTitle>
              <CardDescription className="text-base">{description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto space-y-3">
              {reason && !progress?.experience && <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium">{reason}</p>}
              <p className="text-sm text-muted-foreground">Cerca de {minutes} minutos</p>
              <Button asChild className="h-auto min-h-11 w-full whitespace-normal" variant={progress?.experience ? 'outline' : 'default'}>
                <Link to={userId ? route : '/cadastro'}>{action} <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </CardContent>
          </Card>
        </li>
      );
    })}
  </ul>
);

export default WorkdayGrid;
