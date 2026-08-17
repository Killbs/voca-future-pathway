import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { GuardianConsentService } from '../src/guardian-consent/guardian-consent.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { clientAs, createTestUser, deleteTestUser, testPrisma, TestUser } from './support/rls-test-clients';

/**
 * Testes de integração REAIS (não mockados) do fluxo de consentimento do
 * responsável (`GuardianConsentService` + tabela `guardian_consent_tokens`
 * — ver prisma/migrations/20260817120000_guardian_consent_tokens). Rodam
 * contra o Postgres/Supabase local de verdade, mesmo padrão de
 * `test/rls.integration-spec.ts` (ver backend/README.md).
 *
 * Por que aqui e não só em unit test mockado: o ponto mais frágil deste
 * fluxo é a condição `WHERE token_hash = ? AND used_at IS NULL AND
 * expires_at > now()` do `updateMany` em `GuardianConsentService.confirm` —
 * um mock de Prisma não prova que essa cláusula SQL de fato filtra token
 * expirado/reutilizado no Postgres real. Também prova que a tabela não tem
 * NENHUM grant para anon/authenticated (ver comentário de RLS/GRANT na
 * migration) — só o service role/role `postgres` (via Prisma) acessa.
 */
describe('GuardianConsentService — integração real (Postgres/Supabase local)', () => {
  let prisma: PrismaClient;
  let service: GuardianConsentService;
  let user: TestUser;
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    prisma = testPrisma();
    // `testPrisma()` devolve um `PrismaClient` "cru" (sem os hooks de
    // lifecycle do Nest) — mesmo client usado pra seed nos outros testes de
    // integração (ver rls-test-clients.ts). `GuardianConsentService` só usa
    // os métodos de `PrismaClient` (`$transaction`, `guardianConsentToken`,
    // `sensitiveData`), presentes em ambos os tipos.
    service = new GuardianConsentService(prisma as unknown as PrismaService);

    user = await createTestUser('guardian-consent');
    createdUserIds.push(user.id);

    // Seed mínimo: profile + sensitive_data (sem guardian_consent_at ainda).
    await prisma.profile.create({ data: { id: user.id, name: 'Usuário de teste (consentimento)' } });
    await prisma.sensitiveData.create({
      data: { userId: user.id, birthDate: new Date('2012-01-01') },
    });
  });

  afterAll(async () => {
    await Promise.allSettled(createdUserIds.map((id) => deleteTestUser(id)));
    await prisma.$disconnect();
  });

  it('issueToken grava só o hash (não o token cru) em guardian_consent_tokens, com expiresAt no futuro', async () => {
    const { token, expiresAt } = await service.issueToken(user.id);

    const row = await prisma.guardianConsentToken.findFirst({ where: { userId: user.id } });

    expect(row).not.toBeNull();
    expect(row?.tokenHash).not.toEqual(token);
    expect(row?.usedAt).toBeNull();
    expect(row?.expiresAt.getTime()).toBeCloseTo(expiresAt.getTime(), -2);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('confirm com token válido grava sensitive_data.guardian_consent_at no Postgres de verdade', async () => {
    const { token } = await service.issueToken(user.id);

    const result = await service.confirm(token);

    expect(result).toEqual({ userId: user.id });

    const sensitive = await prisma.sensitiveData.findUnique({ where: { userId: user.id } });
    expect(sensitive?.guardianConsentAt).not.toBeNull();
  });

  it('confirm rejeita token que nunca existiu', async () => {
    await expect(service.confirm('token-completamente-inventado')).rejects.toThrow();
  });

  it('confirm rejeita token expirado (expires_at no passado, gravado direto no banco)', async () => {
    const { token } = await service.issueToken(user.id);
    const tokenHash = createHash('sha256').update(token).digest('hex');

    // Força a expiração diretamente no Postgres (bypassando o TTL de 7
    // dias do service) para provar que a cláusula `expires_at > now()` do
    // UPDATE em `confirm` realmente filtra no banco real, não só na
    // lógica JS.
    await prisma.guardianConsentToken.update({
      where: { tokenHash },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });

    await expect(service.confirm(token)).rejects.toThrow();

    const sensitive = await prisma.sensitiveData.findUnique({ where: { userId: user.id } });
    // Não deve ter sido alterado por essa tentativa expirada (mas pode já
    // estar preenchido pelo teste anterior — só garantimos que a chamada
    // rejeitou, não fazemos asserção de valor aqui).
    expect(sensitive).not.toBeNull();
  });

  it('confirm rejeita reutilização do mesmo token (segunda confirmação falha)', async () => {
    const { token } = await service.issueToken(user.id);

    await expect(service.confirm(token)).resolves.toEqual({ userId: user.id });
    await expect(service.confirm(token)).rejects.toThrow();
  });

  describe('guardian_consent_tokens não é acessível via PostgREST por anon/authenticated (GRANT real)', () => {
    it('usuário autenticado não consegue SELECT (sem GRANT, nem RLS policy)', async () => {
      const client = clientAs(user.accessToken);
      const { data, error } = await client.from('guardian_consent_tokens').select('id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });

    it('client anônimo também não consegue SELECT', async () => {
      const client = clientAs();
      const { data, error } = await client.from('guardian_consent_tokens').select('id');

      expect(data).toBeFalsy();
      expect(error).not.toBeNull();
    });
  });
});
