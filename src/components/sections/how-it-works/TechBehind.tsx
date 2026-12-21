
import { isDemoMode } from "@/demo/demoMode";
import { BrainCircuit, Dna, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "IA onde ela ajuda",
    description: `O resultado do teste vem de uma pontuação transparente das suas respostas. A IA entra no simulador de carreira, que cria cenas de um dia de trabalho.${isDemoMode ? " Nesta demonstração, as cenas são roteiros prontos." : ""}`
  },
  {
    icon: Dna,
    title: "Baseado no Eneagrama",
    description: "O teste usa os nove perfis do Eneagrama, uma ferramenta de autoconhecimento sobre motivações, medos e estilo de trabalho. Ele não tem evidência científica robusta para prever sucesso profissional."
  },
  {
    icon: ShieldCheck,
    title: "Ponto de partida, não veredito",
    description: "O resultado ajuda você a se conhecer e a pesquisar carreiras. Ele não substitui a orientação de um profissional nem define o que você deve seguir."
  },
];

const TechBehind = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Como Chegamos ao Resultado</h2>
          <p className="text-muted-foreground mt-4 text-lg">O que o teste faz, e o que ele não faz.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-card p-6 rounded-lg border border-border text-center flex flex-col items-center">
              <div className="bg-primary/10 text-primary rounded-full h-16 w-16 flex items-center justify-center mb-6">
                <feature.icon className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechBehind;
