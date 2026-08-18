import { MeService } from './me.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SupabaseAdminService } from '../auth/supabase-admin.service';

describe('MeService', () => {
  let prisma: {
    $queryRaw: jest.Mock;
    profile: { findUnique: jest.Mock };
    consent: { create: jest.Mock };
    testResult: { findFirst: jest.Mock; create: jest.Mock };
  };
  let profiles: jest.Mocked<Pick<ProfilesService, 'ensureProfile' | 'deleteProfile' | 'recordConsent'>>;
  let supabaseAdmin: { client: { auth: { admin: { deleteUser: jest.Mock } } } };
  let service: MeService;

  beforeEach(() => {
    prisma = {
      $queryRaw: jest.fn(),
      profile: { findUnique: jest.fn() },
      consent: { create: jest.fn() },
      testResult: { findFirst: jest.fn(), create: jest.fn() },
    };
    profiles = {
      ensureProfile: jest.fn(),
      deleteProfile: jest.fn(),
      recordConsent: jest.fn(),
    };
    supabaseAdmin = { client: { auth: { admin: { deleteUser: jest.fn() } } } };

    // Default: sem resultado de teste salvo — os testes de getMe que não são
    // sobre testResult não precisam se preocupar com esse mock.
    prisma.testResult.findFirst.mockResolvedValue(null);

    service = new MeService(
      prisma as unknown as PrismaService,
      profiles as unknown as ProfilesService,
      supabaseAdmin as unknown as SupabaseAdminService,
    );
  });

  describe('getMe — is_minor sempre derivado, nunca lido de coluna armazenada', () => {
    it('devolve isMinor=true quando a view calcula usuário menor de idade', async () => {
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-1',
        name: 'Bia',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as any);
      prisma.$queryRaw.mockResolvedValue([
        { user_id: 'user-1', birth_date: new Date('2010-01-01'), gender: null, guardian_email: null, guardian_consent_at: null, is_minor: true },
      ]);

      const result = await service.getMe('user-1', 'bia@example.com');

      expect(result.isMinor).toBe(true);
      expect(result.guardianConsentAt).toBeNull();
    });

    it('devolve isMinor=false quando não há sensitive_data (usuário ainda não preencheu nascimento)', async () => {
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-2',
        name: 'Carlos',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as any);
      prisma.$queryRaw.mockResolvedValue([]);

      const result = await service.getMe('user-2', 'carlos@example.com');

      expect(result.isMinor).toBe(false);
    });

    it('reconcilia o perfil (cria se faltar) em vez de devolver 404 para usuário órfão pós-signup', async () => {
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-3',
        name: 'novo',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as any);
      prisma.$queryRaw.mockResolvedValue([]);

      await service.getMe('user-3', 'novo@example.com');

      expect(profiles.ensureProfile).toHaveBeenCalledWith('user-3', { name: 'novo' });
    });
  });

  describe('addConsent — delega em ProfilesService.recordConsent (mesmo ponto de escrita usado no signup)', () => {
    it('repassa consentType, version e ipAddress pro ProfilesService', async () => {
      profiles.recordConsent.mockResolvedValue({ id: 'consent-1' } as any);

      await service.addConsent(
        'user-1',
        { consentType: 'terms_of_service', version: '1.0' },
        '203.0.113.1',
      );

      expect(profiles.recordConsent).toHaveBeenCalledWith('user-1', {
        consentType: 'terms_of_service',
        version: '1.0',
        ipAddress: '203.0.113.1',
      });
      expect(prisma.consent.create).not.toHaveBeenCalled();
    });
  });

  describe('deleteMe — exclusão real de conta (LGPD Art. 18)', () => {
    it('apaga o profile (cascade) e o usuário no Supabase Auth', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'user-1' });
      supabaseAdmin.client.auth.admin.deleteUser.mockResolvedValue({ error: null });

      await service.deleteMe('user-1');

      expect(profiles.deleteProfile).toHaveBeenCalledWith('user-1');
      expect(supabaseAdmin.client.auth.admin.deleteUser).toHaveBeenCalledWith('user-1');
    });

    it('propaga erro se a exclusão no Supabase Auth falhar, em vez de fingir sucesso', async () => {
      prisma.profile.findUnique.mockResolvedValue({ id: 'user-1' });
      supabaseAdmin.client.auth.admin.deleteUser.mockResolvedValue({ error: { message: 'boom' } });

      await expect(service.deleteMe('user-1')).rejects.toEqual({ message: 'boom' });
    });
  });

  describe('getLatestTestResult — resultado "atual" é sempre a tentativa mais recente', () => {
    it('devolve null quando o usuário nunca fez o teste', async () => {
      prisma.testResult.findFirst.mockResolvedValue(null);

      const result = await service.getLatestTestResult('user-1');

      expect(result).toBeNull();
    });

    it('devolve o resultado mais recente ordenando por completedAt desc', async () => {
      const completedAt = new Date('2026-08-17T12:00:00Z');
      prisma.testResult.findFirst.mockResolvedValue({
        id: 'tr-1',
        userId: 'user-1',
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultTypeId: 5,
        answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
        resultPayload: null,
        completedAt,
      });

      const result = await service.getLatestTestResult('user-1');

      expect(prisma.testResult.findFirst).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { completedAt: 'desc' },
      });
      expect(result).toEqual({
        resultTypeId: 5,
        answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
        completedAt,
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultPayload: null,
      });
    });

    it('devolve um resultado RIASEC (resultTypeId null, resultPayload com code/dimensionScores)', async () => {
      const completedAt = new Date('2026-08-18T12:00:00Z');
      prisma.testResult.findFirst.mockResolvedValue({
        id: 'tr-riasec-1',
        userId: 'user-1',
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultTypeId: null,
        answers: [],
        resultPayload: { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } },
        completedAt,
      });

      const result = await service.getLatestTestResult('user-1');

      expect(result).toEqual({
        resultTypeId: null,
        answers: [],
        completedAt,
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultPayload: { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } },
      });
    });
  });

  describe('addTestResult — histórico (uma linha por tentativa, nunca upsert)', () => {
    it('cria uma nova linha em vez de sobrescrever a tentativa anterior (formato antigo, sem testType/algorithmVersion no body)', async () => {
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as any);
      const completedAt = new Date('2026-08-17T12:00:00Z');
      prisma.testResult.create.mockResolvedValue({
        id: 'tr-2',
        userId: 'user-1',
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultTypeId: 8,
        answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        resultPayload: null,
        completedAt,
      });

      const result = await service.addTestResult('user-1', {
        resultTypeId: 8,
        answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      });

      // testType/algorithmVersion ausentes no DTO -> default "enneagram"/"v1",
      // exatamente como uma linha gravada antes desta generalização existir.
      expect(prisma.testResult.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          testType: 'enneagram',
          algorithmVersion: 'v1',
          resultTypeId: 8,
          answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          resultPayload: undefined,
        },
      });
      expect(result).toEqual({
        resultTypeId: 8,
        answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        completedAt,
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultPayload: null,
      });
    });

    it('reconcilia o profile antes de gravar, como os demais writes de MeService', async () => {
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as any);
      prisma.testResult.create.mockResolvedValue({
        id: 'tr-3',
        userId: 'user-1',
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultTypeId: 3,
        answers: [3, 3, 3, 3, 3, 3, 3, 3, 3],
        resultPayload: null,
        completedAt: new Date(),
      });

      await service.addTestResult('user-1', { resultTypeId: 3, answers: [3, 3, 3, 3, 3, 3, 3, 3, 3] });

      expect(profiles.ensureProfile).toHaveBeenCalledWith('user-1', { name: 'Usuário' });
    });

    it('grava um resultado RIASEC (testType explícito, resultPayload com code/dimensionScores, sem resultTypeId/answers)', async () => {
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as any);
      const completedAt = new Date('2026-08-18T12:00:00Z');
      const resultPayload = { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } };
      prisma.testResult.create.mockResolvedValue({
        id: 'tr-riasec-1',
        userId: 'user-1',
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultTypeId: null,
        answers: [],
        resultPayload,
        completedAt,
      });

      const result = await service.addTestResult('user-1', {
        testType: 'riasec',
        resultPayload,
      });

      expect(prisma.testResult.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          testType: 'riasec',
          algorithmVersion: 'v1',
          resultTypeId: null,
          answers: [],
          resultPayload,
        },
      });
      expect(result).toEqual({
        resultTypeId: null,
        answers: [],
        completedAt,
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultPayload,
      });
    });
  });

  describe('getMe — inclui o resultado mais recente do teste vocacional', () => {
    it('expõe testResult=null quando o usuário ainda não fez o teste', async () => {
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-1',
        name: 'Bia',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as any);
      prisma.$queryRaw.mockResolvedValue([]);
      prisma.testResult.findFirst.mockResolvedValue(null);

      const result = await service.getMe('user-1', 'bia@example.com');

      expect(result.testResult).toBeNull();
    });

    it('expõe o testResult mais recente quando existe', async () => {
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-1',
        name: 'Bia',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as any);
      prisma.$queryRaw.mockResolvedValue([]);
      const completedAt = new Date('2026-08-17T12:00:00Z');
      prisma.testResult.findFirst.mockResolvedValue({
        id: 'tr-1',
        userId: 'user-1',
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultTypeId: 5,
        answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
        resultPayload: null,
        completedAt,
      });

      const result = await service.getMe('user-1', 'bia@example.com');

      expect(result.testResult).toEqual({
        resultTypeId: 5,
        answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
        completedAt,
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultPayload: null,
      });
    });
  });
});
