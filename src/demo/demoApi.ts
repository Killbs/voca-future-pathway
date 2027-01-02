import type {
  api as RealApi,
  CreateTestResultPayload,
  MeResponse,
  SessionSceneResponse,
  SimulationMessageDto,
  SimulationSessionDetail,
  SignupPayload,
  SignupResponse,
  TestResultResponse,
  TestType,
  SceneDto,
} from '@/lib/api';
import { ApiError } from '@/lib/apiError';
import { createAccount, deleteAccountById, findAccountById, getAccounts, getDemoSession, saveAccount } from './demoAuth';
import { demoDelay, demoKeys, demoLog, newId, readDemo, removeDemo, writeDemo } from './demoMode';
import { DEMO_STORIES } from './demoScenes';

/**
 * Implementação em navegador do contrato de `api` (src/lib/api.ts) para o
 * modo demo. Mesmas assinaturas e mesmos códigos de erro (401/403/404/409)
 * do backend NestJS, para que as telas tratem tudo igual.
 */

interface DemoProfile {
  avatarUrl: string | null;
  status: string | null;
  preferences: Record<string, unknown>;
  name?: string;
}

interface DemoSimSession {
  sessionId: string;
  userId: string;
  professionKey: string;
  turn: number;
  status: 'ongoing' | 'final';
  startedAt: string;
  endedAt: string | null;
  lastRetorno: string | null;
  messages: SimulationMessageDto[];
}

const profileKey = (userId: string) => `profile:${userId}`;
const testsKey = (userId: string) => `tests:${userId}`;
const simKey = (sessionId: string) => `sim:${sessionId}`;
const guardianTokensKey = 'guardian-tokens';

function isMinorFromBirthDate(birthDate: string | null): boolean {
  if (!birthDate) return false;
  const birth = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return false;
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - 18);
  return birth > limit;
}

function requireUserId(): string {
  const session = getDemoSession();
  if (!session) throw new ApiError('Sessão expirada. Faça login novamente.', 401);
  return session.user.id;
}

function requireConsent(userId: string) {
  const account = findAccountById(userId);
  if (account && isMinorFromBirthDate(account.birthDate) && !account.guardianConsentAt) {
    throw new ApiError('Esta funcionalidade precisa da autorização do responsável.', 403);
  }
}

function getProfile(userId: string): DemoProfile {
  return readDemo<DemoProfile>(profileKey(userId), { avatarUrl: null, status: null, preferences: {} });
}

function latestTest(userId: string, testType: TestType): TestResultResponse | null {
  const all = readDemo<TestResultResponse[]>(testsKey(userId), []);
  return all.filter((t) => t.testType === testType).at(-1) ?? null;
}

function buildMe(userId: string): MeResponse {
  const account = findAccountById(userId);
  if (!account) throw new ApiError('Usuário não encontrado.', 404);
  const profile = getProfile(userId);
  return {
    id: account.id,
    name: profile.name ?? account.name,
    avatarUrl: profile.avatarUrl,
    plan: 'Gratuito',
    status: profile.status,
    preferences: profile.preferences,
    isMinor: isMinorFromBirthDate(account.birthDate),
    guardianConsentAt: account.guardianConsentAt,
    testResult: latestTest(userId, 'enneagram'),
  };
}

function sceneFor(session: DemoSimSession): SceneDto {
  const story = DEMO_STORIES[session.professionKey];
  const scene = story.scenes[session.turn - 1];
  const narrative = session.lastRetorno ? `${session.lastRetorno}\n\n${scene.narrative}` : scene.narrative;
  return {
    narrative,
    choices: scene.choices.map(({ id, label }) => ({ id, label })),
    sceneStatus: session.turn >= story.scenes.length ? 'final' : 'ongoing',
    turnNumber: session.turn,
  };
}

function loadSim(sessionId: string, userId: string): DemoSimSession {
  const session = readDemo<DemoSimSession | null>(simKey(sessionId), null);
  if (!session || session.userId !== userId) throw new ApiError('Sessão de simulação não encontrada.', 404);
  return session;
}

const demoSimulations = (userId: string) =>
  demoKeys('sim:').map((key) => readDemo<DemoSimSession | null>(key, null)).filter((session): session is DemoSimSession => session?.userId === userId);

/** Usado pelo atalho do modo demo em RequiresGuardianConsent. */
export function getDemoGuardianToken(userId: string): string | null {
  const tokens = readDemo<Record<string, string>>(guardianTokensKey, {});
  return Object.entries(tokens).find(([, uid]) => uid === userId)?.[0] ?? null;
}

export const demoApi: typeof RealApi = {
  signup: async (payload: SignupPayload): Promise<SignupResponse> => {
    await demoDelay();
    const email = payload.email.trim().toLowerCase();
    if (getAccounts()[email]) throw new ApiError('Este e-mail já está cadastrado.', 409);
    if (!payload.acceptedTerms) throw new ApiError('É preciso aceitar os termos de uso.', 400);
    const minor = isMinorFromBirthDate(payload.birthDate);
    if (minor && !payload.guardianEmail) {
      throw new ApiError('E-mail do responsável é obrigatório para menores de idade.', 400);
    }
    const account = createAccount({
      email,
      password: payload.password,
      name: payload.name,
      birthDate: payload.birthDate,
      guardianEmail: payload.guardianEmail ?? null,
    });
    demoLog('info', 'cadastro demo concluído', { userId: account.id, isMinor: minor });

    if (!minor) return { userId: account.id, email: account.email };

    const token = newId();
    const tokens = readDemo<Record<string, string>>(guardianTokensKey, {});
    tokens[token] = account.id;
    writeDemo(guardianTokensKey, tokens);
    const base = `${window.location.origin}${window.location.pathname}`;
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    return {
      userId: account.id,
      email: account.email,
      guardianConsent: { required: true, confirmUrl: `${base}#/consentimento-responsavel?token=${token}`, expiresAt },
    };
  },

  getMe: async () => {
    await demoDelay(150);
    return buildMe(requireUserId());
  },

  getTestResult: async (testType: TestType = 'enneagram') => {
    await demoDelay(150);
    return latestTest(requireUserId(), testType);
  },

  updateMe: async (patch) => {
    await demoDelay(150);
    const userId = requireUserId();
    const profile = getProfile(userId);
    const next: DemoProfile = {
      ...profile,
      ...(patch.name !== undefined ? { name: patch.name } : {}),
      ...(patch.avatarUrl !== undefined ? { avatarUrl: patch.avatarUrl } : {}),
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      preferences: { ...profile.preferences, ...(patch.preferences ?? {}) },
    };
    writeDemo(profileKey(userId), next);
    return buildMe(userId);
  },

  deleteMe: async () => {
    await demoDelay();
    const userId = requireUserId();
    removeDemo(profileKey(userId));
    removeDemo(testsKey(userId));
    demoSimulations(userId).forEach((session) => removeDemo(simKey(session.sessionId)));
    deleteAccountById(userId);
    demoLog('info', 'conta demo excluída', { userId });
  },

  exportMe: async () => {
    await demoDelay();
    const userId = requireUserId();
    const account = findAccountById(userId);
    const profile = getProfile(userId);
    return {
      exportedAt: new Date().toISOString(),
      account: { id: userId, email: account?.email ?? null, name: profile.name ?? account?.name, status: profile.status, preferences: profile.preferences, createdAt: account?.createdAt },
      personal: { birthDate: account?.birthDate ?? null, guardianEmail: account?.guardianEmail ?? null, guardianConsentAt: account?.guardianConsentAt ?? null },
      testResults: readDemo<TestResultResponse[]>(testsKey(userId), []),
      simulations: demoSimulations(userId),
    };
  },

  resetJourney: async () => {
    await demoDelay();
    const userId = requireUserId();
    const profile = getProfile(userId);
    const { accessibilityPreferences, accountType } = profile.preferences;
    writeDemo(profileKey(userId), { ...profile, status: null, preferences: { ...(accessibilityPreferences ? { accessibilityPreferences } : {}), ...(accountType ? { accountType } : {}) } });
    removeDemo(testsKey(userId));
    demoSimulations(userId).forEach((session) => removeDemo(simKey(session.sessionId)));
    demoLog('info', 'jornada demo reiniciada', { userId });
  },

  addConsent: async () => {
    await demoDelay(100);
    requireUserId();
  },

  addTestResult: (async (arg1: number | CreateTestResultPayload, arg2?: number[]) => {
    await demoDelay();
    const userId = requireUserId();
    const payload: CreateTestResultPayload =
      typeof arg1 === 'number' ? { resultTypeId: arg1, answers: arg2 ?? [] } : arg1;
    const result: TestResultResponse = {
      resultTypeId: payload.resultTypeId ?? null,
      answers: payload.answers ?? [],
      completedAt: new Date().toISOString(),
      testType: payload.testType ?? 'enneagram',
      algorithmVersion: payload.algorithmVersion ?? 'v1',
      resultPayload: payload.resultPayload ?? null,
    };
    const all = readDemo<TestResultResponse[]>(testsKey(userId), []);
    writeDemo(testsKey(userId), [...all, result]);
    return result;
  }) as typeof RealApi.addTestResult,

  confirmGuardianConsent: async (token: string) => {
    await demoDelay();
    const tokens = readDemo<Record<string, string>>(guardianTokensKey, {});
    const userId = tokens[token];
    const account = userId ? findAccountById(userId) : undefined;
    if (!account) throw new ApiError('Link de confirmação inválido ou expirado.', 400);
    saveAccount({ ...account, guardianConsentAt: new Date().toISOString() });
    delete tokens[token];
    writeDemo(guardianTokensKey, tokens);
  },

  startSimulation: async (professionKey: string): Promise<SessionSceneResponse> => {
    await demoDelay(600);
    const userId = requireUserId();
    requireConsent(userId);
    if (!DEMO_STORIES[professionKey]) throw new ApiError('Profissão sem simulação disponível.', 400);
    const now = new Date().toISOString();
    const session: DemoSimSession = {
      sessionId: newId(),
      userId,
      professionKey,
      turn: 1,
      status: 'ongoing',
      startedAt: now,
      endedAt: null,
      lastRetorno: null,
      messages: [],
    };
    const scene = sceneFor(session);
    session.messages.push({ role: 'assistant', turnNumber: 1, content: scene, createdAt: now });
    writeDemo(simKey(session.sessionId), session);
    return { sessionId: session.sessionId, status: scene.sceneStatus, scene };
  },

  submitSimulationChoice: async (sessionId: string, choiceId: string): Promise<SessionSceneResponse> => {
    await demoDelay(700);
    const userId = requireUserId();
    requireConsent(userId);
    const session = loadSim(sessionId, userId);
    if (session.status === 'final') throw new ApiError('Esta simulação já terminou.', 409);
    const current = DEMO_STORIES[session.professionKey].scenes[session.turn - 1];
    const choice = current.choices.find((ch) => ch.id === choiceId);
    if (!choice) throw new ApiError('Opção inválida para esta cena.', 400);

    const now = new Date().toISOString();
    session.messages.push({ role: 'user', turnNumber: session.turn, content: { choiceId }, createdAt: now });
    session.turn += 1;
    session.lastRetorno = choice.retorno;
    const scene = sceneFor(session);
    session.status = scene.sceneStatus;
    if (scene.sceneStatus === 'final') session.endedAt = now;
    session.messages.push({ role: 'assistant', turnNumber: session.turn, content: scene, createdAt: now });
    writeDemo(simKey(sessionId), session);
    return { sessionId, status: session.status, scene };
  },

  getSimulationSession: async (sessionId: string): Promise<SimulationSessionDetail> => {
    await demoDelay(200);
    const userId = requireUserId();
    const session = loadSim(sessionId, userId);
    return {
      sessionId,
      status: session.status,
      professionKey: session.professionKey,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      currentScene: sceneFor(session),
      messages: session.messages,
    };
  },
};
