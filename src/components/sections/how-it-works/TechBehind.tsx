
import { BrainCircuit, Dna, ShieldCheck } from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "Inteligência Artificial Avançada",
    description: "Utilizamos algoritmos de machine learning para analisar suas respostas e identificar padrões complexos que conectam seus interesses a carreiras de sucesso."
  },
  {
    icon: Dna,
    title: "Baseado em Psicometria",
    description: "Nosso teste é fundamentado em teorias psicométricas validadas, como a Teoria das Inteligências Múltiplas e o Modelo RIASEC de Holland, garantindo resultados precisos."
  },
  {
    icon: ShieldCheck,
    title: "Validação por Especialistas",
    description: "Psicólogos e especialistas em carreira revisam e aprimoram constantemente nosso teste e nossos algoritmos para garantir a máxima relevância e confiabilidade."
  },
];

const TechBehind = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">A Ciência por Trás da Clareza</h2>
          <p className="text-muted-foreground mt-4 text-lg">Combinamos tecnologia de ponta e ciência psicológica para oferecer uma análise vocacional que você pode confiar.</p>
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
