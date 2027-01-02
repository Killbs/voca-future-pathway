import { initialState, WorkdayState } from './engine';

/**
 * Persistência do piloto só neste navegador (não há tabela no backend ainda).
 * Chave por usuário: em computador compartilhado, ninguém vê o dia do outro.
 */
export const WORKDAY_PREFIX = 'seufuturo-workday:';
const sessionKey = (userId: string) => `${WORKDAY_PREFIX}hr:${userId}`;
const experienceKey = (userId: string) => `${WORKDAY_PREFIX}experience:${userId}`;

export type Feeling = 'gostei' | 'nao-gostei';
export interface Experience {
  completedAt: string;
  feelings: Record<string, Feeling>;
  wouldDo: 'sim' | 'talvez' | 'nao';
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null') as T | null;
  } catch (error) {
    console.warn(JSON.stringify({ level: 'warn', scope: 'workday', message: 'falha ao ler', error: String(error) }));
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(JSON.stringify({ level: 'warn', scope: 'workday', message: 'falha ao salvar', error: String(error) }));
  }
}

export function loadWorkday(userId: string): WorkdayState | null {
  const saved = read<Omit<WorkdayState, 'version'> & { version: number }>(sessionKey(userId));
  if (!saved || !Array.isArray(saved.log)) return null;
  if (saved.version === 3) return { ...initialState(), ...saved, version: 3 };
  // Formato anterior: o dia em andamento recomeça, mas quem já concluiu continua vendo o resumo.
  return saved.phase === 'done' ? { ...initialState(), phase: 'done' } : null;
}
export const saveWorkday = (userId: string, state: WorkdayState) => write(sessionKey(userId), state);
export const loadExperience = (userId: string) => read<Experience>(experienceKey(userId));
export const saveExperience = (userId: string, experience: Experience) => write(experienceKey(userId), experience);

export function clearWorkday(userId: string) {
  [sessionKey(userId), experienceKey(userId)].forEach((key) => window.localStorage.removeItem(key));
}
