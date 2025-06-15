
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Mountain, Heart, Compass, Lightbulb } from "lucide-react";

const benefits = [
  {
    icon: <Mountain className="h-8 w-8 text-blue-400" />,
    title: "Clareza sobre seu futuro",
    description: "Tenha um mapa claro dos seus próximos passos, alinhado com quem você é.",
  },
  {
    icon: <Heart className="h-8 w-8 text-green-400" />,
    title: "Escolhas de carreira mais alinhadas com quem você é",
    description: "Tome decisões profissionais com mais segurança e satisfação pessoal.",
  },
  {
    icon: <Compass className="h-8 w-8 text-purple-400" />,
    title: "Redução de ansiedade, medo e incerteza",
    description: "Diminua o medo do futuro e a pressão de ter que escolher o caminho 'certo'.",
  },
  {
    icon: <Lightbulb className="h-8 w-8 text-amber-400" />,
    title: "Jornada mais leve, motivadora e com significado",
    description: "Sinta-se com mais energia e significado ao trilhar um caminho que faz sentido para você.",
  },
];

const PurposeBenefits = () => {
  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Benefícios de Usar a IA de Propósito</h2>
          <p className="mt-2 text-lg text-muted-foreground">Uma vida com mais significado começa aqui.</p>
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
