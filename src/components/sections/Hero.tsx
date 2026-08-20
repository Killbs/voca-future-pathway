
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

      {/* Prévia da persona — substitui a foto de banco por um recorte real do produto */}
      <div className="hidden lg:flex absolute top-28 right-[8%] w-64 flex-col gap-3 rounded-xl bg-white/95 p-4 text-left text-foreground shadow-2xl animate-[fade-in-up_1s]">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-flourish" />
          <div className="flex-1">
            <p className="text-xs font-semibold">Sua persona</p>
            <div className="mt-1 h-1.5 w-full rounded-full bg-muted">
              <div className="h-full w-[70%] rounded-full bg-primary" />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">Analítico</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">Criativo</span>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">Comunicador</span>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s] drop-shadow-lg">
          Sua jornada, suas regras.
          <br />
          <span className="brand-gradient-text">Descubra seu futuro.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-200 mb-8 animate-[fade-in-up_0.7s] drop-shadow-md">
          A gente te ajuda a encontrar a carreira que é a sua cara. Sem complicação, direto ao ponto. Do seu jeito.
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
