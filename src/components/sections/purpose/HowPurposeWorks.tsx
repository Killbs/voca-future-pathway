
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Target, Map } from "lucide-react";

const steps = [
  {
    icon: <Lightbulb className="h-10 w-10 text-blue-400" />,
    title: "1. Reflexão Guiada",
    description: "A IA faz perguntas sobre sua vida, sonhos, valores e o que te move.",
  },
  {
    icon: <Target className="h-10 w-10 text-green-400" />,
    title: "2. Análise Inteligente",
    description: "Com suas respostas, a IA mapeia seus principais valores, estilo de vida desejado e seu perfil motivacional.",
  },
  {
    icon: <Map className="h-10 w-10 text-purple-400" />,
    title: "3. Descubra Seu Propósito",
    description: "Você recebe um mapa visual com seus pilares de propósito, recomendações de carreiras, trilhas e áreas que se conectam com quem você é.",
  },
];

const HowPurposeWorks = () => {
  return (
    <section id="how-it-works" className="py-20 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Como Funciona – Entenda o Processo</h2>
          <p className="mt-2 text-lg text-muted-foreground">Uma jornada de autoconhecimento em 3 passos simples.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <Card key={index} className="bg-card border-border/50 text-center flex flex-col items-center p-6">
              <CardHeader>
                {step.icon}
                <CardTitle className="mt-4">{step.title}</CardTitle>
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

export default HowPurposeWorks;
