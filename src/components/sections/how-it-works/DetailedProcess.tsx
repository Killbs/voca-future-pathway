
import { PencilRuler, Bot, Handshake, AreaChart } from "lucide-react";

const steps = [
  {
    icon: PencilRuler,
    title: "1. Cadastre-se e Faça o Teste",
    description: "Responda nosso teste vocacional inteligente e rápido. Com perguntas baseadas em cenários reais, identificamos seus interesses, habilidades e valores. Leva só alguns minutos!"
  },
  {
    icon: Bot,
    title: "2. Receba sua Análise Detalhada",
    description: "Nossa IA processa suas respostas e gera um perfil vocacional completo. Você receberá sua persona profissional, com insights sobre suas aptidões, pontos fortes e áreas para desenvolvimento."
  },
  {
    icon: AreaChart,
    title: "3. Explore suas Trilhas de Carreira",
    description: "Acesse recomendações personalizadas de cursos, trilhas de conhecimento, carreiras e até vagas de emprego que são ideais para o seu perfil. Tudo organizado em um dashboard intuitivo."
  },
  {
    icon: Handshake,
    title: "4. Acelere sua Jornada Profissional",
    description: "Você não está sozinho. Conte com mentores experientes e uma comunidade de pessoas com perfis semelhantes para tirar dúvidas, fazer networking e acelerar seu desenvolvimento."
  }
];

const DetailedProcess = () => {
  return (
    <section id="detailed-process" className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">O Caminho Para Sua Vocação</h2>
          <p className="text-muted-foreground mt-4 text-lg">Um processo de 4 passos, desenhado para ser o seu guia definitivo.</p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
            {steps.map((step, index) => (
                <div key={index} className="bg-card p-6 rounded-lg border border-border flex flex-col items-start text-left gap-4 transition-transform hover:-translate-y-2">
                  <div className="flex-shrink-0 bg-primary text-primary-foreground rounded-full h-12 w-12 flex items-center justify-center">
                      <step.icon className="h-6 w-6" />
                  </div>
                  <div>
                      <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                      <p className="text-muted-foreground">{step.description}</p>
                  </div>
                </div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default DetailedProcess;
