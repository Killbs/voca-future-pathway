
import { PencilRuler, Bot, Handshake, AreaChart } from "lucide-react";

const steps = [
  {
    icon: PencilRuler,
    title: "Cadastre-se e Faça o Teste",
    description: "Responda nosso teste vocacional inteligente e rápido. Leva só alguns minutos!"
  },
  {
    icon: Bot,
    title: "Receba sua Análise",
    description: "Receba seu perfil e sua persona profissional, com insights sobre suas aptidões."
  },
  {
    icon: AreaChart,
    title: "Explore suas Trilhas",
    description: "Acesse recomendações de cursos, trilhas, carreiras e vagas de emprego ideais para você."
  },
  {
    icon: Handshake,
    title: "Acelere sua Jornada",
    description: "Conte com mentores e a comunidade para tirar dúvidas e acelerar seu desenvolvimento."
  }
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Simples, rápido e poderoso.</h2>
          <p className="text-muted-foreground mt-4 text-lg">Siga estes passos e transforme sua dúvida em direção.</p>
        </div>
        <div className="relative">
            <div className="absolute left-1/2 top-12 bottom-12 w-0.5 bg-border -translate-x-1/2 hidden md:block"></div>
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-16">
            {steps.map((step, index) => (
                <div key={index} className={`flex items-start gap-6 ${index % 2 !== 0 ? 'md:flex-row-reverse md:text-right' : ''}`}>
                <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full h-16 w-16 flex items-center justify-center">
                    <step.icon className="h-8 w-8" />
                </div>
                <div>
                    <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                    <p className="text-muted-foreground">{step.description}</p>
                </div>
                </div>
            ))}
            </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
