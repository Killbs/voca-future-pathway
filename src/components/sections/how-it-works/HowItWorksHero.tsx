
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const HowItWorksHero = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 text-center">
      <div className="absolute inset-0 -z-10 bg-grid-white/[0.05]"></div>
      <div className="absolute top-0 left-0 right-0 h-[400px] bg-gradient-to-b from-primary/10 via-transparent to-transparent -z-10"></div>
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Transforme sua dúvida em <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">direção</span>
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Nosso processo é desenhado para ser simples, rápido e revelador. Veja como damos clareza ao seu futuro profissional em apenas 4 passos.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fade-in-up_0.9s]">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-lg py-6 px-8">
            <Link to="/teste">Começar meu teste</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksHero;
