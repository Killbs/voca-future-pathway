
import { Rocket, BrainCircuit, Target, Briefcase, Users, Sparkles, BarChart, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const benefits = [
  { icon: Rocket, title: "Teste Vocacional Avançado" },
  { icon: BrainCircuit, title: "Construção da sua Persona Profissional" },
  { icon: Target, title: "Trilhas de Aprendizagem Personalizadas" },
  { icon: Briefcase, title: "Vagas e Oportunidades Alinhadas" },
  { icon: Users, title: "Networking com Comunidades Profissionais" },
  { icon: Sparkles, title: "Sessões de Mentoria e Coaching" },
  { icon: BarChart, title: "Relatórios Detalhados e Insights" },
];

const Benefits = () => {
  return (
    <section id="benefits" className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Por que escolher nossa plataforma?</h2>
          <p className="text-muted-foreground mt-4 text-lg">Vamos além do teste vocacional, oferecendo um ecossistema completo para sua carreira.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => (
            <Card key={index} className="bg-secondary border-border hover:border-primary transition-colors duration-300">
              <CardHeader className="flex flex-row items-center gap-4">
                <benefit.icon className="h-8 w-8 text-primary" />
                <CardTitle>{benefit.title}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;
