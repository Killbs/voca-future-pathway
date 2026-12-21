
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const BenefitsHero = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 text-center">
      <div className="absolute inset-0 -z-10 bg-grid-white/[0.05]"></div>
      <div className="absolute top-0 left-0 right-0 h-[400px] bg-gradient-to-b from-primary/10 via-transparent to-transparent -z-10"></div>
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Uma transformação <span className="brand-gradient-text">completa</span>
          <br />
          para sua carreira.
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Descubra como nossa plataforma vai além do teste vocacional, oferecendo um ecossistema de ferramentas e suporte para cada passo da sua jornada profissional.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fade-in-up_0.9s]">
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg py-6 px-8" asChild><Link to="/teste">Fazer meu teste gratuito</Link></Button>
        </div>
      </div>
    </section>
  );
};

export default BenefitsHero;
