import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GuardianConsentService } from './guardian-consent.service';
import { ConfirmGuardianConsentDto } from './dto/confirm-guardian-consent.dto';

@ApiTags('guardian-consent')
@Controller('guardian-consent')
export class GuardianConsentController {
  constructor(private readonly guardianConsent: GuardianConsentService) {}

  /**
   * Endpoint público (sem `JwtAuthGuard`, de propósito): quem confirma é o
   * responsável clicando no link, não o titular da conta menor — ele não
   * tem sessão/JWT nesse fluxo. Ver docs/backlog.md, item P0.
   */
  @Post('confirm')
  async confirm(@Body() dto: ConfirmGuardianConsentDto) {
    await this.guardianConsent.confirm(dto.token);
    return { confirmed: true };
  }
}
