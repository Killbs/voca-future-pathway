
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative isolate h-screen flex items-center justify-center text-center text-white overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(circle 45vmax at 15% 20%, hsl(var(--flourish) / 0.7), transparent 70%),
            radial-gradient(circle 50vmax at 85% 15%, hsl(var(--primary) / 0.8), transparent 70%),
            radial-gradient(circle 55vmax at 65% 92%, hsl(var(--primary) / 0.85), transparent 70%),
            radial-gradient(circle 40vmax at 25% 78%, hsl(var(--flourish) / 0.4), transparent 70%),
            linear-gradient(155deg, hsl(265 48% 26%), hsl(268 60% 11%))
          `,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/45"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        {/* Hero é sempre escura: usa só a versão do logo com texto branco. */}
        <img
          src={`${import.meta.env.BASE_URL}logo-seu-futuro-dark.png`}
          alt="Seu Futuro"
          className="mx-auto mb-8 md:mb-10 h-16 md:h-24 w-auto animate-[fade-in-up_0.4s] drop-shadow-lg"
        />
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s] drop-shadow-lg">
          Sua jornada, suas regras.
          <br />
          <span className="brand-gradient-text">Descubra seu futuro.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-200 mb-8 animate-[fade-in-up_0.7s] drop-shadow-md">
          Para quem está escolhendo a profissão, repensando o curso ou mudando de carreira. Comece pelo teste gratuito, sem cadastro.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fade-in-up_0.9s]">
          <Link to="/teste" className="glowing-btn">
            <span>Começar meu teste</span>
            <div className="glowing-btn-inner"></div>
          </Link>
          <Button asChild size="lg" variant="outline" className="text-lg py-6 px-8 bg-transparent border-white text-white hover:bg-white hover:text-black">
            <Link to="/como-funciona">Ver como funciona</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
