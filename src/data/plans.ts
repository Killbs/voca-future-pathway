import { coverage } from '@/data/coverage';

/** Preços exibidos no site — fonte única. Mesmos valores da projeção financeira do TCC (Entregável 03). */
export const PLAN_PRICES = {
  /** B2C: assinatura mensal. */
  premium: 'R$59,90',
  /** B2B: licença por aluno, por mês. */
  schoolPerStudent: 'R$35,90',
} as const;

/** O que já funciona hoje. Tudo está na conta gratuita. */
export const FREE_TODAY = [
  'Teste vocacional e sua persona',
  'Teste de interesses (RIASEC)',
  `${coverage.simulations} simulações de trabalho`,
  `Plano e formação para ${coverage.education} carreiras`,
  'Relatório para imprimir ou salvar em PDF',
] as const;

/** O que os planos pagos pretendem incluir. Nada disto existe ainda. */
export const PREMIUM_PLANNED = ['Mentoria com quem trabalha na área', 'Comunidades por interesse', 'Vagas de estágio e emprego ligadas a você'] as const;
export const SCHOOL_PLANNED = ['Turmas com código de entrada', 'Andamento de cada aluno, com a autorização dele', 'Resumo da turma para a coordenação'] as const;
