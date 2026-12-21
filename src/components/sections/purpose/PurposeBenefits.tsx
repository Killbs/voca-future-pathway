
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Mountain, Heart, Compass, Lightbulb } from "lucide-react";

const benefits = [
  {
    icon: <Mountain className="h-8 w-8 text-primary" />,
    title: "Mais clareza",
    description: "Coloque em palavras o que pesa na sua decisão.",
  },
  {
    icon: <Heart className="h-8 w-8 text-emerald-700 dark:text-emerald-400" />,
    title: "Critérios para comparar",
    description: "Compare opções a partir do que importa para você.",
  },
  {
    icon: <Compass className="h-8 w-8 text-primary" />,
    title: "Menos pressão",
    description: "Não existe um único caminho certo, e mudar de ideia faz parte.",
  },
  {
    icon: <Lightbulb className="h-8 w-8 text-amber-700 dark:text-amber-400" />,
    title: "Assunto para conversar",
    description: "Um bom começo de conversa com família, professores ou um orientador profissional.",
  },
];

const PurposeBenefits = () => {
  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Como isso ajuda na sua decisão</h2>
          <p className="mt-2 text-lg text-muted-foreground">O teste não decide por você, mas ajuda a pensar.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {benefits.map((benefit) => (
            <Card key={benefit.title} className="bg-card border-border/50">
              <CardHeader className="flex flex-row items-center gap-4">
                {benefit.icon}
                <CardTitle>{benefit.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PurposeBenefits;
