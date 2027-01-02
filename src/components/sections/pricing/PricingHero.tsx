
import { Badge } from "@/components/ui/badge";

const PricingHero = () => {
  return (
    <section className="dark hero-surface relative isolate pt-32 pb-20 md:pt-48 md:pb-24 text-center">
      <div className="container mx-auto px-4 md:px-6">
        <Badge variant="outline" className="mb-4">Planos</Badge>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Use tudo <span className="brand-gradient-text">de graça</span>
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Hoje existe só o plano gratuito, com tudo o que a plataforma já faz. Abaixo, você também vê o que planejamos cobrar no futuro.
        </p>
      </div>
    </section>
  );
};

export default PricingHero;
