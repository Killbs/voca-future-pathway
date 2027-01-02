import type { CreateTestResultPayload, MeResponse } from '@/lib/api';

/**
 * Resultado do teste feito por visitante (sem sessão), guardado até ele criar
 * a conta ou entrar. sessionStorage, e não localStorage, de propósito: em
 * computador compartilhado (escola), o resultado some ao fechar a aba em vez
 * de ser anexado à conta da próxima pessoa. Nada sai do navegador até o login.
 */
const KEY = 'seufuturo:pending-test-result';
const NAME_KEY = 'seufuturo:pending-test-name';

function logWarn(message: string, error: unknown) {
  console.warn(JSON.stringify({ level: 'warn', scope: 'pending-test-result', message, error: String(error) }));
}

export function savePendingTestResult(payload: CreateTestResultPayload): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(payload));
  } catch (error) {
    logWarn('falha ao guardar resultado pendente', error);
  }
}

export function readPendingTestResult(): CreateTestResultPayload | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CreateTestResultPayload | null;
    return parsed && Array.isArray(parsed.answers) ? parsed : null;
  } catch (error) {
    logWarn('falha ao ler resultado pendente', error);
    return null;
  }
}

export function clearPendingTestResult(): void {
  try {
    window.sessionStorage.removeItem(NAME_KEY);
    window.sessionStorage.removeItem(KEY);
  } catch (error) {
    logWarn('falha ao limpar resultado pendente', error);
  }
}

/** Nome dito no teste, só para já vir preenchido no cadastro. Some com o resultado pendente. */
export function savePendingName(name: string): void {
  try {
    window.sessionStorage.setItem(NAME_KEY, name);
  } catch (error) {
    logWarn('falha ao guardar nome', error);
  }
}

export function readPendingName(): string {
  try {
    return window.sessionStorage.getItem(NAME_KEY) ?? '';
  } catch (error) {
    logWarn('falha ao ler nome', error);
    return '';
  }
}

interface PendingResultApi {
  getMe: () => Promise<MeResponse>;
  addTestResult: (payload: CreateTestResultPayload) => Promise<unknown>;
}

/**
 * Busca o perfil e, se houver resultado pendente, anexa-o à conta antes de
 * devolver — assim o painel já abre com a persona, sem piscar "faça o teste".
 * Conta que já tem persona nunca é sobrescrita: `onKeptExisting` avisa.
 * Falha ao salvar não derruba o login; o pendente fica para a próxima busca.
 */
export function getMeAttachingPendingResult(
  api: PendingResultApi,
  onKeptExisting?: () => void,
): Promise<MeResponse> {
  const pending = readPendingTestResult();
  return pending ? attachPending(api, pending, onKeptExisting) : api.getMe();
}

async function attachPending(
  api: PendingResultApi,
  pending: CreateTestResultPayload,
  onKeptExisting?: () => void,
): Promise<MeResponse> {
  const me = await api.getMe();

  if (me.testResult) {
    clearPendingTestResult();
    onKeptExisting?.();
    return me;
  }

  try {
    await api.addTestResult(pending);
  } catch (error) {
    logWarn('falha ao anexar resultado pendente à conta', error);
    return me;
  }
  clearPendingTestResult();
  return api.getMe();
}
