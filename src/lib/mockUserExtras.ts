import { mascots } from '@/data/mascots';

/**
 * Fora de escopo deste corte de "persistência da persona" (ver
 * docs/backlog.md, item "Modelo de dados + persistência da persona"):
 * achievements, mascotId e hobbies continuam mockados — a randomização e
 * persistência aqui é a mesma que existia antes, só desacoplada do fluxo de
 * auth real. Migrar isso pra backend é trabalho de outro item do backlog.
 *
 * `enneagramResult` NÃO é mais gerado aqui: hoje vem do resultado real do
 * teste vocacional, persistido no backend (`GET /me` → `testResult`) e
 * combinado em `AuthContext` — ver `src/contexts/AuthContext.tsx`.
 */
export interface MockUserExtras {
  hobbies: string[];
  achievements: number[];
  mascotId: number | null;
}

const storageKey = (userId: string) => `mock_user_extras:${userId}`;

function generate(): MockUserExtras {
  const randomMascot = mascots[Math.floor(Math.random() * mascots.length)];

  return {
    hobbies: ['Fotografia', 'Viagens', 'Leitura', 'Tecnologia', 'Música'],
    achievements: [1, 2, 4],
    mascotId: randomMascot ? randomMascot.id : null,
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
