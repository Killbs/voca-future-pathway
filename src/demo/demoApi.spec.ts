import { describe, it, expect, beforeEach } from 'vitest';
import { demoApi, getDemoGuardianToken } from './demoApi';
import { demoAuth } from './demoAuth';
import { DEMO_STORIES } from './demoScenes';
import { ApiError } from '@/lib/apiError';

const adultBirth = '1995-05-10';
const minorBirth = `${new Date().getFullYear() - 15}-01-01`;

async function signupAndLogin(email: string, birthDate = adultBirth, guardianEmail?: string) {
  const res = await demoApi.signup({ email, password: 'senha123', name: 'Ana Teste', birthDate, acceptedTerms: true, guardianEmail });
  const { error } = await demoAuth.signInWithPassword({ email, password: 'senha123' });
  expect(error).toBeNull();
  return res;
}

describe('modo demo — auth e perfil', () => {
  beforeEach(() => window.localStorage.clear());

  it('cria conta no cadastro, faz login e devolve /me', async () => {
    await signupAndLogin('ana@teste.com');
    const me = await demoApi.getMe();
    expect(me.name).toBe('Ana Teste');
    expect(me.isMinor).toBe(false);
    expect(me.testResult).toBeNull();
  });

  it('exporta tudo o que a pessoa gerou, e só dela', async () => {
    await signupAndLogin('ana@teste.com');
    await demoApi.updateMe({ status: 'Universidade', preferences: { interests: ['Jogos'] } });
    await demoApi.addTestResult(5, [1, 2, 3]);
    const session = await demoApi.startSimulation('product_manager');
    const data = await demoApi.exportMe() as Record<string, never>;
    expect(data).toMatchObject({ account: { email: 'ana@teste.com', status: 'Universidade', preferences: { interests: ['Jogos'] } }, personal: { birthDate: adultBirth }, testResults: [{ resultTypeId: 5 }], simulations: [{ sessionId: session.sessionId }] });
    expect(JSON.stringify(data)).not.toMatch(/senha|password/i);
  });

  it('"começar do zero" apaga a jornada, mantém a conta e a acessibilidade e não toca em outras contas', async () => {
    await signupAndLogin('bia@teste.com');
    await demoApi.addTestResult(7, [1]);
    await signupAndLogin('ana@teste.com');
    await demoApi.updateMe({ status: 'Universidade', preferences: { interests: ['Jogos'], accessibilityPreferences: { fontSize: 'large' } } });
    await demoApi.addTestResult(5, [1]);
    await demoApi.startSimulation('product_manager');
    await demoApi.resetJourney();
    expect(await demoApi.getMe()).toMatchObject({ name: 'Ana Teste', status: null, preferences: { accessibilityPreferences: { fontSize: 'large' } }, testResult: null });
    const data = await demoApi.exportMe() as { account: { preferences: object }; simulations: unknown[] };
    expect(Object.keys(data.account.preferences)).toEqual(['accessibilityPreferences']);
    expect(data.simulations).toEqual([]);
    await demoAuth.signInWithPassword({ email: 'bia@teste.com', password: 'senha123' });
    expect((await demoApi.getMe()).testResult?.resultTypeId).toBe(7);
  });

  it('recusa e-mail duplicado com 409 e senha errada no login', async () => {
    await signupAndLogin('ana@teste.com');
    await expect(
      demoApi.signup({ email: 'ANA@teste.com', password: 'x', name: 'X', birthDate: adultBirth, acceptedTerms: true }),
    ).rejects.toMatchObject({ status: 409 });
    const { error } = await demoAuth.signInWithPassword({ email: 'ana@teste.com', password: 'errada' });
    expect(error).not.toBeNull();
  });

  it('login com e-mail novo cria conta automaticamente', async () => {
    const { error, data } = await demoAuth.signInWithPassword({ email: 'joao.silva@x.com', password: '1' });
    expect(error).toBeNull();
    expect(data.session?.user.email).toBe('joao.silva@x.com');
    expect((await demoApi.getMe()).name).toBe('Joao Silva');
  });

  it('sem sessão responde 401', async () => {
    await expect(demoApi.getMe()).rejects.toBeInstanceOf(ApiError);
    await expect(demoApi.getMe()).rejects.toMatchObject({ status: 401 });
  });

  it('persiste resultado do teste e atualizações de perfil', async () => {
    await signupAndLogin('ana@teste.com');
    await demoApi.addTestResult({ testType: 'enneagram', algorithmVersion: 'v2', resultTypeId: 4, answers: [1, 2] });
    await demoApi.updateMe({ status: 'Ensino Médio', preferences: { city: 'São Paulo' } });
    const me = await demoApi.getMe();
    expect(me.testResult?.resultTypeId).toBe(4);
    expect(me.status).toBe('Ensino Médio');
    expect(me.preferences).toMatchObject({ city: 'São Paulo' });
  });

  it('exclusão de conta apaga os dados', async () => {
    await signupAndLogin('ana@teste.com');
    await demoApi.deleteMe();
    await expect(demoApi.getMe()).rejects.toMatchObject({ status: 401 });
  });
});

describe('modo demo — menor de idade e consentimento', () => {
  beforeEach(() => window.localStorage.clear());

  it('exige e-mail do responsável para menor (400)', async () => {
    await expect(
      demoApi.signup({ email: 'teen@x.com', password: 'a', name: 'Teen', birthDate: minorBirth, acceptedTerms: true }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('bloqueia simulador (403) até o responsável confirmar', async () => {
    const res = await signupAndLogin('teen@x.com', minorBirth, 'mae@x.com');
    expect(res.guardianConsent?.confirmUrl).toContain('#/consentimento-responsavel?token=');
    await expect(demoApi.startSimulation('dev_software')).rejects.toMatchObject({ status: 403 });

    const me = await demoApi.getMe();
    const token = getDemoGuardianToken(me.id);
    expect(token).toBeTruthy();
    await demoApi.confirmGuardianConsent(token!);
    expect((await demoApi.getMe()).guardianConsentAt).not.toBeNull();
    await expect(demoApi.startSimulation('dev_software')).resolves.toMatchObject({ status: 'ongoing' });
    // token é de uso único
    await expect(demoApi.confirmGuardianConsent(token!)).rejects.toMatchObject({ status: 400 });
  });
});

describe('modo demo — simulador com roteiro pré-escrito', () => {
  beforeEach(() => window.localStorage.clear());

  it.each(Object.keys(DEMO_STORIES))('%s percorre os 5 turnos até a cena final', async (key) => {
    await signupAndLogin('ana@teste.com');
    let res = await demoApi.startSimulation(key);
    expect(res.scene.turnNumber).toBe(1);
    while (res.status === 'ongoing') {
      expect(res.scene.choices.length).toBeGreaterThan(0);
      res = await demoApi.submitSimulationChoice(res.sessionId, res.scene.choices[0].id);
    }
    expect(res.scene.turnNumber).toBe(5);
    expect(res.scene.choices).toHaveLength(0);

    const detail = await demoApi.getSimulationSession(res.sessionId);
    expect(detail.status).toBe('final');
    expect(detail.endedAt).not.toBeNull();
    await expect(demoApi.submitSimulationChoice(res.sessionId, 'a')).rejects.toMatchObject({ status: 409 });
  }, 15000);

  it('rejeita opção inválida (400), profissão desconhecida (400) e sessão de outro usuário (404)', async () => {
    await signupAndLogin('ana@teste.com');
    const res = await demoApi.startSimulation('ux_ui_designer');
    await expect(demoApi.submitSimulationChoice(res.sessionId, 'zzz')).rejects.toMatchObject({ status: 400 });
    await expect(demoApi.startSimulation('astronauta')).rejects.toMatchObject({ status: 400 });

    await demoAuth.signOut();
    await demoAuth.signInWithPassword({ email: 'outro@x.com', password: '1' });
    await expect(demoApi.getSimulationSession(res.sessionId)).rejects.toMatchObject({ status: 404 });
  });

  it('mostra o retorno da escolha anterior no início da cena seguinte', async () => {
    await signupAndLogin('ana@teste.com');
    const first = await demoApi.startSimulation('hr_manager');
    const next = await demoApi.submitSimulationChoice(first.sessionId, 'b');
    const retorno = DEMO_STORIES.hr_manager.scenes[0].choices.find((ch) => ch.id === 'b')!.retorno;
    expect(next.scene.narrative.startsWith(retorno)).toBe(true);
  });
});
