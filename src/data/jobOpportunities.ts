
import { Briefcase, Building, Code, Palette, PenTool, TrendingUp } from 'lucide-react';

export type JobOpportunity = {
  id: number;
  title: string;
  company: string;
  logo: React.ComponentType<{ className?: string }>;
  location: string;
  type: 'Tempo Integral' | 'Estágio' | 'Meio Período' | 'Freelance';
  modality: 'Remoto' | 'Híbrido' | 'Presencial';
  level: 'Estágio' | 'Júnior' | 'Pleno' | 'Sênior';
  description: string;
  tags: string[];
  area: 'Tecnologia' | 'Design' | 'Marketing' | 'Produto';
  postedAt: string;
};

export const jobOpportunities: JobOpportunity[] = [
  {
    id: 1,
    title: 'Desenvolvedor(a) Frontend (React)',
    company: 'TechSolutions',
    logo: Code,
    location: 'São Paulo, SP',
    type: 'Tempo Integral',
    modality: 'Híbrido',
    level: 'Pleno',
    description: 'Buscamos um(a) desenvolvedor(a) Frontend com experiência em React para construir interfaces incríveis e responsivas para nossos produtos.',
    tags: ['React', 'TypeScript', 'TailwindCSS'],
    area: 'Tecnologia',
    postedAt: 'Há 2 dias',
  },
  {
    id: 2,
    title: 'UX/UI Designer',
    company: 'CreativeMinds',
    logo: Palette,
    location: 'Belo Horizonte, MG',
    type: 'Tempo Integral',
    modality: 'Remoto',
    level: 'Júnior',
    description: 'Oportunidade para UX/UI Designer Júnior para colaborar na criação de experiências de usuário intuitivas e visualmente atraentes.',
    tags: ['Figma', 'User Research', 'Prototipagem'],
    area: 'Design',
    postedAt: 'Há 5 dias',
  },
  {
    id: 3,
    title: 'Analista de Marketing Digital',
    company: 'GrowthAccelerate',
    logo: TrendingUp,
    location: 'Remoto',
    type: 'Tempo Integral',
    modality: 'Remoto',
    level: 'Pleno',
    description: 'Procuramos um profissional de marketing digital para gerenciar campanhas de performance e SEO, com foco em geração de leads.',
    tags: ['SEO', 'Google Ads', 'Inbound Marketing'],
    area: 'Marketing',
    postedAt: 'Há 1 semana',
  },
  {
    id: 4,
    title: 'Engenheiro(a) de Dados',
    company: 'DataCorp',
    logo: Briefcase,
    location: 'Rio de Janeiro, RJ',
    type: 'Tempo Integral',
    modality: 'Presencial',
    level: 'Sênior',
    description: 'Vaga para Engenheiro de Dados Sênior para projetar, construir e manter pipelines de dados escaláveis e robustos.',
    tags: ['Python', 'Spark', 'AWS', 'ETL'],
    area: 'Tecnologia',
    postedAt: 'Há 3 dias',
  },
  {
    id: 5,
    title: 'Estágio em Product Management',
    company: 'InnovateX',
    logo: Building,
    location: 'Curitiba, PR',
    type: 'Estágio',
    modality: 'Híbrido',
    level: 'Estágio',
    description: 'Estágio para estudantes de áreas correlatas que queiram aprender sobre o ciclo de vida de produtos digitais e gestão de backlogs.',
    tags: ['Product Discovery', 'Agile', 'JIRA'],
    area: 'Produto',
    postedAt: 'Há 1 dia',
  },
  {
    id: 6,
    title: 'Desenvolvedor(a) Backend (Node.js)',
    company: 'ServerFirst',
    logo: Code,
    location: 'Remoto',
    type: 'Tempo Integral',
    modality: 'Remoto',
    level: 'Pleno',
    description: 'Estamos contratando um(a) dev backend com experiência em Node.js, Express e microserviços para fortalecer nosso time.',
    tags: ['Node.js', 'Microservices', 'Docker'],
    area: 'Tecnologia',
    postedAt: 'Há 10 dias',
  },
  {
    id: 7,
    title: 'Product Designer',
    company: 'FutureWorks',
    logo: PenTool,
    location: 'Florianópolis, SC',
    type: 'Tempo Integral',
    modality: 'Híbrido',
    level: 'Sênior',
    description: 'Lidere a visão de design de um de nossos principais produtos, trabalhando de ponta a ponta, desde a pesquisa até a entrega final.',
    tags: ['Design System', 'Liderança', 'UX Strategy'],
    area: 'Design',
    postedAt: 'Há 4 dias',
  },
  {
    id: 8,
    title: 'Estágio em Social Media',
    company: 'ViralConnect',
    logo: TrendingUp,
    location: 'Remoto',
    type: 'Estágio',
    modality: 'Remoto',
    level: 'Estágio',
    description: 'Buscamos um(a) estagiário(a) criativo(a) para ajudar a gerenciar nossas redes sociais, criar conteúdo e interagir com a comunidade.',
    tags: ['Instagram', 'TikTok', 'Copywriting'],
    area: 'Marketing',
    postedAt: 'Há 6 horas',
  },
];
