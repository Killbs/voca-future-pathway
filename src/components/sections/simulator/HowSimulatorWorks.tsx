
import { isDemoMode } from "@/demo/demoMode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Bot, CheckCircle, BrainCircuit } from "lucide-react";

const steps = [
  {
    icon: <Briefcase className="h-8 w-8 text-primary" />,
    title: "1. Escolha a profissão",
    description: "Escolha entre as simulações disponíveis aquela que mais desperta sua curiosidade.",
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: "2. A IA gera desafios",
    description: `Nossa IA cria um dia de trabalho simulado com dilemas, tarefas e rotinas realistas daquela carreira.${isDemoMode ? " Nesta demonstração, as cenas são roteiros prontos." : ""}`,
  },
  {
    icon: <BrainCircuit className="h-8 w-8 text-primary" />,
    title: "3. Tome suas decisões",
    description: "Enfrente os desafios, tome decisões e veja o impacto das suas escolhas no seu dia de trabalho virtual.",
  },
  {
    icon: <CheckCircle className="h-8 w-8 text-primary" />,
    title: "4. Descubra seu match",
    description: "Receba um feedback detalhado sobre seu desempenho e descubra se a profissão combina com você.",
  },
];

const HowSimulatorWorks = () => {
  return (
    <section className="py-20 md:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Como funciona? É simples como jogar.</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">Em apenas quatro passos, você vive uma experiência imersiva e descobre seu futuro profissional.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Card key={step.title} className="text-center hover:shadow-lg hover:-translate-y-2 transition-all duration-300 animate-fade-in" style={{ animationDelay: `${index * 150}ms` }}>
              <CardHeader className="items-center">
                <div className="bg-primary/10 p-4 rounded-full mb-4">
                  {step.icon}
                </div>
                <CardTitle>{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowSimulatorWorks;
