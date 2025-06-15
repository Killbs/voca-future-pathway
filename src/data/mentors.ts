
import { Briefcase, Code, Mic, Palette, Rocket, Users } from "lucide-react";

export const mentors = [
  {
    id: 1,
    name: "Ana Silva",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026024d",
    title: "UX Designer Sênior",
    company: "XP Inc.",
    description: "Apaixonada por criar experiências digitais que resolvem problemas reais e encantam usuários.",
    areas: ["Design"],
    tags: ["#UX", "#Carreira", "#DesignThinking", "#SoftSkills"],
  },
  {
    id: 2,
    name: "Bruno Costa",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
    title: "Engenheiro de Software",
    company: "Google",
    description: "Especialista em desenvolvimento backend com foco em escalabilidade e performance.",
    areas: ["Tecnologia"],
    tags: ["#Backend", "#Cloud", "#GoLang", "#Arquitetura"],
  },
  {
    id: 3,
    name: "Carla Martins",
    avatar: "https://i.pravatar.cc/150?u=a04258114e29026702d",
    title: "Gerente de Produto",
    company: "Nubank",
    description: "Conectando as necessidades dos clientes com a estratégia de negócio para criar produtos de sucesso.",
    areas: ["Negócios"],
    tags: ["#Produto", "#Agile", "#Strategy", "#Fintech"],
  },
  {
    id: 4,
    name: "Daniel Almeida",
    avatar: "https://i.pravatar.cc/150?u=a042581f4e29026708d",
    title: "Cientista de Dados",
    company: "iFood",
    description: "Transformando dados em insights e modelos preditivos para impulsionar o crescimento.",
    areas: ["Tecnologia"],
    tags: ["#DataScience", "#MachineLearning", "#Python", "#AI"],
  },
    {
    id: 5,
    name: "Mariana Lima",
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026706d',
    title: "Growth Marketing Manager",
    company: "Spotify",
    description: "Especialista em estratégias de aquisição e retenção de usuários para produtos digitais.",
    areas: ["Marketing"],
    tags: ["#Growth", "#SEO", "#Performance", "#Startups"],
  },
  {
    id: 6,
    name: "Rafael Oliveira",
    avatar: 'https://i.pravatar.cc/150?u=a042581f4e29026707d',
    title: "Coordenador de People",
    company: "Creditas",
    description: "Foco em desenvolvimento de carreira e cultura organizacional.",
    areas: ["Recursos Humanos"],
    tags: ["#RH", "#Carreira", "#Cultura", "#Liderança"],
  },
];

export const mentorAreas = [
  { name: "Todos", icon: Users },
  { name: "Tecnologia", icon: Code },
  { name: "Design", icon: Palette },
  { name: "Marketing", icon: Mic },
  { name: "Negócios", icon: Rocket },
];
