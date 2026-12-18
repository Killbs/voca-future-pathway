
import { Button } from "@/components/ui/button";
import { Gamepad2 } from "lucide-react";

const SimulatorHero = () => {
  return (
    <section className="relative bg-gradient-to-b from-primary/5 to-transparent py-20 md:py-32 overflow-hidden">
      <div className="container mx-auto text-center px-4 md:px-6">
        <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-secondary/10 rounded-full blur-3xl opacity-50"></div>
        
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter brand-gradient-text animate-fade-in">
            Viva um dia na profissão dos seus sonhos.
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground animate-fade-in" style={{ animationDelay: '200ms' }}>
            Com o Career Simulator, você experimenta a rotina, os desafios e as conquistas de diversas carreiras antes de tomar a sua decisão.
          </p>
          <div className="mt-8 flex justify-center animate-fade-in" style={{ animationDelay: '400ms' }}>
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
          </div>
        </div>
      </div>
    </section>
  );
};

export default SimulatorHero;
