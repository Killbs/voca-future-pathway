import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const AREAS = {
  vagas: {
    title: 'Vagas',
    lead: 'Vagas de estágio e emprego ligadas às carreiras que você está explorando.',
    planned: ['Vagas reais, com a fonte e a data', 'Filtro por carreira, cidade e tipo de trabalho', 'O que você já tem e o que falta para cada vaga'],
    meanwhile: 'Enquanto isso, veja quanto cada carreira paga na contratação e comece um plano.',
    action: { label: 'Ver carreiras', to: '/dashboard/carreiras' },
  },
  mentorias: {
    title: 'Mentorias',
    lead: 'Conversas on-line com quem trabalha na área que te interessa.',
    planned: ['Profissionais reais, conferidos por nós', 'Horário marcado por aqui', 'Para menores, só com autorização do responsável'],
    meanwhile: 'Enquanto isso, viva um dia de trabalho e descubra o que perguntar a alguém da área.',
    action: { label: 'Abrir o simulador', to: '/dashboard/simulador' },
  },
} as const;

/** Área planejada. Sem vaga nem mentor de exemplo: só entra aqui o que for real. */
const PlannedPage = ({ area }: { area: keyof typeof AREAS }) => {
  const { title, lead, planned, meanwhile, action } = AREAS[area];
  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <header>
          <Badge variant="secondary" className="mb-3">Em breve</Badge>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{lead}</p>
        </header>
        <section aria-labelledby="planejado">
          <h2 id="planejado" className="mb-3 text-xl font-semibold">O que estamos planejando</h2>
          <ul className="list-disc space-y-2 pl-5">{planned.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
          <p>{meanwhile}</p>
          <Button asChild className="min-h-11"><Link to={action.to}>{action.label} <ArrowRight aria-hidden="true" /></Link></Button>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default PlannedPage;
