import { supabase } from './supabaseClient';
import { isDemoMode } from '@/demo/demoMode';
import { demoApi } from '@/demo/demoApi';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:3001';

export { ApiError } from './apiError';
import { ApiError } from './apiError';

/**
 * Fetch autenticado contra o backend NestJS, anexando o token de sessão do
 * Supabase. Usado por tudo que não seja login/signup/logout puros (esses
 * ficam direto no SDK do Supabase — ver docs/architecture.md).
 */
async function authedFetch(path: string, init?: RequestInit): Promise<Response> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(body.message ?? `Erro ${response.status}`, response.status);
  }

  return response;
}

/**
 * Discriminador do teste vocacional. `resultPayload` guarda o formato de
 * resultado que não cabe em `resultTypeId`/`answers` — ex. um RIASEC
 * (`{ code, dimensionScores }`) ou um Eneagrama v2 (asa/consistência/
 * empate — ver docs/eneagrama-teste-completo.md). Nenhum componente
 * existente precisa ler `testType`/`algorithmVersion`/`resultPayload` hoje;
 * eles existem só para os dois testes novos (Eneagrama v2, RIASEC),
 * implementados em paralelo por outros agentes — ver
 * docs/architecture.md, seção "Generalização de test_results".
 */
export type TestType = 'enneagram' | 'riasec';

export interface TestResultResponse {
  /**
   * 1-9 (Eneagrama). `null` quando o resultado não tem um único tipo
   * dominante (RIASEC, ou um Eneagrama v2 com empate real — ver
   * `resultPayload` nesses casos). Componentes que só lidam com Eneagrama
   * v1 (`ReportsPage.tsx`, `DashboardPage.tsx` etc.) continuam funcionando
   * sem mudança: para eles `resultTypeId` nunca é `null` na prática, já que
   * só gravam nesse formato.
   */
  resultTypeId: number | null;
  answers: number[];
  completedAt: string;
  testType: TestType;
  algorithmVersion: string;
  resultPayload: Record<string, unknown> | null;
}

export interface MeResponse {
  id: string;
  name: string;
  avatarUrl: string | null;
  plan: string;
  status: string | null;
  preferences: Record<string, unknown>;
  isMinor: boolean;
  guardianConsentAt: string | null;
  testResult: TestResultResponse | null;
}

export interface SignupPayload {
  email: string;
  password: string;
  name: string;
  /** ISO (YYYY-MM-DD). */
  birthDate: string;
  acceptedTerms: boolean;
  /** Obrigatório (o backend valida de verdade) quando birthDate indica menor de idade. */
  guardianEmail?: string;
}

export interface SignupResponse {
  userId: string;
  email: string;
  /**
   * Só presente quando o titular do cadastro é menor de idade — ver
   * AuthService.signup no backend. `confirmUrl`/`expiresAt` podem vir
   * `null` se a emissão do token falhar (signup em si não é desfeito).
   *
   * FURO TEMPORÁRIO documentado (sem infra de e-mail real — ver
   * docs/architecture.md): o link de confirmação do responsável vem aqui
   * na resposta em vez de ser só enviado por e-mail.
   */
  guardianConsent?: {
    required: true;
    confirmUrl: string | null;
    expiresAt: string | null;
  };
}

export interface SceneChoice {
  id: string;
  label: string;
}

/**
 * Formato único que o backend devolve para cada cena (já passou pelo
 * classificador de segurança — Haiku 4.5 — antes de chegar aqui). Nunca
 * texto livre do usuário: a interação é só escolher entre `choices` (ver
 * SimulatorController/SimulatorService no backend).
 */
export interface SceneDto {
  narrative: string;
  choices: SceneChoice[];
  sceneStatus: 'ongoing' | 'final';
  turnNumber: number;
}

export interface SessionSceneResponse {
  sessionId: string;
  status: 'ongoing' | 'final';
  scene: SceneDto;
}

export interface SimulationMessageDto {
  role: 'assistant' | 'user';
  turnNumber: number;
  content: unknown;
  createdAt: string;
}

export interface SimulationSessionDetail {
  sessionId: string;
  status: 'ongoing' | 'final';
  professionKey: string;
  startedAt: string;
  endedAt: string | null;
  currentScene: SceneDto | null;
  messages: SimulationMessageDto[];
}

/**
 * Payload de POST /me/test-result — espelha `CreateTestResultDto` no
 * backend. `testType` omitido = `"enneagram"` (compatibilidade com o
 * formato antigo, `{ resultTypeId, answers }`); `"riasec"` exige
 * `resultPayload` no formato `{ code, dimensionScores }`. Ver
 * `MeService.addTestResult` no backend para a validação completa.
 */
export interface CreateTestResultPayload {
  testType?: TestType;
  algorithmVersion?: string;
  resultTypeId?: number;
  answers?: number[];
  resultPayload?: Record<string, unknown>;
}

const realApi = {
  /**
   * Chamada pública (sem token) — não há sessão ainda nesse ponto do fluxo.
   * Ver docs/architecture.md: front usa o SDK do Supabase direto pra
   * login/logout, mas signup passa pelo backend porque grava birth_date
   * (sensitive_data) e o consentimento LGPD (consents) atomicamente com a
   * criação do usuário.
   */
  signup: async (payload: SignupPayload): Promise<SignupResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new ApiError(body.message ?? `Erro ${response.status}`, response.status);
    }

    return response.json();
  },
  getMe: async (): Promise<MeResponse> => {
    const res = await authedFetch('/me');
    return res.json();
  },
  /**
   * `GET /me/test-result?testType=...` — resultado mais recente daquele
   * teste, ou `null` se o usuário ainda não fez (200 com corpo `null`, não
   * 404 — ver `MeService.getLatestTestResult` no backend). Omitir `testType`
   * equivale a `"enneagram"` (mesmo comportamento de `getMe().testResult`),
   * mas o uso real disso é buscar o RIASEC separadamente, sem interferir no
   * que `GET /me` expõe para o Eneagrama.
   */
  getTestResult: async (testType: TestType = 'enneagram'): Promise<TestResultResponse | null> => {
    const res = await authedFetch(`/me/test-result?testType=${testType}`);
    return res.json();
  },
  updateMe: async (patch: {
    name?: string;
    avatarUrl?: string;
    status?: string;
    preferences?: Record<string, unknown>;
  }): Promise<MeResponse> => {
    const res = await authedFetch('/me', { method: 'PATCH', body: JSON.stringify(patch) });
    return res.json();
  },
  deleteMe: async (): Promise<void> => {
    await authedFetch('/me', { method: 'DELETE' });
  },
  /** Tudo o que guardamos sobre a pessoa (LGPD, art. 18). */
  exportMe: async (): Promise<Record<string, unknown>> => {
    const res = await authedFetch('/me/export');
    return res.json();
  },
  /** Apaga testes, simulações e escolhas; a conta continua. */
  resetJourney: async (): Promise<void> => {
    await authedFetch('/me/journey', { method: 'DELETE' });
  },
  addConsent: async (consentType: string, version: string): Promise<void> => {
    await authedFetch('/me/consents', { method: 'POST', body: JSON.stringify({ consentType, version }) });
  },
  /**
   * Duas formas de chamar, para não quebrar nenhum caller existente:
   *   - `addTestResult(resultTypeId, answers)` — assinatura antiga, ainda
   *     usada por `AuthContext.saveTestResult` (Eneagrama v1). Equivale a
   *     `{ resultTypeId, answers }` (testType/algorithmVersion default no
   *     backend).
   *   - `addTestResult(payload)` — forma genérica, para os testes novos
   *     (RIASEC, Eneagrama v2) que outros agentes vão consumir depois desta
   *     tarefa.
   */
  addTestResult: (async (
    arg1: number | CreateTestResultPayload,
    arg2?: number[],
  ): Promise<TestResultResponse> => {
    const payload: CreateTestResultPayload =
      typeof arg1 === 'number' ? { resultTypeId: arg1, answers: arg2 ?? [] } : arg1;

    const res = await authedFetch('/me/test-result', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.json();
  }) as {
    (resultTypeId: number, answers: number[]): Promise<TestResultResponse>;
    (payload: CreateTestResultPayload): Promise<TestResultResponse>;
  },
  /**
   * Chamada pública (sem token) — quem confirma é o responsável clicando
   * no link, não o titular da conta (que pode nem estar logado nesse
   * navegador). Ver GuardianConsentController no backend.
   */
  confirmGuardianConsent: async (token: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/guardian-consent/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new ApiError(body.message ?? `Erro ${response.status}`, response.status);
    }
  },
  /**
   * Simulador de Carreira (IA) — `professionKey` é uma das 5 chaves com
   * simulação real (docs/backlog.md, backend/src/simulator/story-beats/),
   * validada no backend contra uma allowlist fechada (`StartSessionDto`)
   * antes de qualquer chamada à Anthropic — nunca texto livre interpretado,
   * evitando prompt injection via nome de profissão. Atrás de
   * `JwtAuthGuard`+`RequiresGuardianConsentGuard` no backend: usuário
   * deslogado ou menor sem consentimento do responsável recebe 401/403
   * (ver SimulationSessionPage, que trata esses erros).
   */
  startSimulation: async (professionKey: string): Promise<SessionSceneResponse> => {
    const res = await authedFetch('/simulator/sessions', {
      method: 'POST',
      body: JSON.stringify({ professionKey }),
    });
    return res.json();
  },
  /** `choiceId` precisa ser uma das `choices` da última cena — o backend valida. */
  submitSimulationChoice: async (sessionId: string, choiceId: string): Promise<SessionSceneResponse> => {
    const res = await authedFetch(`/simulator/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ choiceId }),
    });
    return res.json();
  },
  /** Recarrega o estado de uma sessão em andamento (ex.: F5 no meio da simulação). */
  getSimulationSession: async (sessionId: string): Promise<SimulationSessionDetail> => {
    const res = await authedFetch(`/simulator/sessions/${sessionId}`);
    return res.json();
  },
};

/** No modo demo (VITE_DEMO_MODE=true) as chamadas são atendidas no navegador — ver src/demo/demoApi.ts. */
export const api: typeof realApi = isDemoMode ? demoApi : realApi;
