
import { Rocket, BrainCircuit, Target, Briefcase, Users, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const benefits = [
  { icon: Rocket, title: "Teste Vocacional Avançado", description: "Descubra sua paixão com nosso teste baseado em IA que entende você de verdade." },
  { icon: BrainCircuit, title: "Persona Profissional", description: "Crie um perfil dinâmico que destaca seu potencial único para o mercado de trabalho." },
  { icon: Target, title: "Trilhas Personalizadas", description: "Receba um roteiro de estudos e projetos práticos focado na carreira dos seus sonhos." },
  { icon: Briefcase, title: "Vagas que dão match", description: "Conectamos você a vagas de estágio e emprego que combinam com seu perfil." },
  { icon: Users, title: "Comunidades", description: "Faça networking com gente da sua área e construa uma rede de contatos valiosa." },
  { icon: Sparkles, title: "Mentorias Exclusivas", description: "Acelere seu desenvolvimento com a ajuda de mentores experientes do mercado." },
];

const Benefits = () => {
  return (
    <section id="benefits" className="relative overflow-hidden py-20 md:py-28 bg-background">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(138,43,226,0.07),transparent_70%)]"></div>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Uma plataforma, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">todos os caminhos</span></h2>
          <p className="text-muted-foreground mt-4 text-lg">Nós vamos além do teste vocacional. Oferecemos um ecossistema completo para decolar sua carreira.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 p-1 rounded-lg hover:shadow-xl hover:shadow-primary/10 transition-shadow duration-300">
              <Card className="bg-background border-0 h-full p-6 text-center flex flex-col items-center">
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
