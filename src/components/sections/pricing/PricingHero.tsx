
import { Badge } from "@/components/ui/badge";

const PricingHero = () => {
  return (
    <section className="dark hero-surface relative isolate pt-32 pb-20 md:pt-48 md:pb-24 text-center">
      <div className="container mx-auto px-4 md:px-6">
        <Badge variant="outline" className="mb-4">Planos Flexíveis</Badge>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Escolha o plano ideal para <span className="brand-gradient-text">sua jornada</span>
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Comece gratuitamente e evolua no seu ritmo. Temos a solução perfeita para cada etapa do seu desenvolvimento profissional.
        </p>
      </div>
    </section>
  );
};

export default PricingHero;
