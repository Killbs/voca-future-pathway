import { supabase } from './supabaseClient';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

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

export interface TestResultResponse {
  resultTypeId: number;
  answers: number[];
  completedAt: string;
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

export const api = {
  getMe: async (): Promise<MeResponse> => {
    const res = await authedFetch('/me');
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
  addConsent: async (consentType: string, version: string): Promise<void> => {
    await authedFetch('/me/consents', { method: 'POST', body: JSON.stringify({ consentType, version }) });
  },
  addTestResult: async (resultTypeId: number, answers: number[]): Promise<TestResultResponse> => {
    const res = await authedFetch('/me/test-result', {
      method: 'POST',
      body: JSON.stringify({ resultTypeId, answers }),
    });
    return res.json();
  },
};
