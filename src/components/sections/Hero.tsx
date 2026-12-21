
import { Button } from "@/components/ui/button";
import Logo from "@/components/brand/Logo";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="dark hero-surface relative isolate flex min-h-svh items-center justify-center overflow-hidden pb-16 pt-28 text-center">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <Logo className="mb-8 h-16 animate-[fade-in-up_0.4s] md:mb-10 md:h-24" />
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Sua jornada, suas regras.
          <br />
          <span className="brand-gradient-text">Descubra seu futuro.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Para quem está escolhendo a profissão, repensando o curso ou mudando de carreira. Comece pelo teste gratuito, sem cadastro.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fade-in-up_0.9s]">
          <Button asChild size="lg" className="h-auto min-h-12 px-8 py-3 text-lg">
            <Link to="/teste">Começar meu teste</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-auto min-h-12 border-foreground/30 bg-transparent px-8 py-3 text-lg">
            <Link to="/como-funciona">Ver como funciona</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
