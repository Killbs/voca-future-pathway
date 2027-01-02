/**
 * Modo demonstração — build estático para compartilhar a plataforma sem
 * backend (NestJS), sem Supabase e sem chamadas à Anthropic.
 *
 * Ativado só em build com `VITE_DEMO_MODE=true` (`npm run build:demo`).
 * Nesse modo, `supabase.auth` e `api` são trocados por implementações em
 * memória/localStorage (ver demoAuth.ts e demoApi.ts). Nada aqui é usado no
 * build normal, e nenhum dado sai do navegador de quem está testando.
 */
export const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

const STORAGE_PREFIX = 'seufuturo-demo:';

function log(level: 'info' | 'warn' | 'error', message: string, extra?: Record<string, unknown>) {
  const line = JSON.stringify({ level, scope: 'demo', message, ...extra });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.info(line);
}

export const demoLog = log;

export function readDemo<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (error) {
    log('warn', 'falha ao ler localStorage', { key, error: String(error) });
    return fallback;
  }
}

export function writeDemo(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (error) {
    log('warn', 'falha ao gravar localStorage', { key, error: String(error) });
  }
}

export function removeDemo(key: string): void {
  try {
    window.localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    /* ignore */
  }
}

/** Chaves (sem o prefixo do demo) que começam com `start`. */
export function demoKeys(start: string): string[] {
  return Object.keys(window.localStorage).filter((key) => key.startsWith(STORAGE_PREFIX + start)).map((key) => key.slice(STORAGE_PREFIX.length));
}

/** Atraso curto para a UI mostrar estados de loading como no ambiente real. */
export const demoDelay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
