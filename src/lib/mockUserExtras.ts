import { EnneagramType, enneagramTypes } from '@/data/enneagramTypes';
import { mascots } from '@/data/mascots';

/**
 * Fora de escopo deste corte de "Auth real" (ver plano de implementação):
 * achievements, mascotId, hobbies e o resultado de eneagrama continuam
 * mockados — a randomização e persistência aqui é EXATAMENTE a mesma que
 * existia antes em AuthContext.login(), só desacoplada do fluxo de auth
 * real. Migrar isso pra backend é trabalho do item "evoluir teste
 * vocacional" do backlog (docs/backlog.md), não deste corte.
 */
export interface MockUserExtras {
  hobbies: string[];
  enneagramResult: EnneagramType | null;
  achievements: number[];
  mascotId: number | null;
}

const storageKey = (userId: string) => `mock_user_extras:${userId}`;

function generate(): MockUserExtras {
  const randomResult = enneagramTypes[Math.floor(Math.random() * enneagramTypes.length)];
  const userMascot = mascots.find((m) => m.enneagramId === randomResult.id);

  return {
    hobbies: ['Fotografia', 'Viagens', 'Leitura', 'Tecnologia', 'Música'],
    enneagramResult: randomResult,
    achievements: [1, 2, 4],
    mascotId: userMascot ? userMascot.id : null,
  };
}

export function getOrCreateMockExtras(userId: string): MockUserExtras {
  const raw = localStorage.getItem(storageKey(userId));
  if (raw) {
    return JSON.parse(raw) as MockUserExtras;
  }
  const extras = generate();
  localStorage.setItem(storageKey(userId), JSON.stringify(extras));
  return extras;
}

export function updateMockExtras(userId: string, patch: Partial<MockUserExtras>): MockUserExtras {
  const current = getOrCreateMockExtras(userId);
  const updated = { ...current, ...patch };
  localStorage.setItem(storageKey(userId), JSON.stringify(updated));
  return updated;
}

export function clearMockExtras(userId: string): void {
  localStorage.removeItem(storageKey(userId));
}
