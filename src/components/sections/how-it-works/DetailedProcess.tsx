
import { PencilRuler, Bot, Handshake, Gamepad2 } from "lucide-react";
import { SimulatorVideo } from "@/components/sections/simulator/SimulatorVideo";
import { coverage } from "@/data/coverage";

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
    icon: Gamepad2,
    title: "3. Salve e Experimente",
    description: `Com a conta gratuita, você guarda o resultado, vive um dia de trabalho em uma das ${coverage.simulations} simulações e consulta salário e tendências de ${coverage.market} profissões.`
  },
  {
    icon: Handshake,
    title: "4. Compare e Decida o Próximo Passo",
    description: "Junte o que o teste mostrou com o que você sentiu na simulação e veja o que vale pesquisar mais. Em breve, também com mentores, comunidades e vagas."
  }
];

const DetailedProcess = () => {
  return (
    <section id="detailed-process" className="py-20 md:py-28 bg-muted">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Do Teste à Experiência</h2>
          <p className="text-muted-foreground mt-4 text-lg">Você começa sem cadastro e avança até onde quiser.</p>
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
        <div className="mx-auto mt-16 max-w-3xl">
          <h3 className="mb-2 text-center text-2xl font-bold">Veja o passo 3 na prática</h3>
          <p className="mb-6 text-center text-muted-foreground">Como funciona o simulador, com o exemplo de um dia em RH.</p>
          <SimulatorVideo />
        </div>
      </div>
    </section>
  );
};

export default DetailedProcess;
