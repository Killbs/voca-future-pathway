import { MeService } from './me.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SupabaseAdminService } from '../auth/supabase-admin.service';
import { CreateTestResultDto } from './dto/create-test-result.dto';

describe('MeService', () => {
  let prisma: {
    $queryRaw: jest.Mock;
    $transaction: jest.Mock;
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
      $transaction: jest.fn(),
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

  describe('exportMe — LGPD art. 18, acesso e portabilidade', () => {
    it('devolve conta, testes e simulações, sem expor o CPF nem o valor cifrado', async () => {
      prisma.profile.findUnique.mockResolvedValue({
        id: 'user-1',
        name: 'Ana',
        sensitiveData: { birthDate: new Date('2000-01-01'), gender: null, guardianEmail: null, guardianConsentAt: null, cpfEncrypted: Buffer.from('segredo') },
        consents: [{ id: 'c1' }],
        testResults: [{ id: 't1' }],
        simulationSessions: [{ id: 's1', messages: [] }],
      });

      const result = await service.exportMe('user-1', 'ana@example.com');

      expect(result.account).toEqual({ id: 'user-1', name: 'Ana', email: 'ana@example.com' });
      expect(result.personal).toMatchObject({ hasCpf: true });
      expect(JSON.stringify(result)).not.toContain('cpfEncrypted');
      expect(result).toMatchObject({ consents: [{ id: 'c1' }], testResults: [{ id: 't1' }], simulations: [{ id: 's1' }] });
      expect(prisma.profile.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'user-1' } }));
    });

    it('devolve 404 quando o perfil não existe', async () => {
      prisma.profile.findUnique.mockResolvedValue(null);
      await expect(service.exportMe('user-x')).rejects.toThrow('Perfil não encontrado.');
    });
  });

  describe('resetJourney — "começar do zero"', () => {
    const tx = () => ({
      profile: { findUnique: jest.fn(), update: jest.fn() },
      testResult: { deleteMany: jest.fn() },
      simulationSession: { deleteMany: jest.fn() },
    });

    it('apaga testes e simulações e mantém só as preferências que não são da jornada', async () => {
      const client = tx();
      client.profile.findUnique.mockResolvedValue({ preferences: { interests: ['Jogos'], plans: {}, accessibilityPreferences: { fontSize: 'large' } } });
      prisma.$transaction.mockImplementation((run: (c: typeof client) => Promise<void>) => run(client));

      await service.resetJourney('user-1');

      expect(client.testResult.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
      expect(client.simulationSession.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-1' } });
      expect(client.profile.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { status: null, preferences: { accessibilityPreferences: { fontSize: 'large' } } },
      });
    });

    it('não apaga nada quando o perfil não existe', async () => {
      const client = tx();
      client.profile.findUnique.mockResolvedValue(null);
      prisma.$transaction.mockImplementation((run: (c: typeof client) => Promise<void>) => run(client));

      await expect(service.resetJourney('user-x')).rejects.toThrow('Perfil não encontrado.');
      expect(client.testResult.deleteMany).not.toHaveBeenCalled();
    });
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
      } as never);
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
      } as never);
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
      } as never);
      prisma.$queryRaw.mockResolvedValue([]);

      await service.getMe('user-3', 'novo@example.com');

      expect(profiles.ensureProfile).toHaveBeenCalledWith('user-3', { name: 'novo' });
    });
  });

  describe('addConsent — delega em ProfilesService.recordConsent (mesmo ponto de escrita usado no signup)', () => {
    it('repassa consentType, version e ipAddress pro ProfilesService', async () => {
      profiles.recordConsent.mockResolvedValue({ id: 'consent-1' } as never);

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

  describe('getLatestTestResult — resultado "atual" é sempre a tentativa mais recente DAQUELE testType', () => {
    it('devolve null quando o usuário nunca fez o teste', async () => {
      prisma.testResult.findFirst.mockResolvedValue(null);

      const result = await service.getLatestTestResult('user-1');

      expect(result).toBeNull();
    });

    it('devolve o resultado mais recente ordenando por completedAt desc, filtrando por testType="enneagram" por default', async () => {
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

      // O filtro por testType é obrigatório, não cosmético — ver bug real
      // corrigido no teste abaixo ("não perde o resultado de Eneagrama...").
      expect(prisma.testResult.findFirst).toHaveBeenCalledWith({
        where: { userId: 'user-1', testType: 'enneagram' },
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

    it('devolve um resultado RIASEC quando testType="riasec" é passado explicitamente', async () => {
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

      const result = await service.getLatestTestResult('user-1', 'riasec');

      expect(prisma.testResult.findFirst).toHaveBeenCalledWith({
        where: { userId: 'user-1', testType: 'riasec' },
        orderBy: { completedAt: 'desc' },
      });
      expect(result).toEqual({
        resultTypeId: null,
        answers: [],
        completedAt,
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultPayload: { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } },
      });
    });

    it('BUG REAL CORRIGIDO: não perde o resultado de Eneagrama quando existe um RIASEC mais recente do mesmo usuário', async () => {
      // Cenário reproduzido ao vivo pelo validador: usuário grava Eneagrama,
      // depois grava RIASEC (é literalmente o fluxo do produto — RIASEC é
      // sempre "2ª etapa, depois do Eneagrama"). Sem filtrar por testType,
      // `findFirst({ where: { userId }, orderBy: { completedAt: 'desc' } })`
      // devolveria a linha RIASEC (mais recente entre TODOS os tipos), e
      // `GET /me` passaria a expor `resultTypeId: null` — regressão em
      // cascata pra AuthContext/DashboardPage/ReportsPage/ProfilePage/
      // PathsPage/NewsFeed/PersonaSimulator (todos voltam pro estado "faça
      // o teste" mesmo o usuário já tendo um resultado de Eneagrama válido).
      const enneagramCompletedAt = new Date('2026-08-17T12:00:00Z');
      const riasecCompletedAt = new Date('2026-08-18T12:00:00Z'); // mais recente que o Eneagrama

      const enneagramRow = {
        id: 'tr-enneagram-1',
        userId: 'user-1',
        testType: 'enneagram',
        algorithmVersion: 'v1',
        resultTypeId: 5,
        answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
        resultPayload: null,
        completedAt: enneagramCompletedAt,
      };
      const riasecRow = {
        id: 'tr-riasec-1',
        userId: 'user-1',
        testType: 'riasec',
        algorithmVersion: 'v1',
        resultTypeId: null,
        answers: [],
        resultPayload: { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } },
        completedAt: riasecCompletedAt,
      };

      // Mock que simula um filtro real de banco (`WHERE user_id = ? AND
      // test_type = ?`) — devolve a linha certa conforme o `where.testType`
      // recebido, nunca "a mais recente entre todos os tipos". Prova que
      // `getLatestTestResult`/`getMe` emitem a query certa, não que o
      // Postgres real filtra certo (isso é RLS/índice — já validado à
      // parte); o ponto aqui é o código do service, não o banco.
      prisma.testResult.findFirst.mockImplementation(
        async ({ where }: { where: { userId: string; testType: string } }) => {
          if (where.testType === 'enneagram') return enneagramRow;
          if (where.testType === 'riasec') return riasecRow;
          return null;
        },
      );

      const defaultResult = await service.getLatestTestResult('user-1');
      expect(defaultResult?.testType).toBe('enneagram');
      expect(defaultResult?.resultTypeId).toBe(5);

      const riasecResult = await service.getLatestTestResult('user-1', 'riasec');
      expect(riasecResult?.testType).toBe('riasec');
      expect(riasecResult?.resultTypeId).toBeNull();

      // GET /me (via MeService.getMe, sem parâmetro de testType) continua
      // devolvendo o Eneagrama — este é o cenário exato que o validador
      // reproduziu como quebrado.
      profiles.ensureProfile.mockResolvedValue({
        id: 'user-1',
        name: 'Bia',
        avatarUrl: null,
        plan: 'Gratuito',
        status: null,
        preferences: {},
      } as never);
      prisma.$queryRaw.mockResolvedValue([]);

      const me = await service.getMe('user-1', 'bia@example.com');
      expect(me.testResult?.testType).toBe('enneagram');
      expect(me.testResult?.resultTypeId).toBe(5);
    });
  });

  describe('addTestResult — histórico (uma linha por tentativa, nunca upsert)', () => {
    it('cria uma nova linha em vez de sobrescrever a tentativa anterior (formato antigo, sem testType/algorithmVersion no body)', async () => {
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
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
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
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
      profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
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

    describe('BUG REAL CORRIGIDO — campos do "outro tipo" não sobrevivem à persistência mesmo que passem na validação do DTO', () => {
      // `ValidationPipe` usa `whitelist: true` sem `forbidNonWhitelisted`, e
      // como `resultTypeId`/`answers`/`resultPayload` têm decorator na DTO
      // (mesmo que `@ValidateIf` os desligue pra um dado testType), eles não
      // são removidos pelo whitelist — sobrevivem até chegar em MeService.
      // `computePersistedTestFields` é o que garante que a persistência
      // ignora esses campos "sobreviventes" — estes testes chamam
      // `addTestResult` diretamente (não passam pelo ValidationPipe, já que
      // são testes de unidade do service), simulando exatamente um body que
      // "passou" pela validação com campos cruzados presentes.

      it('testType="riasec": resultTypeId/answers do body são ignorados na persistência, mesmo se presentes e "válidos"', async () => {
        profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
        const completedAt = new Date('2026-08-18T13:00:00Z');
        const resultPayload = { code: 'RIA', dimensionScores: { R: 80, I: 70, A: 60, S: 30, E: 20, C: 10 } };
        prisma.testResult.create.mockResolvedValue({
          id: 'tr-riasec-2',
          userId: 'user-1',
          testType: 'riasec',
          algorithmVersion: 'v1',
          resultTypeId: null,
          answers: [],
          resultPayload,
          completedAt,
        });

        // Corpo malicioso/incorreto: resultTypeId fora do range 1-9 de
        // Eneagrama, answers com valores inválidos — nenhum decorator de
        // `resultTypeId`/`answers` roda pra testType="riasec" (o
        // @ValidateIf delas só liga pra testType="enneagram"), então a DTO
        // não rejeitaria isso; é a persistência que precisa zerar.
        await service.addTestResult('user-1', {
          testType: 'riasec',
          resultTypeId: 999,
          answers: [42, -7],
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
      });

      it('testType="enneagram" + algorithmVersion="v1": resultPayload arbitrário do body nunca é persistido', async () => {
        profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
        const completedAt = new Date('2026-08-18T13:05:00Z');
        prisma.testResult.create.mockResolvedValue({
          id: 'tr-enneagram-2',
          userId: 'user-1',
          testType: 'enneagram',
          algorithmVersion: 'v1',
          resultTypeId: 4,
          answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          resultPayload: null,
          completedAt,
        });

        // resultPayload não tem decorator de shape pra testType=enneagram
        // (só existe pra riasec), então a DTO deixaria isso passar — quem
        // barra é a persistência.
        await service.addTestResult('user-1', {
          testType: 'enneagram',
          algorithmVersion: 'v1',
          resultTypeId: 4,
          answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          // Shape arbitrário de propósito (não é um RiasecResultPayloadDto
          // válido) — é exatamente o que a DTO permite passar sem erro pra
          // testType=enneagram (sem decorator de shape pra esse caso, ver
          // create-test-result.dto.spec.ts); `as unknown as` em vez de `as
          // any` pra não introduzir débito de lint novo.
          resultPayload: { anything: 'goes', notValidatedAtAll: true } as unknown as CreateTestResultDto['resultPayload'],
        });

        expect(prisma.testResult.create).toHaveBeenCalledWith({
          data: {
            userId: 'user-1',
            testType: 'enneagram',
            algorithmVersion: 'v1',
            resultTypeId: 4,
            answers: [1, 2, 3, 4, 5, 6, 7, 8, 9],
            resultPayload: undefined,
          },
        });
      });

      it('testType="enneagram" + algorithmVersion="v2": resultPayload É persistido (Eneagrama v2 usa esse campo para asa/empate/consistência)', async () => {
        profiles.ensureProfile.mockResolvedValue({ id: 'user-1' } as never);
        const completedAt = new Date('2026-08-18T13:10:00Z');
        const resultPayload = { wing: 5, isTie: false, tiedTypeIds: [], inconsistentTypeIds: [] };
        prisma.testResult.create.mockResolvedValue({
          id: 'tr-enneagram-v2-1',
          userId: 'user-1',
          testType: 'enneagram',
          algorithmVersion: 'v2',
          resultTypeId: 6,
          answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
          resultPayload,
          completedAt,
        });

        await service.addTestResult('user-1', {
          testType: 'enneagram',
          algorithmVersion: 'v2',
          resultTypeId: 6,
          answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
          // Shape do Eneagrama v2 (wing/isTie/tiedTypeIds/inconsistentTypeIds
          // — docs/eneagrama-teste-completo.md) não é validado nesta tarefa
          // (fica pra quem implementa o Eneagrama v2); `as unknown as` em
          // vez de `as any` pra não introduzir débito de lint novo.
          resultPayload: resultPayload as unknown as CreateTestResultDto['resultPayload'],
        });

        expect(prisma.testResult.create).toHaveBeenCalledWith({
          data: {
            userId: 'user-1',
            testType: 'enneagram',
            algorithmVersion: 'v2',
            resultTypeId: 6,
            answers: [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4],
            resultPayload,
          },
        });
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
      } as never);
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
      } as never);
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
