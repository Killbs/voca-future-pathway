
import { Rocket, BrainCircuit, Target, Briefcase, Users, Sparkles, BarChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const detailedBenefits = [
  { 
    icon: Rocket, 
    title: "Teste Vocacional",
    description: "São 21 perguntas baseadas no Eneagrama sobre suas motivações e seu jeito de trabalhar. O resultado mostra sua persona e áreas de afinidade." 
  },
  { 
    icon: BrainCircuit, 
    title: "Construção da sua Persona Profissional",
    description: "Vá além do currículo. Criamos um perfil dinâmico que destaca suas competências, estilo de trabalho e potencial, tornando você mais atraente para o mercado."
  },
  { 
    icon: Target, 
    title: "Caminhos de Formação",
    description: "Veja carreiras ligadas ao seu perfil e sugestões de formação para cada uma. Roteiros de estudo completos chegam em breve."
  },
  { 
    icon: Briefcase, 
    title: "Vagas e Oportunidades Alinhadas",
    description: "Em breve: vagas de estágio, trainee e emprego alinhadas à sua persona e aos seus objetivos."
  },
  { 
    icon: Users, 
    title: "Networking com Comunidades Profissionais",
    description: "Em breve: comunidades por área de interesse para trocar experiências e tirar dúvidas."
  },
  { 
    icon: Sparkles, 
    title: "Sessões de Mentoria e Coaching",
    description: "Em breve: conversas com profissionais experientes para refinar suas metas."
  },
  { 
    icon: BarChart, 
    title: "Relatórios Detalhados e Insights",
    description: "Acompanhe seu progresso com relatórios detalhados, entenda seus pontos fortes e áreas a desenvolver, e tome decisões mais inteligentes sobre seu futuro."
  },
];

const DetailedBenefits = () => {
  return (
    <section id="detailed-benefits" className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Cada ferramenta, um passo à frente.</h2>
          <p className="text-muted-foreground mt-4 text-lg">Oferecemos um arsenal completo para você não apenas encontrar sua vocação, mas prosperar nela.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {detailedBenefits.map((benefit, index) => (
            <Card key={index} className="bg-secondary border-border hover:border-primary transition-colors duration-300 flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <benefit.icon className="h-8 w-8 text-primary shrink-0" />
                  <CardTitle>{benefit.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="flex-grow">
                <CardDescription>{benefit.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DetailedBenefits;
