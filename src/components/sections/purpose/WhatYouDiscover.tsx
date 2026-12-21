
import { Target, Heart, Compass, Lightbulb } from "lucide-react";

const discoveries = [
  {
    icon: <Target className="h-8 w-8 text-emerald-700 dark:text-emerald-400" />,
    title: "Sua motivação",
    description: "O que costuma te mover nas escolhas de estudo e trabalho.",
  },
  {
    icon: <Heart className="h-8 w-8 text-rose-700 dark:text-rose-400" />,
    title: "Suas competências",
    description: "Os pontos fortes que aparecem com mais frequência no seu perfil.",
  },
  {
    icon: <Compass className="h-8 w-8 text-primary" />,
    title: "Seu estilo de trabalho",
    description: "Mais autonomia ou mais estrutura, sozinho ou em equipe.",
  },
  {
    icon: <Lightbulb className="h-8 w-8 text-amber-700 dark:text-amber-400" />,
    title: "Áreas de afinidade",
    description: "Um ponto de partida para pesquisar carreiras.",
  },
];

const WhatYouDiscover = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">O Que Você Vai Descobrir</h2>
          <p className="mt-2 text-lg text-muted-foreground">Clareza para tomar decisões com mais confiança.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {discoveries.map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className="bg-secondary p-3 rounded-full">{item.icon}</div>
              <div>
                <h3 className="text-xl font-semibold">{item.title}</h3>
                <p className="mt-1 text-muted-foreground">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhatYouDiscover;
