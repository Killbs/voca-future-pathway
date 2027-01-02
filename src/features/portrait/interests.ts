import { isCrisis, isRude, normalize } from '@/features/workday/understand';
import type { CareerKey } from './careers';

export type { CareerKey };

export interface Interest {
  label: string;
  /** Carreiras do catálogo ligadas ao interesse. Toda opção da lista leva a pelo menos uma. */
  careers: CareerKey[];
}

export const MAX_INTERESTS = 8;
export const MAX_LENGTH = 30;

export const INTEREST_GROUPS: { title: string; items: Interest[] }[] = [
  {
    title: 'Criar',
    items: [
      { label: 'Fotografia', careers: ['audiovisual', 'design'] },
      { label: 'Desenho e design', careers: ['design', 'moda'] },
      { label: 'Música', careers: ['musica'] },
      { label: 'Cinema e séries', careers: ['audiovisual', 'artes_cenicas'] },
      { label: 'Escrever', careers: ['jornalismo', 'marketing'] },
      { label: 'Moda', careers: ['moda', 'design'] },
      { label: 'Teatro e dança', careers: ['artes_cenicas'] },
      { label: 'Redes sociais', careers: ['marketing', 'audiovisual'] },
    ],
  },
  {
    title: 'Descobrir',
    items: [
      { label: 'Tecnologia', careers: ['dev_software', 'ciencia_de_dados'] },
      { label: 'Jogos', careers: ['dev_software', 'design'] },
      { label: 'Robótica', careers: ['engenharia', 'dev_software'] },
      { label: 'Matemática', careers: ['ciencia_de_dados', 'engenharia'] },
      { label: 'Ciências', careers: ['meio_ambiente', 'ciencia_de_dados'] },
      { label: 'Leitura', careers: ['advocacia', 'historia'] },
      { label: 'História', careers: ['historia', 'advocacia'] },
      { label: 'Idiomas', careers: ['traducao', 'turismo_eventos'] },
      { label: 'Viagens', careers: ['turismo_eventos'] },
    ],
  },
  {
    title: 'Conviver',
    items: [
      { label: 'Ajudar pessoas', careers: ['psicologia', 'enfermagem', 'hr_manager'] },
      { label: 'Ensinar', careers: ['educacao'] },
      { label: 'Entender pessoas', careers: ['psicologia', 'hr_manager'] },
      { label: 'Debates', careers: ['advocacia', 'jornalismo'] },
      { label: 'Direitos e sociedade', careers: ['advocacia', 'jornalismo'] },
      { label: 'Voluntariado', careers: ['enfermagem', 'educacao', 'hr_manager'] },
      { label: 'Saúde e bem-estar', careers: ['enfermagem', 'educacao_fisica', 'psicologia'] },
    ],
  },
  {
    title: 'Fazer acontecer',
    items: [
      { label: 'Vendas e negócios', careers: ['empreendedorismo', 'marketing'] },
      { label: 'Finanças', careers: ['financas', 'empreendedorismo'] },
      { label: 'Organizar eventos', careers: ['turismo_eventos', 'hr_manager'] },
      { label: 'Esportes', careers: ['educacao_fisica'] },
      { label: 'Cozinhar', careers: ['gastronomia'] },
      { label: 'Natureza e animais', careers: ['veterinaria', 'meio_ambiente'] },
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
