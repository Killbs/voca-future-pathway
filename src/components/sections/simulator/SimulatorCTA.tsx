
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const SimulatorCTA = () => {
  const { isAuthenticated } = useAuth();
  return (
    <section className="py-20 md:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="dark hero-surface rounded-lg p-8 text-center md:p-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Pronto para dar o play na sua carreira?</h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto text-muted-foreground">Sua jornada de autoconhecimento profissional começa com um clique. A melhor forma de conhecer o futuro é experimentando.</p>
          <div className="mt-8">
            <Button size="lg" asChild className="h-auto min-h-12 whitespace-normal">
              <Link to={isAuthenticated ? "/dashboard/simulador" : "/cadastro"}>
                {isAuthenticated ? "Ir para o simulador" : "Criar conta grátis para simular"}
              </Link>
            </Button>
            {!isAuthenticated && (
              <p className="mt-4 text-sm">
                Já tem conta?{" "}
                <Link to="/login" className="underline underline-offset-2">Entrar</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SimulatorCTA;
