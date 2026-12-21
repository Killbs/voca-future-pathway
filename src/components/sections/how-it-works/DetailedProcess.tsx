
import { PencilRuler, Bot, Handshake, AreaChart } from "lucide-react";

const steps = [
  {
    icon: PencilRuler,
    title: "1. Faça o Teste",
    description: "São 21 perguntas: 12 de escolha e 9 afirmações rápidas, sobre motivações e jeito de trabalhar. Você responde no seu ritmo e não precisa de cadastro."
  },
  {
    icon: Bot,
    title: "2. Veja seu Resultado",
    description: "O resultado aparece na hora: sua persona profissional, com competências, estilo de trabalho e áreas de afinidade. Se houver empate entre dois perfis, você vê os dois."
  },
  {
    icon: AreaChart,
    title: "3. Salve e Explore Carreiras",
    description: "Com a conta gratuita, você salva o resultado, consulta estimativas de salário e tendências das profissões cobertas e simula um dia de trabalho."
  },
  {
    icon: Handshake,
    title: "4. Acelere sua Jornada Profissional",
    description: "Em breve: mentores experientes, comunidades e vagas para tirar dúvidas e dar os próximos passos."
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
