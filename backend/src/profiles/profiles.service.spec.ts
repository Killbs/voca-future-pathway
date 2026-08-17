import { ProfilesService } from './profiles.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ProfilesService', () => {
  let prisma: jest.Mocked<Pick<PrismaService, 'profile'>>;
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
    } as unknown as jest.Mocked<Pick<PrismaService, 'profile'>>;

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
});
