
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PurposeCTA = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 md:px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight brand-gradient-text">
          Pronto para entender o que te motiva?
        </h2>
        <p className="mt-4 max-w-xl mx-auto text-lg text-muted-foreground">
          Você vê o resultado na hora, sem criar conta.
        </p>
        <Button asChild size="lg" className="mt-8 glowing-btn">
          <Link to="/teste">
            <span className="glowing-btn-inner"></span>
            <span>Fazer meu teste gratuito</span>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default PurposeCTA;
