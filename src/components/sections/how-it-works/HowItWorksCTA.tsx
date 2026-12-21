
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const HowItWorksCTA = () => {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-8 md:p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Comece pelo Teste</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            São 21 perguntas, sem cadastro, e você vê o resultado na hora.
          </p>
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 h-auto min-h-12 whitespace-normal px-6 py-3 text-lg md:px-8">
            <Link to="/teste">
              Começar meu teste
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksCTA;
