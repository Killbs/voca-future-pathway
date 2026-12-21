
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb, Target, Map } from "lucide-react";

const steps = [
  {
    icon: <Lightbulb className="h-10 w-10 text-primary" />,
    title: "1. Responda ao teste",
    description: "Responda 21 perguntas curtas sobre o que te move e como você gosta de trabalhar. Não precisa de cadastro.",
  },
  {
    icon: <Target className="h-10 w-10 text-emerald-700 dark:text-emerald-400" />,
    title: "2. Veja seu resultado",
    description: "Conheça sua persona profissional, com competências, estilo de trabalho e áreas de afinidade.",
  },
  {
    icon: <Map className="h-10 w-10 text-primary" />,
    title: "3. Compare com sua realidade",
    description: "Use o resultado para olhar seu curso ou trabalho atual: o que combina com você, o que incomoda e o que vale pesquisar melhor.",
  },
];

const HowPurposeWorks = () => {
  return (
    <section id="how-it-works" className="py-20 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Como Funciona – Entenda o Processo</h2>
          <p className="mt-2 text-lg text-muted-foreground">Autoconhecimento em 3 passos simples.</p>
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
