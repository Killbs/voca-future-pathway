
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const SimulatorCTA = () => {
  return (
    <section className="py-20 md:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="bg-gradient-to-r from-primary to-purple-600 text-primary-foreground rounded-lg p-10 md:p-16 text-center shadow-2xl shadow-primary/20">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Pronto para dar o play na sua carreira?</h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto opacity-90">Sua jornada de autoconhecimento profissional começa com um clique. A melhor forma de conhecer o futuro é experimentando.</p>
          <div className="mt-8">
            <Button size="lg" variant="secondary" asChild className="transform hover:scale-105 transition-transform shadow-lg">
              <Link to="/login">
                Fazer login para simular
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SimulatorCTA;
