import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Feeling } from '@/features/workday/storage';
import { progressOf, WORKDAYS } from '@/features/workdays';

/** No perfil: o que a pessoa achou de cada dia de trabalho que concluiu. */
const WorkdayCard = ({ userId }: { userId: string }) => (
  <>
    {WORKDAYS.map(({ key, subtitle, route, activities }) => {
      const { experience } = progressOf(key, userId);
      if (!experience) return null;
      const felt = (feeling: Feeling) => activities.filter((a) => experience.feelings[a.id] === feeling).map((a) => a.label.toLowerCase()).join(', ');
      const liked = felt('gostei');
      const disliked = felt('nao-gostei');
      return (
        <Card key={key} className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-xl"><BriefcaseBusiness className="h-6 w-6 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" /> Você viveu {subtitle}</CardTitle>
            <CardDescription className="text-base">{[liked && `Você gostou de: ${liked}.`, disliked && `Não gostou de: ${disliked}.`].filter(Boolean).join(' ') || 'Você concluiu o dia e registrou o que achou.'}</CardDescription>
          </CardHeader>
          <CardContent><Button asChild className="min-h-11" variant="outline"><Link to={route}>Ver meu resumo <ArrowRight aria-hidden="true" /></Link></Button></CardContent>
        </Card>
      );
    })}
  </>
);

export default WorkdayCard;
