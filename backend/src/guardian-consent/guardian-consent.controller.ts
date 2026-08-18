import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { GuardianConsentService } from './guardian-consent.service';
import { ConfirmGuardianConsentDto } from './dto/confirm-guardian-consent.dto';
import { GUARDIAN_CONSENT_CONFIRM_THROTTLE } from '../common/rate-limit.constants';

@ApiTags('guardian-consent')
@Controller('guardian-consent')
export class GuardianConsentController {
  constructor(private readonly guardianConsent: GuardianConsentService) {}

  /**
   * Endpoint público (sem `JwtAuthGuard`, de propósito): quem confirma é o
   * responsável clicando no link, não o titular da conta menor — ele não
   * tem sessão/JWT nesse fluxo. Ver docs/backlog.md, item P0.
   *
   * 10 req / 10 min por IP (`ThrottlerGuard` padrão, sem customização — ver
   * docs/architecture.md, "Rate limit + teto de sessões diário no
   * simulador"): defesa complementar, a proteção principal contra
   * força-bruta é a entropia do token (256 bits, `randomBytes(32)`).
   */
  @Throttle({ default: GUARDIAN_CONSENT_CONFIRM_THROTTLE })
  @Post('confirm')
  async confirm(@Body() dto: ConfirmGuardianConsentDto) {
    await this.guardianConsent.confirm(dto.token);
    return { confirmed: true };
  }
}
