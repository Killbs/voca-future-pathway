
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PurposeCTA = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-300 via-green-300 to-blue-300 bg-clip-text text-transparent">
          Pronto para descobrir quem você realmente é?
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-lg text-muted-foreground">
          Sua jornada de autoconhecimento está a um clique de distância.
        </p>
        <Button asChild size="lg" className="mt-8 glowing-btn">
          <Link to="/teste">
            <span className="glowing-btn-inner"></span>
            <span>Iniciar minha Jornada de Propósito</span>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default PurposeCTA;
