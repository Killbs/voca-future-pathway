import { randomBytes, createHash } from 'node:crypto';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/** 7 dias — prazo de validade do link de confirmação enviado ao responsável. */
export const GUARDIAN_CONSENT_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class GuardianConsentService {
  private readonly logger = new Logger(GuardianConsentService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Gera um token de confirmação aleatório (não-adivinhável — `randomBytes`,
   * não um id sequencial) para o consentimento do responsável de `userId`.
   * Só o HASH (SHA-256) do token é persistido; o token cru só existe neste
   * retorno — é responsabilidade de quem chama entregá-lo (hoje:
   * `AuthService.signup`, que devolve na resposta da API e loga em JSON,
   * porque não há infra de e-mail real — ver docs/architecture.md).
   */
  async issueToken(userId: string): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = this.hash(token);
    const expiresAt = new Date(Date.now() + GUARDIAN_CONSENT_TOKEN_TTL_MS);

    await this.prisma.guardianConsentToken.create({
      data: { userId, tokenHash, expiresAt },
    });

    this.logger.log(JSON.stringify({ event: 'guardian_consent_token_issued', userId, expiresAt }));

    return { token, expiresAt };
  }

  /**
   * Confirma o consentimento do responsável a partir do token cru recebido
   * no link (endpoint público, sem JWT de usuário — quem confirma é o
   * responsável, não o titular da conta).
   *
   * Uso único: o `UPDATE ... WHERE token_hash = ? AND used_at IS NULL AND
   * expires_at > now()` só afeta uma linha na primeira chamada que vencer a
   * corrida (Postgres serializa UPDATEs concorrentes na mesma linha); uma
   * segunda tentativa com o mesmo token, mesmo que concorrente, encontra
   * `used_at` já preenchido e `count` zero — por isso não precisamos de um
   * lock explícito (`SELECT ... FOR UPDATE`) além do próprio UPDATE
   * condicional.
   *
   * Tudo dentro de `$transaction`: se o token for válido mas a escrita em
   * `sensitive_data.guardian_consent_at` falhar por qualquer motivo, o
   * token volta a ficar "não usado" (rollback) em vez de ser queimado sem
   * o consentimento ter sido de fato registrado.
   */
  async confirm(rawToken: string): Promise<{ userId: string }> {
    const tokenHash = this.hash(rawToken);
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const result = await tx.guardianConsentToken.updateMany({
        where: { tokenHash, usedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });

      if (result.count === 0) {
        throw new BadRequestException('Token de consentimento inválido, expirado ou já utilizado.');
      }

      const tokenRow = await tx.guardianConsentToken.findFirstOrThrow({ where: { tokenHash } });

      await tx.sensitiveData.upsert({
        where: { userId: tokenRow.userId },
        create: { userId: tokenRow.userId, guardianConsentAt: now },
        update: { guardianConsentAt: now },
      });

      this.logger.log(JSON.stringify({ event: 'guardian_consent_confirmed', userId: tokenRow.userId }));

      return { userId: tokenRow.userId };
    });
  }

  private hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
