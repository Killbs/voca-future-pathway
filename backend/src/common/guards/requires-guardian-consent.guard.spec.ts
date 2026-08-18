import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { RequiresGuardianConsentGuard } from './requires-guardian-consent.guard';
import { PrismaService } from '../../prisma/prisma.service';

describe('RequiresGuardianConsentGuard', () => {
  let prisma: { $queryRaw: jest.Mock };
  let guard: RequiresGuardianConsentGuard;

  function contextForUser(userId?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user: userId ? { sub: userId } : undefined }),
      }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    prisma = { $queryRaw: jest.fn() };
    guard = new RequiresGuardianConsentGuard(prisma as unknown as PrismaService);
  });

  it('nega (403) usuário menor sem consentimento do responsável', async () => {
    prisma.$queryRaw.mockResolvedValue([{ is_minor: true, guardian_consent_at: null }]);

    await expect(guard.canActivate(contextForUser('user-1'))).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('libera usuário menor COM consentimento do responsável confirmado', async () => {
    prisma.$queryRaw.mockResolvedValue([{ is_minor: true, guardian_consent_at: new Date() }]);

    await expect(guard.canActivate(contextForUser('user-1'))).resolves.toBe(true);
  });

  it('nunca bloqueia usuário adulto, mesmo sem guardian_consent_at', async () => {
    prisma.$queryRaw.mockResolvedValue([{ is_minor: false, guardian_consent_at: null }]);

    await expect(guard.canActivate(contextForUser('user-1'))).resolves.toBe(true);
  });

  it('trata ausência de sensitive_data (nunca preencheu birth_date) como não-menor — libera', async () => {
    prisma.$queryRaw.mockResolvedValue([]);

    await expect(guard.canActivate(contextForUser('user-1'))).resolves.toBe(true);
  });

  it('nega defensivamente se rodar sem usuário autenticado no request (guard mal-configurado sem JwtAuthGuard antes)', async () => {
    await expect(guard.canActivate(contextForUser(undefined))).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
  });
});
