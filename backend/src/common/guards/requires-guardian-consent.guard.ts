import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface MinorFlagRow {
  is_minor: boolean;
  guardian_consent_at: Date | null;
}

/**
 * Guard reutilizável para features sensíveis — decisão de produto já
 * tomada (docs/backlog.md, item P0 "Gating de features para menor +
 * consentimento do responsável"): simulador de carreira com IA e
 * mentorias/comunidades (contato com adulto desconhecido) ficam
 * bloqueados para usuário menor de idade sem consentimento do
 * responsável confirmado. Cadastro, teste vocacional e relatório básico
 * NÃO usam este guard — continuam liberados para preservar o funil da
 * persona principal.
 *
 * Deve rodar DEPOIS de `JwtAuthGuard` (usa `request.user.sub`, preenchido
 * pela estratégia JWT — ver `JwtStrategy`/`CurrentUser`):
 *   `@UseGuards(JwtAuthGuard, RequiresGuardianConsentGuard)`
 *
 * Estado atual (revisão de 2026-08-17): os endpoints de simulador/
 * mentorias/comunidades NÃO EXISTEM no backend ainda — são só mock no
 * front (ver `src/pages/CareerSimulatorPage.tsx`, `src/pages/dashboard/
 * SimulatorPage.tsx`, `src/pages/dashboard/MentorshipPage.tsx`). Não há
 * hoje nenhum endpoint real que se qualifique para aplicar este guard —
 * ele fica pronto e documentado para quando esses endpoints existirem. O
 * bloqueio de verdade, hoje, é feito no front por
 * `src/components/auth/RequiresGuardianConsent.tsx` (rotas `/simulador`,
 * `/dashboard/simulador`, `/dashboard/mentorias`).
 */
@Injectable()
export class RequiresGuardianConsentGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId: string | undefined = request.user?.sub;

    if (!userId) {
      // Defensivo — se este guard rodar sem JwtAuthGuard antes, não há
      // `request.user` para checar. JwtAuthGuard já deveria ter negado
      // antes disso (401), então isso nunca deveria ser alcançável em uso
      // correto, mas nega em vez de assumir "não é menor" por ausência de
      // dado.
      throw new ForbiddenException('Autenticação necessária.');
    }

    // Mesma view usada por MeService.getMe — is_minor sempre derivado de
    // birth_date em tempo de leitura, nunca lido de coluna armazenada.
    const [sensitive] = await this.prisma.$queryRaw<MinorFlagRow[]>`
      SELECT is_minor, guardian_consent_at
      FROM sensitive_data_with_minor_flag
      WHERE user_id = ${userId}::uuid
    `;

    const isMinor = sensitive?.is_minor ?? false;
    const hasGuardianConsent = sensitive?.guardian_consent_at != null;

    if (isMinor && !hasGuardianConsent) {
      throw new ForbiddenException(
        'Essa funcionalidade precisa da autorização do seu responsável.',
      );
    }

    return true;
  }
}
