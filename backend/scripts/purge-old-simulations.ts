/**
 * Purga sessões do Simulador de Carreira (IA) com mais de 90 dias
 * (`SimulationSession.startedAt`) — política de retenção documentada em
 * docs/backlog.md / docs/architecture.md, ver seção "Simulador de carreira
 * (IA)".
 *
 * Não existe scheduler/cron no projeto ainda (decisão consciente — ver
 * contexto da tarefa: virar automático é trabalho futuro, não deste
 * corte). Este script é pra ser rodado manualmente (ou por um agendador
 * externo no futuro — cron do SO, GitHub Actions schedule, etc.):
 *
 *   npx ts-node scripts/purge-old-simulations.ts          # aplica de verdade
 *   npx ts-node scripts/purge-old-simulations.ts --dry-run # só relata quantas linhas seriam apagadas
 *
 * `SimulationMessage` tem `onDelete: Cascade` a partir de
 * `SimulationSession` (ver prisma/schema.prisma) — apagar a sessão já
 * apaga as mensagens associadas, não precisa de um passo separado.
 *
 * Roda com a mesma `DATABASE_URL` do backend (role `postgres`, via
 * Prisma) — mesmo client/credencial que já ignora RLS para as operações
 * privilegiadas do próprio backend (signup, DELETE /me etc.).
 */
import { PrismaClient } from '@prisma/client';

const RETENTION_DAYS = 90;

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);

  const prisma = new PrismaClient();
  try {
    const matching = await prisma.simulationSession.findMany({
      where: { startedAt: { lt: cutoff } },
      select: { id: true, userId: true, startedAt: true, status: true },
    });

    if (matching.length === 0) {
      console.log(
        JSON.stringify({
          event: 'purge_old_simulations_noop',
          cutoff: cutoff.toISOString(),
          retentionDays: RETENTION_DAYS,
        }),
      );
      return;
    }

    if (dryRun) {
      console.log(
        JSON.stringify({
          event: 'purge_old_simulations_dry_run',
          cutoff: cutoff.toISOString(),
          retentionDays: RETENTION_DAYS,
          sessionsThatWouldBeDeleted: matching.length,
        }),
      );
      return;
    }

    const result = await prisma.simulationSession.deleteMany({
      where: { startedAt: { lt: cutoff } },
    });

    console.log(
      JSON.stringify({
        event: 'purge_old_simulations_completed',
        cutoff: cutoff.toISOString(),
        retentionDays: RETENTION_DAYS,
        sessionsDeleted: result.count,
      }),
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(
    JSON.stringify({
      event: 'purge_old_simulations_failed',
      error: error instanceof Error ? error.message : String(error),
    }),
  );
  process.exitCode = 1;
});
