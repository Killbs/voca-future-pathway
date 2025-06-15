
export interface MarketData {
  profession: string;
  salary: {
    junior: number;
    pleno: number;
    senior: number;
  };
  demand: 'Alta' | 'Média' | 'Baixa';
  growth: string;
  topSectors: string[];
}

export const careerMarketData: MarketData[] = [
  {
    profession: "Advocacia",
    salary: {
      junior: 4500,
      pleno: 8000,
      senior: 15000,
    },
    demand: 'Média',
    growth: "Estável, com especialização em alta (digital, ambiental).",
    topSectors: ["Escritórios de Advocacia", "Empresas (Jurídico Interno)", "Setor Público"],
  },
  {
    profession: "Psicologia",
    salary: {
      junior: 3000,
      pleno: 5500,
      senior: 9000,
    },
    demand: 'Alta',
    growth: "Em alta, especialmente em saúde mental e organizacional.",
    topSectors: ["Clínicas e Consultórios", "Hospitais", "Empresas (RH)", "Escolas"],
  },
  {
    profession: "Empreendedorismo",
    salary: {
      junior: 0, // Varia muito
      pleno: 0,
      senior: 0,
    },
    demand: 'Alta', // Demanda por inovação
    growth: "Potencial ilimitado, mas com alto risco. Depende do setor.",
    topSectors: ["Tecnologia (Startups)", "Varejo", "Serviços", "Consultoria"],
  },
   {
    profession: "Recursos Humanos",
    salary: {
      junior: 3500,
      pleno: 6000,
      senior: 11000,
    },
    demand: 'Alta',
    growth: "Crescente, com foco em 'people analytics' e experiência do colaborador.",
    topSectors: ["Grandes Corporações", "Consultorias de RH", "Startups de Tecnologia"],
  },
  {
    profession: "Desenvolvimento de Software",
    salary: {
      junior: 5000,
      pleno: 9000,
      senior: 16000,
    },
    demand: 'Alta',
    growth: "Contínuo e acelerado, com alta demanda por especialistas.",
    topSectors: ["Tecnologia", "Fintechs", "Varejo", "Saúde"],
  },
  {
    profession: "Ciência de Dados",
    salary: {
      junior: 6000,
      pleno: 11000,
      senior: 18000,
    },
    demand: 'Alta',
    growth: "Exponencial, uma das áreas mais promissoras da década.",
    topSectors: ["Tecnologia", "Finanças", "Saúde", "E-commerce"],
  }
];
