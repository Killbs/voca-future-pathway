import { CaseState, initialCase } from '@/features/cases/engine';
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

/** Casos escritos como dados (`features/cases`): uma chave por caso e por usuário. */
const caseKey = (userId: string, key: string) => `${WORKDAY_PREFIX}case-${key}:${userId}`;
const caseExperienceKey = (userId: string, key: string) => `${WORKDAY_PREFIX}case-${key}-experience:${userId}`;

export function loadCase(userId: string, key: string): CaseState | null {
  const saved = read<CaseState>(caseKey(userId, key));
  return saved?.version === 1 && Array.isArray(saved.log) ? { ...initialCase(), ...saved } : null;
}
export const saveCase = (userId: string, key: string, state: CaseState) => write(caseKey(userId, key), state);
export const loadCaseExperience = (userId: string, key: string) => read<Experience>(caseExperienceKey(userId, key));
export const saveCaseExperience = (userId: string, key: string, experience: Experience) => write(caseExperienceKey(userId, key), experience);
export function clearCase(userId: string, key: string) {
  [caseKey(userId, key), caseExperienceKey(userId, key)].forEach((k) => window.localStorage.removeItem(k));
}

/** Casos vividos, que hoje só existem neste navegador, para a cópia dos dados. */
export const exportWorkdays = (userId: string): Record<string, unknown> =>
  Object.fromEntries(Object.keys(window.localStorage).filter((k) => k.startsWith(WORKDAY_PREFIX) && k.endsWith(`:${userId}`)).map((k) => [k.slice(WORKDAY_PREFIX.length, -userId.length - 1), read<unknown>(k)]));

/** Exclusão da conta: apaga tudo o que a pessoa escreveu em todas as simulações. */
export function clearAllWorkdays(userId: string) {
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(WORKDAY_PREFIX) && k.endsWith(`:${userId}`))
    .forEach((k) => window.localStorage.removeItem(k));
}
