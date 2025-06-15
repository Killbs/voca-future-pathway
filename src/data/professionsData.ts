
import { Briefcase, Code, Gavel, HeartHandshake, Lightbulb, UserCheck } from "lucide-react";

export interface ProfessionData {
  name: string;
  description: string;
  dayToDay: string[];
  skills: string[];
  icon: React.ComponentType<{ className?: string }>;
}

export const professionsData: ProfessionData[] = [
  {
    name: "Advocacia",
    description: "Defende os interesses de clientes em questões legais, representando-os em tribunais e fornecendo aconselhamento jurídico.",
    dayToDay: [
      "Pesquisar jurisprudência e leis",
      "Elaborar petições e contratos",
      "Participar de audiências e julgamentos",
      "Reunir-se com clientes",
    ],
    skills: ["Argumentação", "Pesquisa", "Ética", "Negociação"],
    icon: Gavel,
  },
  {
    name: "Psicologia",
    description: "Estuda o comportamento humano e os processos mentais para ajudar pessoas a lidarem com dificuldades emocionais e psicológicas.",
    dayToDay: [
      "Realizar sessões de terapia",
      "Aplicar testes psicológicos",
      "Elaborar diagnósticos e planos de tratamento",
      "Conduzir pesquisas comportamentais",
    ],
    skills: ["Escuta Ativa", "Empatia", "Análise Crítica", "Comunicação"],
    icon: HeartHandshake,
  },
  {
    name: "Empreendedorismo",
    description: "Cria e desenvolve negócios, identificando oportunidades de mercado e gerenciando recursos para gerar valor.",
    dayToDay: [
      "Desenvolver planos de negócios",
      "Gerenciar finanças e operações",
      "Liderar equipes e tomar decisões estratégicas",
      "Fazer networking e buscar investimentos",
    ],
    skills: ["Visão Estratégica", "Liderança", "Resiliência", "Inovação"],
    icon: Lightbulb,
  },
   {
    name: "Recursos Humanos",
    description: "Gerencia o capital humano de uma organização, cuidando de recrutamento, treinamento, remuneração e cultura organizacional.",
    dayToDay: [
        "Conduzir processos seletivos",
        "Desenvolver programas de treinamento",
        "Administrar benefícios e folha de pagamento",
        "Mediar conflitos e promover o bem-estar",
    ],
    skills: ["Comunicação Interpessoal", "Empatia", "Organização", "Negociação"],
    icon: UserCheck
  },
  {
    name: "Desenvolvimento de Software",
    description: "Projeta, desenvolve e mantém sistemas e aplicações de software para resolver problemas e atender a necessidades de usuários.",
    dayToDay: [
        "Escrever e testar código",
        "Colaborar com equipes de produto e design",
        "Resolver bugs e otimizar performance",
        "Participar de reuniões de planejamento (sprints)",
    ],
    skills: ["Lógica de Programação", "Resolução de Problemas", "Trabalho em Equipe", "Aprendizado Contínuo"],
    icon: Code
  },
  {
    name: "Ciência de Dados",
    description: "Analisa e interpreta grandes volumes de dados para extrair insights e apoiar a tomada de decisões estratégicas nas empresas.",
    dayToDay: [
      "Coletar e limpar dados",
      "Construir modelos de machine learning",
      "Criar visualizações e dashboards",
      "Apresentar resultados para stakeholders",
    ],
    skills: ["Estatística", "Python/R", "SQL", "Comunicação Visual"],
    icon: Briefcase,
  },
];
