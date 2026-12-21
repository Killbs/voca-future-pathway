
import { Button } from "@/components/ui/button";
import { scrollToSection } from "@/lib/scrollToSection";
import { Gamepad2, Play } from "lucide-react";

const SimulatorHero = () => {
  return (
    <section className="dark hero-surface relative pb-20 pt-32 md:pb-32 md:pt-48 overflow-hidden">
      <div className="container mx-auto text-center px-4 md:px-6">
        
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter brand-gradient-text animate-fade-in">
            Viva um dia na profissão dos seus sonhos.
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground animate-fade-in" style={{ animationDelay: '200ms' }}>
            Com o Career Simulator, você experimenta a rotina, os desafios e as conquistas de diversas carreiras antes de tomar a sua decisão.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row animate-fade-in" style={{ animationDelay: '400ms' }}>
            <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transform hover:scale-105 transition-transform">
              <a
                href="#profissoes"
                onClick={(event) => {
                  // Rolagem via JS: no build demo (HashRouter) um "#profissoes" no href viraria troca de rota.
                  event.preventDefault();
                  document.getElementById('profissoes')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <Gamepad2 className="mr-2 h-5 w-5" />
                Conheça as simulações
              </a>
            </Button>
            <Button size="lg" variant="outline" className="border-foreground/30 bg-transparent" onClick={() => scrollToSection("video")}>
              <Play className="mr-2 h-5 w-5" /> Ver em 50 segundos
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SimulatorHero;
