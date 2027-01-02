import { Award, BookOpen, Compass, Gamepad2, type LucideIcon } from 'lucide-react';
import { enneagramTypes, EnneagramType } from '@/data/enneagramTypes';
import { mascots } from '@/data/mascots';
import type { User } from '@/contexts/AuthContext';
import { progressOf, WORKDAYS } from '@/features/workdays';
import type { Experience } from '@/features/workday/storage';
import type { RiasecDimensionScores } from '@/utils/riasecCalculator';
import { chosenValues, VALUE_PAIRS } from './values';
import { suggestCareers } from './suggest';

export interface PortraitStep {
  id: 'persona' | 'interesses' | 'caso' | 'valores' | 'riasec';
  title: string;
  /** Convite, mostrado enquanto falta. */
  invite: string;
  action: string;
  to: string;
  done: boolean;
  /** Link para rever, quando o resultado não aparece na própria Minha Persona. */
  review?: string;
}

const INTERESTS_URL = '/dashboard/perfil?editar=interesses';

/** Monta o retrato a partir do que a pessoa de fato fez. Nada aqui é sorteado nem de exemplo. */
export function buildPortrait(user: User, riasec: RiasecDimensionScores | null, now = new Date()) {
  const hasRiasec = !!riasec;
  const typeIds = user.enneagramV2?.tiedTypeIds ?? (user.enneagramResult ? [user.enneagramResult.id] : []);
  const types = typeIds.map((id) => enneagramTypes.find((type) => type.id === id)).filter((type): type is EnneagramType => !!type);
  const experiences: Partial<Record<string, Experience>> = {};
  WORKDAYS.forEach(({ key }) => {
    const { experience } = progressOf(key, user.id);
    if (experience) experiences[key] = experience;
  });
  const lived = Object.keys(experiences).length;

  const steps: PortraitStep[] = [
    { id: 'persona', title: 'Sua persona', invite: 'Responda a 21 cenas rápidas do dia a dia.', action: 'Fazer o teste', to: '/dashboard/teste', done: types.length > 0 },
    { id: 'interesses', title: 'Seus interesses', invite: 'Marque do que você gosta para receber sugestões.', action: 'Escolher interesses', to: INTERESTS_URL, done: user.interests.length > 0 },
    { id: 'caso', title: 'Um dia de trabalho', invite: 'Viva uma profissão e diga o que achou.', action: 'Escolher um caso', to: '/dashboard/simulador', done: lived > 0 },
    { id: 'valores', title: 'O que importa para você', invite: 'Faça seis escolhas sobre o seu jeito de viver e trabalhar.', action: 'Fazer as escolhas', to: '/dashboard/valores', done: chosenValues(user.values).length === VALUE_PAIRS.length, review: 'Rever' },
    { id: 'riasec', title: 'Áreas que te atraem', invite: 'Responda ao teste RIASEC, de cerca de 10 minutos.', action: 'Fazer o RIASEC', to: '/dashboard/proposito/riasec', done: hasRiasec, review: 'Ver resultado' },
  ];

  const achievements: { title: string; description: string; icon: LucideIcon }[] = [
    { earned: types.length > 0, title: 'Primeira Jornada', description: 'Fez o teste vocacional', icon: Award },
    { earned: lived >= 1, title: 'Mão na Massa', description: 'Viveu um dia de trabalho até o fim', icon: Gamepad2 },
    { earned: lived >= 3, title: 'Explorador de Carreiras', description: 'Viveu três profissões diferentes', icon: BookOpen },
    { earned: hasRiasec, title: 'Bússola', description: 'Fez o teste RIASEC', icon: Compass },
  ].filter((item) => item.earned);

  return {
    types,
    name: types.map((type) => type.professionalTitle).join(' e '),
    mascot: mascots.find((mascot) => mascot.enneagramId === typeIds[0]) ?? null,
    lived,
    steps,
    next: steps.find((step) => !step.done) ?? null,
    achievements,
    ...suggestCareers({ interests: user.interests, typeIds, experiences, riasec, dismissed: user.dismissedCareers ?? [], now }),
  };
}
