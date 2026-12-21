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
  const saved = read<WorkdayState>(sessionKey(userId));
  return saved?.version === 2 && Array.isArray(saved.log) ? { ...initialState(), ...saved } : null;
}
export const saveWorkday = (userId: string, state: WorkdayState) => write(sessionKey(userId), state);
export const loadExperience = (userId: string) => read<Experience>(experienceKey(userId));
export const saveExperience = (userId: string, experience: Experience) => write(experienceKey(userId), experience);

export function clearWorkday(userId: string) {
  [sessionKey(userId), experienceKey(userId)].forEach((key) => window.localStorage.removeItem(key));
}
