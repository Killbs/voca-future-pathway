
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, LineChart, Target, UserCircle } from "lucide-react";

const results = [
  {
    icon: UserCircle,
    title: "Perfil Vocacional Completo",
    description: "Uma análise profunda de seus interesses, habilidades, valores e tipo de personalidade profissional."
  },
  {
    icon: Target,
    title: "Carreiras Compatíveis",
    description: "Uma lista de profissões alinhadas ao seu perfil, com dados sobre mercado de trabalho e salários."
  },
  {
    icon: LineChart,
    title: "Trilhas de Desenvolvimento",
    description: "Recomendações personalizadas de cursos, livros e habilidades para você se preparar para o futuro."
  },
  {
    icon: CheckCircle2,
    title: "Plano de Ação",
    description: "Passos práticos e tangíveis para você começar a construir sua carreira dos sonhos imediatamente."
  }
];

const ExpectedResults = () => {
  return (
    <section className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">O Que Você Vai Receber</h2>
          <p className="text-muted-foreground mt-4 text-lg">Seu resultado é mais do que um simples relatório. É um mapa completo para o seu futuro profissional.</p>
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
