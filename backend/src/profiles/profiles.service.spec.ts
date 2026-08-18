import { ProfilesService } from './profiles.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProfilesService', () => {
  let prisma: jest.Mocked<Pick<PrismaService, 'profile' | 'sensitiveData' | 'consent' | '$transaction'>>;
  let service: ProfilesService;

  beforeEach(() => {
    prisma = {
      profile: {
        findUnique: jest.fn(),
        findUniqueOrThrow: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      sensitiveData: {
        upsert: jest.fn(),
      },
      consent: {
        create: jest.fn(),
      },
      $transaction: jest.fn(),
    } as unknown as jest.Mocked<Pick<PrismaService, 'profile' | 'sensitiveData' | 'consent' | '$transaction'>>;

    service = new ProfilesService(prisma as unknown as PrismaService);
  });

  describe('ensureProfile — reconciliação preguiçosa (POST /auth/signup e GET /me)', () => {
    it('cria o profile quando ele ainda não existe (perfil órfão pós-signup)', async () => {
      (prisma.profile.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.profile.create as jest.Mock).mockResolvedValue({ id: 'user-1', name: 'Ana' });

      const result = await service.ensureProfile('user-1', { name: 'Ana' });

      expect(prisma.profile.create).toHaveBeenCalledWith({
        data: { id: 'user-1', name: 'Ana' },
      });
      expect(result).toEqual({ id: 'user-1', name: 'Ana' });
    });

    it('não recria o profile quando ele já existe', async () => {
      const existing = { id: 'user-1', name: 'Ana' };
      (prisma.profile.findUnique as jest.Mock).mockResolvedValue(existing);

      const result = await service.ensureProfile('user-1', { name: 'Ana' });

      expect(prisma.profile.create).not.toHaveBeenCalled();
      expect(result).toBe(existing);
    });
  });

  describe('updatePreferences — catch-all JSONB pras telas de Settings', () => {
    it('faz merge das preferences novas sobre as existentes, sem apagar o resto', async () => {
      (prisma.profile.findUniqueOrThrow as jest.Mock).mockResolvedValue({
        id: 'user-1',
        preferences: { theme: 'dark', notifications: { email: true } },
      });
      (prisma.profile.update as jest.Mock).mockResolvedValue({});

      await service.updatePreferences('user-1', { theme: 'light' });

      expect(prisma.profile.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { preferences: { theme: 'light', notifications: { email: true } } },
      });
    });
  });

  describe('upsertSensitiveData — grava birth_date/gender diretamente (fora da transação de signup)', () => {
    it('faz upsert por userId', async () => {
      (prisma.sensitiveData.upsert as jest.Mock).mockResolvedValue({ userId: 'user-1' });

      const birthDate = new Date('2000-01-01');
      await service.upsertSensitiveData('user-1', { birthDate });

      expect(prisma.sensitiveData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', birthDate },
        update: { birthDate },
      });
    });
  });

  describe('recordConsent — ponto único de escrita em consents, reaproveitado por signup e POST /me/consents', () => {
    it('cria a linha de consent com os dados passados', async () => {
      (prisma.consent.create as jest.Mock).mockResolvedValue({ id: 'consent-1' });

      await service.recordConsent('user-1', {
        consentType: 'terms_of_service',
        version: '1.0',
        ipAddress: '203.0.113.1',
      });

      expect(prisma.consent.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          consentType: 'terms_of_service',
          version: '1.0',
          ipAddress: '203.0.113.1',
        },
      });
    });

    it('omite ipAddress quando não informado', async () => {
      (prisma.consent.create as jest.Mock).mockResolvedValue({ id: 'consent-1' });

      await service.recordConsent('user-1', { consentType: 'privacy_policy', version: '1.0' });

      expect(prisma.consent.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          consentType: 'privacy_policy',
          version: '1.0',
          ipAddress: undefined,
        },
      });
    });
  });

  describe('createProfileWithConsents — profile + sensitive_data + consents numa transação só (usado pelo signup)', () => {
    it('grava as 3 escritas dentro de prisma.$transaction e devolve o profile criado', async () => {
      const tx = {
        profile: { create: jest.fn().mockResolvedValue({ id: 'user-1', name: 'Ana' }) },
        sensitiveData: { upsert: jest.fn().mockResolvedValue({ userId: 'user-1' }) },
        consent: { createMany: jest.fn().mockResolvedValue({ count: 2 }) },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((callback: (tx: unknown) => unknown) => callback(tx));

      const birthDate = new Date('2000-01-01');
      const result = await service.createProfileWithConsents('user-1', {
        name: 'Ana',
        birthDate,
        consents: [
          { consentType: 'terms_of_service', version: '1.0', ipAddress: '203.0.113.1' },
          { consentType: 'privacy_policy', version: '1.0', ipAddress: '203.0.113.1' },
        ],
      });

      expect(tx.profile.create).toHaveBeenCalledWith({ data: { id: 'user-1', name: 'Ana' } });
      expect(tx.sensitiveData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', birthDate },
        update: { birthDate },
      });
      expect(tx.consent.createMany).toHaveBeenCalledWith({
        data: [
          { userId: 'user-1', consentType: 'terms_of_service', version: '1.0', ipAddress: '203.0.113.1' },
          { userId: 'user-1', consentType: 'privacy_policy', version: '1.0', ipAddress: '203.0.113.1' },
        ],
      });
      expect(result).toEqual({ id: 'user-1', name: 'Ana' });
    });

    it('grava guardianEmail em sensitive_data quando informado (usuário menor)', async () => {
      const tx = {
        profile: { create: jest.fn().mockResolvedValue({ id: 'user-1', name: 'Bia' }) },
        sensitiveData: { upsert: jest.fn().mockResolvedValue({ userId: 'user-1' }) },
        consent: { createMany: jest.fn().mockResolvedValue({ count: 2 }) },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((callback: (tx: unknown) => unknown) => callback(tx));

      const birthDate = new Date('2015-01-01');
      await service.createProfileWithConsents('user-1', {
        name: 'Bia',
        birthDate,
        guardianEmail: 'responsavel@example.com',
        consents: [{ consentType: 'terms_of_service', version: '1.0' }],
      });

      expect(tx.sensitiveData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', birthDate, guardianEmail: 'responsavel@example.com' },
        update: { birthDate, guardianEmail: 'responsavel@example.com' },
      });
    });

    it('não escreve guardianEmail (fica undefined) quando não informado (usuário adulto)', async () => {
      const tx = {
        profile: { create: jest.fn().mockResolvedValue({ id: 'user-1', name: 'Ana' }) },
        sensitiveData: { upsert: jest.fn().mockResolvedValue({ userId: 'user-1' }) },
        consent: { createMany: jest.fn().mockResolvedValue({ count: 2 }) },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((callback: (tx: unknown) => unknown) => callback(tx));

      const birthDate = new Date('2000-01-01');
      await service.createProfileWithConsents('user-1', {
        name: 'Ana',
        birthDate,
        consents: [{ consentType: 'terms_of_service', version: '1.0' }],
      });

      expect(tx.sensitiveData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', birthDate, guardianEmail: undefined },
        update: { birthDate, guardianEmail: undefined },
      });
    });

    it('propaga o erro (e portanto reverte a transação) se qualquer escrita falhar', async () => {
      const tx = {
        profile: { create: jest.fn().mockResolvedValue({ id: 'user-1', name: 'Ana' }) },
        sensitiveData: { upsert: jest.fn().mockRejectedValue(new Error('db indisponível')) },
        consent: { createMany: jest.fn() },
      };
      (prisma.$transaction as jest.Mock).mockImplementation((callback: (tx: unknown) => unknown) => callback(tx));

      await expect(
        service.createProfileWithConsents('user-1', {
          name: 'Ana',
          birthDate: new Date('2000-01-01'),
          consents: [{ consentType: 'terms_of_service', version: '1.0' }],
        }),
      ).rejects.toThrow('db indisponível');

      expect(tx.consent.createMany).not.toHaveBeenCalled();
    });
  });
});
