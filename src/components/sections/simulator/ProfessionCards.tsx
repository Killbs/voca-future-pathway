import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Palette, Stethoscope, Code, ArrowRight, Lock, Briefcase, TrendingUp, Users, ClipboardList } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

export interface Profession {
  icon: React.ReactElement;
  title: string;
  description: string;
  actionText: string;
  tags: string[];
}

export const professionsData: Profession[] = [
  {
    icon: <Palette className="h-10 w-10 text-purple-500" />,
    title: "Viva como um Designer",
    description: "Resolva problemas de usabilidade, crie interfaces incríveis e colabore em um time de produto.",
    actionText: "Simular dia de Designer",
    tags: ["designer", "design gráfico", "ux design", "artes", "música", "escrita criativa"],
  },
  {
    icon: <Stethoscope className="h-10 w-10 text-blue-500" />,
    title: "Experimente ser Médico(a)",
    description: "Diagnostique pacientes, interprete exames e tome decisões cruciais para salvar vidas em um hospital.",
    actionText: "Simular dia de Médico(a)",
    tags: ["médico", "medicina", "enfermagem", "saúde", "psicologia", "terapia"],
  },
  {
    icon: <Code className="h-10 w-10 text-green-500" />,
    title: "Teste a vida de Engenheiro(a) de Software",
    description: "Desenvolva um novo app, corrija bugs críticos e participe de uma sprint com sua equipe de devs.",
    actionText: "Simular dia de Dev",
    tags: ["engenharia de processos", "engenheiro de software", "desenvolvimento de software", "programador", "dev", "ciência de dados", "análise de sistemas", "pesquisa"],
  },
  {
    icon: <Briefcase className="h-10 w-10 text-red-500" />,
    title: "Encare o dia de um(a) Advogado(a)",
    description: "Prepare argumentos, analise casos complexos e defenda seus clientes em um ambiente jurídico dinâmico.",
    actionText: "Simular dia de Advogado(a)",
    tags: ["advocacia", "direito", "advocacia de litígio", "compliance", "auditoria"],
  },
  {
    icon: <TrendingUp className="h-10 w-10 text-orange-500" />,
    title: "Assuma o controle como Empreendedor(a)",
    description: "Tome decisões estratégicas, negocie com investidores e lidere sua startup rumo ao sucesso no mercado.",
    actionText: "Simular dia de Empreendedor(a)",
    tags: ["empreendedorismo", "vendas", "marketing", "gestão executiva", "liderança executiva", "direção de vendas", "inovação de produtos"],
  },
  {
    icon: <Users className="h-10 w-10 text-cyan-500" />,
    title: "Transforme equipes como Gestor(a) de RH",
    description: "Conduza entrevistas, desenvolva talentos e crie um ambiente de trabalho positivo e produtivo.",
    actionText: "Simular dia de Gestor(a) de RH",
    tags: ["recursos humanos", "rh", "coaching", "mediação de conflitos", "psicologia", "terapia"],
  },
  {
    icon: <ClipboardList className="h-10 w-10 text-yellow-500" />,
    title: "Lidere projetos como Gerente",
    description: "Planeje, execute e monitore projetos complexos, garantindo a entrega no prazo e dentro do orçamento.",
    actionText: "Simular dia de Gerente de Projetos",
    tags: ["gestão de projetos", "gerente de projetos", "gestão de qualidade", "segurança da informação"],
  },
];

interface ProfessionCardsProps {
  isPreview?: boolean;
  professions?: Profession[];
  title?: string;
  description?: React.ReactNode;
}

const ProfessionCards = ({ isPreview = false, professions: professionsProp, title, description }: ProfessionCardsProps) => {
  const professionsToRender = professionsProp ?? (isPreview ? professionsData.slice(0, 3) : professionsData);

  const defaultTitle = "Escolha sua primeira simulação";
  const defaultDescription = isPreview
    ? "Experimente uma prévia de algumas carreiras. Faça login para desbloquear todas e começar sua jornada!"
    : "Cada simulação é uma porta de entrada para uma nova realidade profissional. Qual você vai abrir primeiro?";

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
    <section>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{title ?? defaultTitle}</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
            {description ?? defaultDescription}
          </p>
        </div>
        {professionsToRender.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {professionsToRender.map((profession, index) => (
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
        ) : (
          <div className="text-center text-muted-foreground bg-muted p-8 rounded-lg">
             <p className="font-semibold">Nenhuma simulação encontrada para seu perfil.</p>
             <p className="mt-2">Isso pode acontecer! Use o formulário ao lado para criar sua simulação ideal ou explore todas as opções abaixo.</p>
         </div>
        )}
      </div>
    </section>
  );
};

export default ProfessionCards;
