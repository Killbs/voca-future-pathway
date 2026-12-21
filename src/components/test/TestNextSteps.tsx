import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

/** Próximo passo após o resultado do teste — visitante salva, logado explora. */
const TestNextSteps = ({ isAuthenticated }: { isAuthenticated: boolean }) => (
  <section aria-label="Próximos passos" className="rounded-lg border border-primary/20 bg-primary/5 p-5">
    <h3 className="text-lg font-semibold">{isAuthenticated ? 'E agora?' : 'Guarde seu resultado'}</h3>
    <p className="mt-1 text-sm text-muted-foreground">
      {isAuthenticated
        ? 'Veja as carreiras que combinam com você ou experimente um dia em uma delas.'
        : 'Crie sua conta grátis para salvar sua persona, ver carreiras e simular profissões.'}
    </p>
    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
      {isAuthenticated ? (
        <>
          <Button asChild>
            <Link to="/dashboard/relatorios">
              Ver carreiras para mim <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/dashboard/simulador">
              <Gamepad2 className="mr-2 h-4 w-4" /> Simular uma carreira
            </Link>
          </Button>
        </>
      ) : (
        <>
          <Button asChild>
            <Link to="/cadastro">
              Salvar meu resultado <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/login">Já tenho conta</Link>
          </Button>
        </>
      )}
    </div>
  </section>
);

export default TestNextSteps;
