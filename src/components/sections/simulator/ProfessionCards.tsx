
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Palette, Stethoscope, Code, ArrowRight, Lock } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

interface Profession {
  icon: React.ReactElement;
  title: string;
  description: string;
  actionText: string;
}

const professionsData: Profession[] = [
  {
    icon: <Palette className="h-10 w-10 text-purple-500" />,
    title: "Viva como um Designer",
    description: "Resolva problemas de usabilidade, crie interfaces incríveis e colabore em um time de produto.",
    actionText: "Simular dia de Designer",
  },
  {
    icon: <Stethoscope className="h-10 w-10 text-blue-500" />,
    title: "Experimente ser Médico(a)",
    description: "Diagnostique pacientes, interprete exames e tome decisões cruciais para salvar vidas em um hospital.",
    actionText: "Simular dia de Médico(a)",
  },
  {
    icon: <Code className="h-10 w-10 text-green-500" />,
    title: "Teste a vida de Engenheiro(a)",
    description: "Desenvolva um novo app, corrija bugs críticos e participe de uma sprint com sua equipe de devs.",
    actionText: "Simular dia de Dev",
  },
];

interface ProfessionCardsProps {
  isPreview?: boolean;
}

const ProfessionCards = ({ isPreview = false }: ProfessionCardsProps) => {
  const professions = isPreview ? professionsData.slice(0, 3) : professionsData;

  const ActionButton = ({ profession }: { profession: Profession }) => {
    if (isPreview) {
      return (
        <Button variant="outline" className="w-full mt-4 group" asChild>
          <Link to="/login">
            <Lock className="mr-2 h-4 w-4" />
            {profession.actionText}
          </Link>
        </Button>
      );
    }
    return (
      <Button variant="outline" className="w-full mt-4 group">
        {profession.actionText}
        <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
      </Button>
    );
  };

  return (
    <section id="profissoes" className="py-20 md:py-24 bg-primary/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Escolha sua primeira simulação</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
            {isPreview
              ? "Experimente uma prévia de algumas carreiras. Faça login para desbloquear todas e começar sua jornada!"
              : "Cada simulação é uma porta de entrada para uma nova realidade profissional. Qual você vai abrir primeiro?"}
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {professions.map((profession, index) => (
            <Card key={profession.title} className="flex flex-col animate-fade-in" style={{ animationDelay: `${index * 150}ms` }}>
              <CardHeader className="items-center text-center">
                <div className="bg-muted p-4 rounded-full mb-4">
                  {profession.icon}
                </div>
                <CardTitle className="text-2xl">{profession.title}</CardTitle>
                <CardDescription className="text-base pt-2">{profession.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow flex items-end justify-center">
                <ActionButton profession={profession} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProfessionCards;
