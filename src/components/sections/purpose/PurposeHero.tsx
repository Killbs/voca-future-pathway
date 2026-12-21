
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PurposeHero = () => {
  return (
    <section className="dark hero-surface relative flex min-h-[70svh] items-center justify-center pb-16 pt-28 text-center">
      <div className="container px-4 md:px-6 animate-fade-in">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight brand-gradient-text">
          Entenda o que te motiva.
          <br />
          Escolha com mais clareza.
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
          Em dúvida entre continuar, mudar de curso ou recomeçar? O teste ajuda você a refletir sobre motivações, receios e jeito de trabalhar.
        </p>
        <Button asChild size="lg" className="mt-8 h-auto min-h-12 px-8 py-3 text-lg">
          <Link to="/teste">
            Fazer meu teste gratuito
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default PurposeHero;
