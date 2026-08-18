import { BadRequestException } from '@nestjs/common';
import { GuardianConsentService } from './guardian-consent.service';
import { PrismaService } from '../prisma/prisma.service';

describe('GuardianConsentService', () => {
  let prisma: {
    guardianConsentToken: { create: jest.Mock; updateMany: jest.Mock; findFirstOrThrow: jest.Mock };
    sensitiveData: { upsert: jest.Mock };
    $transaction: jest.Mock;
  };
  let service: GuardianConsentService;

  beforeEach(() => {
    prisma = {
      guardianConsentToken: {
        create: jest.fn(),
        updateMany: jest.fn(),
        findFirstOrThrow: jest.fn(),
      },
      sensitiveData: { upsert: jest.fn() },
      $transaction: jest.fn(),
    };
    service = new GuardianConsentService(prisma as unknown as PrismaService);
  });

  describe('issueToken', () => {
    it('gera um token aleatório (não sequencial), grava só o hash, e devolve o token cru + expiresAt', async () => {
      prisma.guardianConsentToken.create.mockResolvedValue({ id: 'token-row-1' });

      const first = await service.issueToken('user-1');
      const second = await service.issueToken('user-1');

      // Tokens diferentes a cada chamada (aleatório, não previsível/sequencial).
      expect(first.token).not.toEqual(second.token);
      expect(first.token.length).toBeGreaterThan(20);

      const [createCall] = prisma.guardianConsentToken.create.mock.calls;
      const writtenData = createCall[0].data;
      expect(writtenData.userId).toBe('user-1');
      // Nunca grava o token cru — só o hash.
      expect(writtenData.tokenHash).not.toEqual(first.token);
      expect(writtenData.tokenHash).toMatch(/^[a-f0-9]{64}$/); // sha256 hex

      // Expira no futuro (7 dias) — não uma data no passado/presente.
      expect(first.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });
  });

  describe('confirm', () => {
    function mockTransaction() {
      (prisma.$transaction as jest.Mock).mockImplementation((callback: (tx: unknown) => unknown) =>
        callback(prisma),
      );
    }

    it('grava sensitive_data.guardian_consent_at quando o token é válido e não expirado', async () => {
      mockTransaction();
      prisma.guardianConsentToken.updateMany.mockResolvedValue({ count: 1 });
      prisma.guardianConsentToken.findFirstOrThrow.mockResolvedValue({ userId: 'user-1' });
      prisma.sensitiveData.upsert.mockResolvedValue({ userId: 'user-1' });

      const result = await service.confirm('raw-token-valido');

      expect(prisma.guardianConsentToken.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ usedAt: null }),
          data: expect.objectContaining({ usedAt: expect.any(Date) }),
        }),
      );
      expect(prisma.sensitiveData.upsert).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        create: { userId: 'user-1', guardianConsentAt: expect.any(Date) },
        update: { guardianConsentAt: expect.any(Date) },
      });
      expect(result).toEqual({ userId: 'user-1' });
    });

    it('rejeita token inválido/inexistente (updateMany não afeta nenhuma linha)', async () => {
      mockTransaction();
      prisma.guardianConsentToken.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.confirm('token-que-nao-existe')).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.sensitiveData.upsert).not.toHaveBeenCalled();
    });

    it('rejeita token expirado (WHERE expiresAt > now não bate, updateMany devolve 0)', async () => {
      mockTransaction();
      // A condição de expiração está embutida no WHERE do updateMany —
      // simulamos aqui o efeito (count 0), já que o mock não roda SQL de
      // verdade. A prova de que a query realmente filtra por expires_at é
      // coberta pelo teste de integração (test/guardian-consent.integration-spec.ts).
      prisma.guardianConsentToken.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.confirm('token-expirado')).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejeita reutilização do mesmo token (segunda chamada não encontra usedAt IS NULL)', async () => {
      mockTransaction();
      prisma.guardianConsentToken.updateMany
        .mockResolvedValueOnce({ count: 1 })
        .mockResolvedValueOnce({ count: 0 });
      prisma.guardianConsentToken.findFirstOrThrow.mockResolvedValue({ userId: 'user-1' });
      prisma.sensitiveData.upsert.mockResolvedValue({ userId: 'user-1' });

      await service.confirm('token-uso-unico');
      await expect(service.confirm('token-uso-unico')).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.sensitiveData.upsert).toHaveBeenCalledTimes(1);
    });
  });
});
