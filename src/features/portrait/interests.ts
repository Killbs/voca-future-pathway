import { isCrisis, isRude, normalize } from '@/features/workday/understand';

export type CareerKey = 'dev_software' | 'ciencia_de_dados' | 'advocacia' | 'marketing' | 'hr_manager' | 'psicologia' | 'empreendedorismo';

export interface Interest {
  label: string;
  /** Carreiras que esta plataforma já tem e que se ligam ao interesse. Vazio quando não há ligação honesta. */
  careers: CareerKey[];
}

export const MAX_INTERESTS = 8;
export const MAX_LENGTH = 30;

export const INTEREST_GROUPS: { title: string; items: Interest[] }[] = [
  {
    title: 'Criar',
    items: [
      { label: 'Fotografia', careers: ['marketing'] },
      { label: 'Desenho e design', careers: ['marketing'] },
      { label: 'Música', careers: [] },
      { label: 'Cinema e séries', careers: ['marketing'] },
      { label: 'Escrever', careers: ['marketing', 'advocacia'] },
      { label: 'Moda', careers: ['marketing'] },
      { label: 'Teatro e dança', careers: [] },
      { label: 'Redes sociais', careers: ['marketing'] },
    ],
  },
  {
    title: 'Descobrir',
    items: [
      { label: 'Tecnologia', careers: ['dev_software', 'ciencia_de_dados'] },
      { label: 'Jogos', careers: ['dev_software'] },
      { label: 'Robótica', careers: ['dev_software'] },
      { label: 'Matemática', careers: ['ciencia_de_dados', 'dev_software'] },
      { label: 'Ciências', careers: ['ciencia_de_dados'] },
      { label: 'Leitura', careers: ['advocacia'] },
      { label: 'História', careers: ['advocacia'] },
      { label: 'Idiomas', careers: [] },
      { label: 'Viagens', careers: [] },
    ],
  },
  {
    title: 'Conviver',
    items: [
      { label: 'Ajudar pessoas', careers: ['psicologia', 'hr_manager'] },
      { label: 'Ensinar', careers: ['hr_manager'] },
      { label: 'Entender pessoas', careers: ['psicologia', 'hr_manager'] },
      { label: 'Debates', careers: ['advocacia'] },
      { label: 'Direitos e sociedade', careers: ['advocacia'] },
      { label: 'Voluntariado', careers: ['hr_manager', 'psicologia'] },
      { label: 'Saúde e bem-estar', careers: ['psicologia'] },
    ],
  },
  {
    title: 'Fazer acontecer',
    items: [
      { label: 'Vendas e negócios', careers: ['empreendedorismo', 'marketing'] },
      { label: 'Finanças', careers: ['empreendedorismo', 'ciencia_de_dados'] },
      { label: 'Organizar eventos', careers: ['hr_manager', 'marketing'] },
      { label: 'Esportes', careers: [] },
      { label: 'Cozinhar', careers: [] },
      { label: 'Natureza e animais', careers: [] },
    ],
  },
];

export const INTERESTS = INTEREST_GROUPS.flatMap((group) => group.items);
export const sameInterest = (a: string, b: string) => normalize(a).trim() === normalize(b).trim();
export const findInterest = (label: string) => INTERESTS.find((item) => sameInterest(item.label, label));

/** Nomes do campo antigo "Área de interesse", que ficava em Configurações. */
const FORMER_AREAS: Record<string, string> = {
  Design: 'Desenho e design',
  Educação: 'Ensinar',
  Saúde: 'Saúde e bem-estar',
  Negócios: 'Vendas e negócios',
};

/** Interesses salvos; quem só preencheu o campo antigo não perde o que marcou. */
export function readInterests(preferences: { interests?: unknown; areasOfInterest?: unknown }): string[] {
  const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : null);
  return strings(preferences.interests) ?? strings(preferences.areasOfInterest)?.map((area) => FORMER_AREAS[area] ?? area) ?? [];
}

/** Só um dos três vem preenchido. */
export interface AddResult {
  label?: string;
  error?: string;
  crisis?: boolean;
}

/** Confere um interesse escrito pela pessoa antes de entrar na lista. */
export function checkInterest(text: string, current: string[]): AddResult {
  const invalid = (error: string): AddResult => ({ error });
  const typed = text.trim().replace(/\s+/g, ' ');
  if (isCrisis(typed)) return { crisis: true };
  if (typed.length < 2) return invalid('Escreva pelo menos 2 letras.');
  if (typed.length > MAX_LENGTH) return invalid(`Use até ${MAX_LENGTH} letras.`);
  if (/@|https?:|www\.|\d{5,}/i.test(typed)) return invalid('Não coloque contatos nem links aqui.');
  if (isRude(typed)) return invalid('Escolha outra palavra.');
  if (current.length >= MAX_INTERESTS) return invalid(`Você já tem ${MAX_INTERESTS}. Retire um para colocar outro.`);
  const label = findInterest(typed)?.label ?? typed.charAt(0).toUpperCase() + typed.slice(1);
  if (current.some((item) => sameInterest(item, label))) return invalid('Esse já está na sua lista.');
  return { label };
}
