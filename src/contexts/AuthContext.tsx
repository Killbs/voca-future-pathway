import React, { createContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';
import { api, CreateTestResultPayload } from '@/lib/api';
import { getOrCreateMockExtras, updateMockExtras, clearMockExtras, MockUserExtras } from '@/lib/mockUserExtras';
import { EnneagramType, enneagramTypes } from '@/data/enneagramTypes';
import { WingResult } from '@/utils/enneagramCalculator';

/**
 * Metadados extras do Eneagrama v2 endurecido (docs/eneagrama-teste-completo.md,
 * seções 5-7) — `null` para resultados v1 ou quando não há teste feito.
 * `tiedTypeIds` só é não-nulo em caso de empate real (seção 7.2): nesse caso
 * `enneagramResult` (abaixo) já resolve para o tipo de menor id entre os
 * empatados, só para que telas que assumem um único resultado (Reports,
 * Dashboard) continuem funcionando sem mudança — a tela de resultado do
 * teste (`TestResults.tsx`) é que usa `tiedTypeIds` para exibir o resultado
 * duplo de verdade, em vez de esconder o empate.
 */
export interface EnneagramV2Meta {
  wing: WingResult | null;
  secondaryTendencyTypeId: number | null;
  inconsistentTypeIds: number[];
  isTie: boolean;
  tiedTypeIds: number[] | null;
}

export interface User extends MockUserExtras {
  /**
   * Vem do resultado real do teste vocacional persistido no backend
   * (`GET /me` → `testResult`), não do mock — ver `saveTestResult`. Em caso
   * de empate real no Eneagrama v2 (ver `enneagramV2.isTie`), resolve para o
   * tipo de menor id entre os empatados — nunca `null` só por causa do
   * empate, pra não quebrar quem só lê `enneagramResult` (Reports, Dashboard).
   */
  enneagramResult: EnneagramType | null;
  /** `null` para resultado v1 ou ausente — ver `EnneagramV2Meta`. */
  enneagramV2: EnneagramV2Meta | null;
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  plan: 'Gratuito' | 'Premium';
  status?: 'Ensino Médio' | 'Universidade' | 'Transição de Carreira' | 'Já no mercado';
  isMinor: boolean;
  /**
   * `null` enquanto o responsável não confirmou (ou o usuário não é
   * menor/não precisa disso). Usado por `RequiresGuardianConsent` para
   * bloquear simulador/mentorias/comunidades — ver docs/backlog.md, item
   * P0 "Gating de features para menor + consentimento do responsável".
   */
  guardianConsentAt: string | null;
  areasOfInterest?: string[];
  targetProfession?: string;
  country?: string;
  state?: string;
  city?: string;
  journeyObjective?: 'Explorar' | 'Escolher profissão' | 'Me desenvolver' | 'Buscar vaga';
  notificationPreferences?: {
    newPaths?: boolean;
    newJobs?: boolean;
    communityUpdates?: boolean;
    mentorshipInvites?: boolean;
    challenges?: boolean;
  };
  notificationChannel?: 'email' | 'push' | 'platform';
  accessibilityPreferences?: {
    theme?: 'light' | 'dark' | 'system';
    animations?: boolean;
    fontSize?: 'small' | 'medium' | 'large';
    voiceOver?: boolean;
  };
}

interface AuthContextType {
  isAuthenticated: boolean;
  /** true enquanto a sessão está sendo hidratada ou o perfil está sendo buscado — ver ProtectedRoute. */
  isLoading: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updatedData: Partial<User>) => Promise<void>;
  /** DELETE /me real — LGPD Art. 18. Não existia no contexto original. */
  deleteAccount: () => Promise<void>;
  /**
   * Persiste o resultado de uma tentativa do teste vocacional via
   * POST /me/test-result e atualiza `user.enneagramResult`. No-op se não
   * houver sessão (usuário anônimo em /teste continua vendo o resultado só
   * localmente, ver EnneagramTest.tsx). Duas formas, mesmo racional de
   * `api.addTestResult`: `(resultTypeId, answers)` — formato antigo (v1),
   * `(payload)` — forma genérica usada pelo Eneagrama v2 (asa, tendência
   * secundária, consistência, empate — ver `resultPayload`).
   */
  saveTestResult: {
    (resultTypeId: number, answers: number[]): Promise<void>;
    (payload: CreateTestResultPayload): Promise<void>;
  };
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Campos "de perfil comum", persistidos como coluna própria em profiles.
const CORE_KEYS = ['name', 'avatarUrl', 'status'] as const;
// Campos sem coluna própria ainda — persistidos em profiles.preferences (JSONB catch-all), ver docs/architecture.md.
const PREFERENCE_KEYS = [
  'areasOfInterest',
  'targetProfession',
  'country',
  'state',
  'city',
  'journeyObjective',
  'notificationPreferences',
  'notificationChannel',
  'accessibilityPreferences',
] as const;
// Fora de escopo deste corte — continuam mock, só localStorage (ver src/lib/mockUserExtras.ts).
// enneagramResult NÃO está aqui: vem do resultado real persistido no backend.
const MOCK_EXTRA_KEYS = ['hobbies', 'achievements', 'mascotId'] as const;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setSessionLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const meQuery = useQuery({
    queryKey: ['me', session?.user.id],
    queryFn: api.getMe,
    enabled: !!session,
    // Perfil próprio muda pouco durante uma sessão; evita refetch agressivo.
    staleTime: 60_000,
  });

  const user: User | null = useMemo(() => {
    if (!session || !meQuery.data) return null;

    const extras = getOrCreateMockExtras(session.user.id);
    const preferences = (meQuery.data.preferences ?? {}) as Partial<User>;
    const testResult = meQuery.data.testResult;

    let enneagramResult: EnneagramType | null = null;
    let enneagramV2: EnneagramV2Meta | null = null;

    if (testResult && (testResult.testType ?? 'enneagram') === 'enneagram') {
      if (testResult.algorithmVersion === 'v2') {
        const payload = (testResult.resultPayload ?? {}) as {
          wing?: WingResult | null;
          secondaryTendency?: number | null;
          isTie?: boolean;
          tiedTypeIds?: number[] | null;
          inconsistentTypeIds?: number[];
        };
        const isTie = Boolean(payload.isTie);
        const tiedTypeIds = isTie && payload.tiedTypeIds && payload.tiedTypeIds.length > 0
          ? [...payload.tiedTypeIds].sort((a, b) => a - b)
          : null;
        // Reports/Dashboard leem só `enneagramResult` — em empate real, usa
        // o de menor id como "principal" pra não quebrar essas telas (ver
        // comentário em EnneagramV2Meta). O resultado duplo de verdade só
        // aparece via `enneagramV2.tiedTypeIds` (TestResults.tsx).
        const primaryTypeId = testResult.resultTypeId ?? tiedTypeIds?.[0] ?? null;
        enneagramResult = primaryTypeId != null ? (enneagramTypes.find((type) => type.id === primaryTypeId) ?? null) : null;
        enneagramV2 = {
          wing: payload.wing ?? null,
          secondaryTendencyTypeId: payload.secondaryTendency ?? null,
          inconsistentTypeIds: payload.inconsistentTypeIds ?? [],
          isTie,
          tiedTypeIds,
        };
      } else {
        enneagramResult = testResult.resultTypeId != null ? (enneagramTypes.find((type) => type.id === testResult.resultTypeId) ?? null) : null;
      }
    }

    return {
      id: meQuery.data.id,
      email: session.user.email ?? '',
      name: meQuery.data.name,
      avatarUrl: meQuery.data.avatarUrl ?? undefined,
      plan: (meQuery.data.plan as User['plan']) ?? 'Gratuito',
      status: (meQuery.data.status as User['status']) ?? undefined,
      isMinor: meQuery.data.isMinor,
      guardianConsentAt: meQuery.data.guardianConsentAt ?? null,
      ...preferences,
      ...extras,
      enneagramResult,
      enneagramV2,
    };
  }, [session, meQuery.data]);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const logout = async () => {
    if (session) clearMockExtras(session.user.id);
    await supabase.auth.signOut();
    queryClient.removeQueries({ queryKey: ['me'] });
    // Redireciona para a home page após o logout para uma melhor UX.
    window.location.href = '/';
  };

  const updateUser = async (updatedData: Partial<User>) => {
    if (!session || !user) return;

    const corePatch: Record<string, unknown> = {};
    const preferencesPatch: Record<string, unknown> = {};
    const mockPatch: Partial<MockUserExtras> = {};

    for (const [key, value] of Object.entries(updatedData)) {
      if ((CORE_KEYS as readonly string[]).includes(key)) {
        corePatch[key] = value;
      } else if ((PREFERENCE_KEYS as readonly string[]).includes(key)) {
        preferencesPatch[key] = value;
      } else if ((MOCK_EXTRA_KEYS as readonly string[]).includes(key)) {
        (mockPatch as Record<string, unknown>)[key] = value;
      }
      // demais chaves (id, email, plan, isMinor, guardianConsentAt) são geridas pelo backend/Supabase e ignoradas aqui.
    }

    if (Object.keys(mockPatch).length > 0) {
      updateMockExtras(session.user.id, mockPatch);
    }

    if (Object.keys(corePatch).length > 0 || Object.keys(preferencesPatch).length > 0) {
      await api.updateMe({
        ...corePatch,
        ...(Object.keys(preferencesPatch).length > 0 ? { preferences: preferencesPatch } : {}),
      });
    }

    await queryClient.invalidateQueries({ queryKey: ['me'] });
  };

  const saveTestResult = (async (arg1: number | CreateTestResultPayload, arg2?: number[]) => {
    if (!session) return;
    if (typeof arg1 === 'number') {
      await api.addTestResult(arg1, arg2 ?? []);
    } else {
      await api.addTestResult(arg1);
    }
    await queryClient.invalidateQueries({ queryKey: ['me'] });
  }) as AuthContextType['saveTestResult'];

  const deleteAccount = async () => {
    if (!session) return;
    await api.deleteMe();
    clearMockExtras(session.user.id);
    await supabase.auth.signOut();
    queryClient.removeQueries({ queryKey: ['me'] });
    window.location.href = '/';
  };

  const isAuthenticated = !!session;
  const isLoading = sessionLoading || (!!session && meQuery.isLoading);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, isLoading, user, login, logout, updateUser, deleteAccount, saveTestResult }}
    >
      {children}
    </AuthContext.Provider>
  );
};
