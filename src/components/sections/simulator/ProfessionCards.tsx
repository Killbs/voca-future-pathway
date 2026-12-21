import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Palette, 
  Stethoscope, 
  Code, 
  ArrowRight, 
  Lock, 
  Briefcase, 
  TrendingUp, 
  Users, 
  ClipboardList,
  GraduationCap,
  Building2,
  Microscope,
  Presentation,
  Shield,
  Cpu,
  Megaphone
} from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

export interface Profession {
  icon: React.ReactElement;
  title: string;
  description: string;
  actionText: string;
  tags: string[];
  /**
   * Presente só nas 5 entradas com simulação real (com IA) neste corte —
   * `dev_software`, `ux_ui_designer`, `product_manager`, `hr_manager`,
   * `project_manager` (docs/backlog.md, `backend/src/simulator/story-beats/`).
   * Quando definido, o botão de ação navega pra cá em vez de ficar sem
   * `onClick` (as outras 15 profissões continuam mock, decisão consciente
   * do dono do produto — ver contexto da tarefa).
   */
  simulationRoute?: string;
  /** Formato "Mesa de trabalho" (piloto). Quando existe, o cartão leva a ele. */
  workdayRoute?: string;
}

export const professionsData: Profession[] = [
  // Tech
  {
    icon: <Code className="h-10 w-10 text-chart-1" />,
    title: "Teste a vida de Dev de Software",
    description: "Desenvolva um novo app, corrija bugs críticos e participe de uma sprint com sua equipe de devs.",
    actionText: "Simular dia de Dev",
    tags: ["engenharia de software", "desenvolvimento de software", "programador", "dev", "análise de sistemas", "pesquisa"],
    simulationRoute: "/dashboard/simulador/dev_software",
  },
  {
    icon: <Cpu className="h-10 w-10 text-chart-1" />,
    title: "Decifre dados como Cientista de Dados",
    description: "Analise grandes volumes de dados, construa modelos preditivos e extraia insights valiosos para o negócio.",
    actionText: "Simular dia de Cientista de Dados",
    tags: ["ciência de dados", "data science", "análise de dados", "machine learning", "pesquisa"],
  },
  {
    icon: <ClipboardList className="h-10 w-10 text-chart-1" />,
    title: "Inove como Gerente de Produto",
    description: "Defina a visão e o roadmap de um produto digital, priorize features e alinhe stakeholders para o lançamento.",
    actionText: "Simular dia de PM",
    tags: ["gestão de produto", "gerente de produto", "product manager", "inovação de produtos", "liderança"],
    simulationRoute: "/dashboard/simulador/product_manager",
  },
  // Creative
  {
    icon: <Palette className="h-10 w-10 text-chart-5" />,
    title: "Viva como um Designer UX/UI",
    description: "Resolva problemas de usabilidade, crie interfaces incríveis e colabore em um time de produto.",
    actionText: "Simular dia de UX/UI",
    tags: ["designer", "ux design", "ui design", "product design", "ux", "ui", "artes", "música", "escrita criativa"],
    simulationRoute: "/dashboard/simulador/ux_ui_designer",
  },
  {
    icon: <Building2 className="h-10 w-10 text-chart-5" />,
    title: "Construa como um Arquiteto(a)",
    description: "Desenhe espaços inovadores, planeje estruturas complexas e transforme paisagens urbanas.",
    actionText: "Simular dia de Arquiteto(a)",
    tags: ["arquitetura", "arquiteto", "urbanismo", "design de interiores"],
  },
  {
    icon: <Megaphone className="h-10 w-10 text-chart-5" />,
    title: "Comunique-se como Diretor(a) de Arte",
    description: "Defina a visão visual de campanhas, lidere equipes criativas e dê vida a conceitos abstratos.",
    actionText: "Simular dia de Diretor(a) de Arte",
    tags: ["diretor de arte", "design gráfico", "publicidade", "artes"],
  },
  // Health
  {
    icon: <Stethoscope className="h-10 w-10 text-chart-6" />,
    title: "Atue como Médico(a) de Emergência",
    description: "Diagnostique pacientes em estado crítico, tome decisões rápidas e salve vidas em um plantão agitado.",
    actionText: "Simular dia de Médico(a)",
    tags: ["médico", "medicina", "emergência", "saúde", "enfermagem", "psicologia", "terapia"],
  },
  {
    icon: <Microscope className="h-10 w-10 text-chart-6" />,
    title: "Pesquise como Cientista Biomédico(a)",
    description: "Conduza experimentos, analise dados biológicos e busque a cura para doenças em um laboratório.",
    actionText: "Simular dia de Cientista",
    tags: ["pesquisa", "ciências biomédicas", "biomedicina", "saúde", "cientista"],
  },
  {
    icon: <Users className="h-10 w-10 text-chart-6" />,
    title: "Apoie como Psicólogo(a) Clínico(a)",
    description: "Ofereça terapia, ajude pacientes a superar desafios emocionais e promova o bem-estar mental.",
    actionText: "Simular dia de Psicólogo(a)",
    tags: ["psicologia", "terapia", "saúde mental", "coaching", "recursos humanos"],
  },
  // Business
  {
    icon: <TrendingUp className="h-10 w-10 text-chart-4" />,
    title: "Assuma o controle como Empreendedor(a)",
    description: "Tome decisões estratégicas, negocie com investidores e lidere sua startup rumo ao sucesso.",
    actionText: "Simular dia de Empreendedor(a)",
    tags: ["empreendedorismo", "vendas", "marketing", "gestão executiva", "liderança executiva", "direção de vendas", "inovação de produtos"],
  },
  {
    icon: <Presentation className="h-10 w-10 text-chart-4" />,
    title: "Otimize como Consultor(a) de Gestão",
    description: "Analise processos de grandes empresas, identifique gargalos e proponha soluções estratégicas.",
    actionText: "Simular dia de Consultor(a)",
    tags: ["consultoria", "gestão", "estratégia", "auditoria", "engenharia de processos"],
  },
  {
    icon: <Megaphone className="h-10 w-10 text-chart-4" />,
    title: "Conquiste como Gerente de Marketing",
    description: "Crie campanhas impactantes, gerencie a presença da marca e analise métricas para impulsionar o crescimento.",
    actionText: "Simular dia de Marketing",
    tags: ["marketing", "marketing digital", "vendas", "publicidade"],
  },
  // Law & Security
  {
    icon: <Briefcase className="h-10 w-10 text-chart-2" />,
    title: "Defenda como Advogado(a) Corporativo",
    description: "Redija contratos complexos, gerencie fusões e aquisições e garanta a conformidade legal da empresa.",
    actionText: "Simular dia de Advogado(a)",
    tags: ["advocacia", "direito", "corporativo", "compliance", "auditoria", "advocacia de litígio"],
  },
  {
    icon: <Shield className="h-10 w-10 text-chart-2" />,
    title: "Proteja como Analista de Cibersegurança",
    description: "Monitore redes, investigue ameaças digitais e implemente defesas para proteger dados corporativos.",
    actionText: "Simular dia de Analista de Cyber",
    tags: ["segurança da informação", "cibersegurança", "forense digital", "investigação", "gestão de qualidade"],
  },
  {
    icon: <Users className="h-10 w-10 text-chart-2" />,
    title: "Represente como Diplomata",
    description: "Participe de negociações internacionais, construa alianças e trabalhe para resolver conflitos globais.",
    actionText: "Simular dia de Diplomata",
    tags: ["diplomacia", "relações internacionais", "política", "mediação de conflitos", "direito"],
  },
  // Management
  {
    icon: <Users className="h-10 w-10 text-chart-7" />,
    title: "Transforme equipes como Gestor(a) de RH",
    description: "Conduza entrevistas, desenvolva talentos e crie um ambiente de trabalho positivo e produtivo.",
    actionText: "Simular dia de Gestor(a) de RH",
    tags: ["recursos humanos", "rh", "coaching", "mediação de conflitos"],
    simulationRoute: "/dashboard/simulador/hr_manager",
    workdayRoute: "/dashboard/simulador/hr_manager/mesa",
  },
  {
    icon: <ClipboardList className="h-10 w-10 text-chart-7" />,
    title: "Lidere projetos como Gerente de Projetos",
    description: "Planeje sprints, gerencie backlogs e lidere uma equipe para entregar valor contínuo e dentro do prazo.",
    actionText: "Simular dia de Gerente de Projetos",
    tags: ["gestão de projetos", "gerente de projetos", "agile", "scrum"],
    simulationRoute: "/dashboard/simulador/project_manager",
  },
  {
    icon: <TrendingUp className="h-10 w-10 text-chart-7" />,
    title: "Desenvolva como Coach Executivo(a)",
    description: "Aprimore as competências de C-levels, otimize a tomada de decisão e maximize o potencial de liderança.",
    actionText: "Simular dia de Coach",
    tags: ["coaching", "liderança executiva", "gestão executiva"],
  },
  // Education & Academia
  {
    icon: <GraduationCap className="h-10 w-10 text-chart-8" />,
    title: "Ensine como Professor(a) Universitário(a)",
    description: "Prepare e ministre aulas, oriente pesquisas de alunos e contribua para o avanço do conhecimento.",
    actionText: "Simular dia de Professor(a)",
    tags: ["educação", "professor", "pesquisa", "academia"],
  },
  {
    icon: <Palette className="h-10 w-10 text-chart-8" />,
    title: "Inove como Designer Instrucional",
    description: "Crie experiências de aprendizado online, desenvolva materiais didáticos e use tecnologia para educar.",
    actionText: "Simular dia de DI",
    tags: ["design instrucional", "educação", "tecnologia educacional", "edtech", "ux design"],
  },
  {
    icon: <Stethoscope className="h-10 w-10 text-chart-8" />,
    title: "Comunique como Jornalista de Ciência",
    description: "Traduza pesquisas complexas para o grande público, escreva sobre descobertas e combata a desinformação.",
    actionText: "Simular dia de Jornalista",
    tags: ["jornalismo", "comunicação", "ciência", "escrita criativa"],
  }
];

interface ProfessionCardsProps {
  isPreview?: boolean;
  professions?: Profession[];
  title?: string;
  description?: React.ReactNode;
  id?: string;
  /** Na prévia, quem já está logado vai direto à simulação. */
  isAuthenticated?: boolean;
}

const availableCount = professionsData.filter((p) => p.simulationRoute).length;

/** Prévia pública: só simulações que funcionam, de áreas diferentes. */
const PREVIEW_ROUTES = ["dev_software", "ux_ui_designer", "hr_manager"].map((key) => `/dashboard/simulador/${key}`);
export const previewProfessions = professionsData.filter(
  (p) => p.simulationRoute && PREVIEW_ROUTES.includes(p.simulationRoute),
);

const ProfessionCards = ({ id, isPreview = false, isAuthenticated = false, professions: professionsProp, title, description }: ProfessionCardsProps) => {
  const professions = professionsProp ?? (isPreview ? previewProfessions : professionsData);
  // Disponíveis primeiro (sort é estável: mantém a ordem dentro de cada grupo).
  const professionsToRender = [...professions].sort(
    (a, b) => Number(!!b.simulationRoute) - Number(!!a.simulationRoute),
  );

  const defaultTitle = "Escolha sua primeira simulação";
  const defaultDescription = isPreview
    ? `Já são ${availableCount} simulações disponíveis, e outras estão em preparação. Crie sua conta grátis para começar. Menores de 18 anos precisam da autorização do responsável.`
    : "Cada simulação é uma porta de entrada para uma nova realidade profissional. Qual você vai abrir primeiro?";

  const ActionButton = ({ profession }: { profession: Profession }) => {
    if (isPreview && !isAuthenticated) {
      return (
        <Button variant="outline" className="h-auto min-h-10 w-full mt-4 group whitespace-normal" asChild>
          <Link to="/cadastro">
            <Lock className="mr-2 h-4 w-4" />
            {profession.actionText}
          </Link>
        </Button>
      );
    }
    // 5 profissões com simulação real neste corte (ver docs/backlog.md e
    // backend/src/simulator/story-beats/). As demais continuam sem
    // simulação, decisão consciente do dono do produto (fora de escopo
    // mexer nelas agora) e aparecem como "Em breve", depois das disponíveis.
    if (profession.simulationRoute) {
      return (
        <Button variant="outline" className="h-auto min-h-10 w-full mt-4 group whitespace-normal" asChild>
          <Link to={profession.workdayRoute ?? profession.simulationRoute}>
            {profession.actionText}
            <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      );
    }

    return (
      <ComingSoonButton className="w-full mt-4">{profession.actionText}</ComingSoonButton>
    );
  };

  return (
    <section id={id} className="scroll-mt-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">{title ?? defaultTitle}</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
            {description ?? defaultDescription}
          </p>
        </div>
        {professionsToRender.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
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
