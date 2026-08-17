import { MeService } from './me.service';
import { PrismaService } from '../prisma/prisma.service';
import { ProfilesService } from '../profiles/profiles.service';
import { SupabaseAdminService } from '../auth/supabase-admin.service';

describe('MeService', () => {
  let prisma: { $queryRaw: jest.Mock; profile: { findUnique: jest.Mock }; consent: { create: jest.Mock } };
  let profiles: jest.Mocked<Pick<ProfilesService, 'ensureProfile' | 'deleteProfile' | 'recordConsent'>>;
  let supabaseAdmin: { client: { auth: { admin: { deleteUser: jest.Mock } } } };
  let service: MeService;

  beforeEach(() => {
    prisma = {
      $queryRaw: jest.fn(),
      profile: { findUnique: jest.fn() },
      consent: { create: jest.fn() },
    };
    profiles = {
      ensureProfile: jest.fn(),
      deleteProfile: jest.fn(),
      recordConsent: jest.fn(),
    };
    supabaseAdmin = { client: { auth: { admin: { deleteUser: jest.fn() } } } };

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
});
