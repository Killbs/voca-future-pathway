
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, LineChart, Target, UserCircle } from "lucide-react";

const results = [
  {
    icon: UserCircle,
    title: "Persona Profissional",
    description: "Sua persona profissional, com competências e estilo de trabalho ligados às suas motivações."
  },
  {
    icon: Target,
    title: "Áreas de Afinidade",
    description: "Áreas de afinidade com o seu perfil. Com a conta, estimativas de salário e tendências para as profissões já cobertas."
  },
  {
    icon: LineChart,
    title: "Caminhos de Formação",
    description: "Com a conta, sugestões de formação para as carreiras ligadas ao seu perfil."
  },
  {
    icon: CheckCircle2,
    title: "Simulação de Carreira",
    description: "Com a conta, simulações de um dia de trabalho para testar a profissão antes de decidir."
  }
];

const ExpectedResults = () => {
  return (
    <section className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">O Que Você Vai Receber</h2>
          <p className="text-muted-foreground mt-4 text-lg">Um ponto de partida para pesquisar e comparar carreiras.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {results.map((result, index) => (
            <Card key={index} className="bg-card border-border hover:border-primary transition-colors">
              <CardHeader className="flex flex-row items-center gap-4 pb-4">
                <div className="bg-primary/10 text-primary rounded-lg p-3">
                  <result.icon className="h-6 w-6" />
                </div>
                <CardTitle>{result.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{result.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExpectedResults;
