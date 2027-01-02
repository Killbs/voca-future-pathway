import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import WorkdayGrid from '@/components/workday/WorkdayGrid';
import { coverage } from '@/data/coverage';
import { useAuth } from '@/hooks/useAuth';

interface WorkdayShowcaseProps {
  id?: string;
  /** Na página do Simulador, explica como começar; na inicial, leva até ela. */
  onSimulatorPage?: boolean;
}

/** Destaque das simulações no formato atualizado, na área pública. */
const WorkdayShowcase = ({ id, onSimulatorPage = false }: WorkdayShowcaseProps) => {
  const { user } = useAuth();
  return (
    <section id={id} aria-labelledby="formato-atualizado" className="scroll-mt-20 bg-primary/5 py-16 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <h2 id="formato-atualizado" className="text-3xl font-bold md:text-4xl">{onSimulatorPage ? 'Escolha sua primeira simulação' : 'Quatro profissões para viver por dentro'}</h2>
          <p className="mt-4 text-lg text-muted-foreground">RH, Dev de Software, Advocacia e Marketing já estão no formato atualizado: você conversa com colegas, analisa documentos, decide, recebe devolutiva e corrige textos feitos por IA.</p>
          {onSimulatorPage && (
            <p className="mt-4 text-muted-foreground">Outras {coverage.simulations - coverage.updated} simulações estão disponíveis na versão em texto. Crie sua conta grátis para começar. Menores de 18 anos precisam da autorização do responsável.</p>
          )}
        </div>
        <WorkdayGrid userId={user?.id} />
        {!onSimulatorPage && (
          <div className="mt-8 text-center">
            <Button asChild variant="outline" className="min-h-11"><Link to="/simulador">Conhecer o simulador</Link></Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default WorkdayShowcase;
