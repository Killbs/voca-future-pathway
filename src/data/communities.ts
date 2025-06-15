
import { Code, Bot, Users, Palette } from "lucide-react";

export const communities = [
  {
    id: 1,
    name: "Comunidade de UX/UI Designers",
    description: "Para quem quer crescer na área, trocar experiências e se apoiar.",
    members: "+245 membros",
    icon: Palette,
    activeTopics: [
      "Como consegui meu primeiro estágio...",
      "Melhores ferramentas para prototipação em 2025",
      "Discussão sobre o futuro do design com IA",
    ],
  },
  {
    id: 2,
    name: "Desenvolvedores Full Stack",
    description: "Do frontend ao backend, um espaço para devs trocarem código e conhecimento.",
    members: "+412 membros",
    icon: Code,
    activeTopics: [
      "React 19: O que esperar?",
      "Node.js vs. Deno para novos projetos",
      "Deploy de aplicações com Docker e K8s",
    ],
  },
  {
    id: 3,
    name: "Inteligência Artificial & Dados",
    description: "O futuro é agora. Discuta sobre IA, Machine Learning e Ciência de Dados.",
    members: "+180 membros",
    icon: Bot,
    activeTopics: [
      "Fine-tuning de LLMs para tarefas específicas",
      "Carreira em Engenharia de Machine Learning",
      "Projetos open source para contribuir",
    ],
  },
  {
    id: 4,
    name: "Jovens Líderes e Gestores",
    description: "Espaço para desenvolver soft skills e aprender sobre gestão de times.",
    members: "+98 membros",
    icon: Users,
    activeTopics: [
      "Como dar feedbacks construtivos?",
      "Desafios da primeira liderança",
      "Ferramentas para gestão de projetos ágeis",
    ],
  },
];
