import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Palette, 
  Stethoscope, 
  Code, 
  ArrowRight, 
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
   * Versão em texto (com IA no backend). Presente em 5 entradas —
   * `dev_software`, `ux_ui_designer`, `product_manager`, `hr_manager`,
   * `project_manager` (docs/backlog.md, `backend/src/simulator/story-beats/`).
   * Sem ela e sem `workdayRoute`, o cartão aparece como "Em breve".
   */
  simulationRoute?: string;
  /** Formato atualizado ("Mesa de trabalho"). Quando existe, o cartão leva a ele. */
  workdayRoute?: string;
}

export const professionsData: Profession[] = [
  // Tech
  {
    icon: <Code className="h-10 w-10 text-chart-1" />,
    title: "Teste a vida de Dev de Software",
    description: "Investigue por que um aplicativo cobrou clientes duas vezes, escolha a correção e confira um código feito por IA.",
    actionText: "Simular dia de Dev",
    tags: ["engenharia de software", "desenvolvimento de software", "programador", "dev", "análise de sistemas", "pesquisa"],
    simulationRoute: "/dashboard/simulador/dev_software",
    workdayRoute: "/dashboard/simulador/dev_software/mesa",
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
    title: "Lance um produto em Marketing",
    description: "Leia resultados, escolha onde investir uma verba curta e confira um post feito por IA.",
    actionText: "Simular dia de Marketing",
    tags: ["marketing", "marketing digital", "vendas", "publicidade"],
    workdayRoute: "/dashboard/simulador/marketing/mesa",
  },
  // Law & Security
  {
    icon: <Briefcase className="h-10 w-10 text-chart-2" />,
    title: "Defenda como Advogado(a)",
    description: "Ajude uma cliente com um notebook defeituoso: leia provas, escolha a estratégia e confira uma carta feita por IA.",
    actionText: "Simular dia de Advogado(a)",
    tags: ["advocacia", "direito", "corporativo", "compliance", "auditoria", "advocacia de litígio"],
    workdayRoute: "/dashboard/simulador/advocacia/mesa",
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
    title: "Escolha pessoas em RH",
    description: "Analise quatro currículos, lide com uma mudança na vaga, defenda sua indicação e corrija um anúncio feito por IA.",
    actionText: "Simular dia de RH",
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
  professions?: Profession[];
  title?: string;
  description?: React.ReactNode;
  id?: string;
}

/** Dá para abrir hoje, no formato atualizado ou em texto. */
export const isAvailable = (p: Profession) => !!(p.workdayRoute || p.simulationRoute);

const ProfessionCards = ({ id, professions = professionsData, title, description }: ProfessionCardsProps) => {
  // Formato atualizado primeiro, depois as em texto (sort é estável: mantém a ordem dentro de cada grupo).
  const rank = (p: Profession) => (p.workdayRoute ? 2 : p.simulationRoute ? 1 : 0);
  const professionsToRender = [...professions].sort((a, b) => rank(b) - rank(a));

  const defaultTitle = "Escolha sua primeira simulação";
  const defaultDescription = "Cada simulação é uma porta de entrada para uma nova realidade profissional. Qual você vai abrir primeiro?";

  const ActionButton = ({ profession }: { profession: Profession }) => {
    // As demais continuam sem simulação e aparecem como "Em breve", depois das disponíveis.
    const route = profession.workdayRoute ?? profession.simulationRoute;
    if (route) {
      return (
        <Button variant="outline" className="h-auto min-h-10 w-full mt-4 group whitespace-normal" asChild>
          <Link to={route}>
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
              <Card key={profession.title} className={`flex flex-col animate-fade-in ${profession.workdayRoute ? 'border-2 border-primary/50' : ''}`} style={{ animationDelay: `${index * 150}ms` }}>
                <CardHeader className="items-center text-center">
                  {profession.workdayRoute && <Badge className="mb-2">Formato atualizado</Badge>}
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
