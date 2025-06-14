
import { Rocket, BrainCircuit, Target, Briefcase, Users, Sparkles, BarChart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const detailedBenefits = [
  { 
    icon: Rocket, 
    title: "Teste Vocacional Avançado",
    description: "Nosso teste utiliza algoritmos de IA para analisar suas paixões, habilidades e personalidade, fornecendo um relatório completo com as carreiras mais compatíveis." 
  },
  { 
    icon: BrainCircuit, 
    title: "Construção da sua Persona Profissional",
    description: "Vá além do currículo. Criamos um perfil dinâmico que destaca suas competências, estilo de trabalho e potencial, tornando você mais atraente para o mercado."
  },
  { 
    icon: Target, 
    title: "Trilhas de Aprendizagem Personalizadas",
    description: "Com base no seu perfil, criamos um roteiro de estudos com cursos, livros e projetos práticos para você desenvolver as habilidades necessárias para a carreira dos seus sonhos."
  },
  { 
    icon: Briefcase, 
    title: "Vagas e Oportunidades Alinhadas",
    description: "Conectamos você a vagas de estágio, trainee e emprego que combinam perfeitamente com sua persona profissional e seus objetivos de carreira."
  },
  { 
    icon: Users, 
    title: "Networking com Comunidades Profissionais",
    description: "Participe de comunidades exclusivas da sua área de interesse, troque experiências, tire dúvidas e construa uma rede de contatos valiosa desde o início."
  },
  { 
    icon: Sparkles, 
    title: "Sessões de Mentoria e Coaching",
    description: "Tenha acesso a mentores experientes e sessões de coaching para acelerar seu desenvolvimento, refinar suas metas e superar desafios na sua jornada."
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
