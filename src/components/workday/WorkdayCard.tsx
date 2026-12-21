import { Link } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ACTIVITIES } from '@/features/workday/hrStory';
import { loadExperience, loadWorkday } from '@/features/workday/storage';

export const WORKDAY_ROUTE = '/dashboard/simulador/hr_manager/mesa';

/**
 * Convite para o piloto, retomada ou resumo do que a pessoa achou.
 * `onlyIfDone`: no perfil, só aparece depois de concluído.
 */
const WorkdayCard = ({ userId, onlyIfDone = false }: { userId: string; onlyIfDone?: boolean }) => {
  const experience = loadExperience(userId);
  const inProgress = !experience && !!loadWorkday(userId);
  if (onlyIfDone && !experience) return null;

  const liked = experience ? ACTIVITIES.filter((a) => experience.feelings[a.id] === 'gostei').map((a) => a.label.toLowerCase()) : [];
  const text = experience
    ? liked.length ? `Você gostou de ${liked.join(', ')}.` : 'Você concluiu o dia e registrou o que achou.'
    : 'Receba mensagens, analise quatro currículos, lide com um imprevisto e defenda sua escolha. Cerca de 15 minutos.';

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-xl"><BriefcaseBusiness className="h-6 w-6 shrink-0 text-primary dark:text-violet-300" aria-hidden="true" /> {experience ? 'Você viveu um dia em RH' : 'Novo: trabalhe um dia em RH'}</CardTitle>
        <CardDescription className="text-base">{text}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild className="min-h-11" variant={experience ? 'outline' : 'default'}>
          <Link to={WORKDAY_ROUTE}>{experience ? 'Ver meu resumo' : inProgress ? 'Continuar de onde parei' : 'Começar o dia'} <ArrowRight aria-hidden="true" /></Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default WorkdayCard;
