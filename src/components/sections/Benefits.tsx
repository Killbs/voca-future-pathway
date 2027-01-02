
import { coverage } from "@/data/coverage";
import { Rocket, BrainCircuit, Gamepad2, Briefcase, Users, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const benefits = [
  { icon: Rocket, title: "Teste Vocacional", description: "Entenda o que te motiva e que áreas combinam com você, com um teste baseado no Eneagrama." },
  { icon: BrainCircuit, title: "Persona Profissional", description: "Veja competências, estilo de trabalho e carreiras ligadas às suas respostas." },
  { icon: Gamepad2, title: "Um dia na profissão", description: `Experimente uma das ${coverage.simulations} simulações de trabalho antes de decidir. Quatro já estão no formato atualizado.` },
  { icon: Briefcase, title: "Vagas que dão match", description: "Em breve: vagas de estágio e emprego que combinam com seu perfil." },
  { icon: Users, title: "Comunidades", description: "Em breve: um espaço para trocar experiências com pessoas da sua área." },
  { icon: Sparkles, title: "Mentorias", description: "Em breve: conversas com quem já vive a profissão." },
];

const Benefits = () => {
  return (
    <section id="benefits" className="relative overflow-hidden py-20 md:py-28 bg-background">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.07),transparent_70%)]"></div>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Uma plataforma, <span className="brand-gradient-text">todos os caminhos</span></h2>
          <p className="text-muted-foreground mt-4 text-lg">Descubra seu perfil, experimente a profissão e decida com mais clareza.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-gradient-to-br from-primary/10 to-[hsl(var(--flourish))]/10 p-1 rounded-lg hover:shadow-xl hover:shadow-primary/10 transition-shadow duration-300">
              <Card className="bg-card border-0 h-full p-6 text-center flex flex-col items-center">
                <div className="bg-primary/10 rounded-full p-4 mb-4 inline-flex">
                  <benefit.icon className="h-8 w-8 text-primary" />
                </div>
                <CardHeader className="p-0 mb-2">
                  <CardTitle>{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <CardDescription>{benefit.description}</CardDescription>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;
