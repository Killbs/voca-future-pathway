import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RequiresGuardianConsentGuard } from '../common/guards/requires-guardian-consent.guard';
import { SimulatorUserThrottlerGuard } from '../common/guards/simulator-user-throttler.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { SupabaseJwtPayload } from '../auth/jwt.strategy';
import { SimulatorService } from './simulator.service';
import { SubmitChoiceDto } from './dto/submit-choice.dto';
import { StartSessionDto } from './dto/start-session.dto';

/**
 * Simulador de carreira (IA) — feature sensível (decisão de produto já
 * tomada, docs/backlog.md "Gating de features para menor + consentimento
 * do responsável"): atrás de `JwtAuthGuard` (usuário deslogado nunca
 * acessa) E `RequiresGuardianConsentGuard` (menor sem consentimento do
 * responsável confirmado nunca acessa) em TODOS os endpoints deste
 * controller — é exatamente o alvo real que o guard estava documentado
 * como "sem alvo real ainda" até este corte.
 */
@ApiTags('simulator')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RequiresGuardianConsentGuard)
@Controller('simulator')
export class SimulatorController {
  constructor(private readonly simulator: SimulatorService) {}

  /**
   * Inicia uma sessão nova — `professionKey` é uma das 5 chaves fechadas
   * validadas por `StartSessionDto` (400 antes de qualquer chamada à
   * Anthropic se estiver fora da allowlist), nunca texto livre interpretado
   * (evita prompt injection via nome de profissão). Devolve a primeira
   * cena já gerada.
   *
   * Rate limit: 6 req/min por USUÁRIO (`request.user.sub`), não por IP —
   * `SimulatorUserThrottlerGuard` (`@SkipThrottle()` desliga o `default`
   * global/IP nesta rota, deixando só o rastreio por usuário valendo; ver
   * comentário do guard e docs/architecture.md). Cada chamada dispara 2
   * chamadas pagas à Anthropic (Sonnet + Haiku).
   *
   * Teto diário separado (regra de negócio, não throttler): ver guard-clause
   * no início de `SimulatorService.startSession` — 10 sessões novas por
   * usuário/dia (`SIMULATOR_MAX_SESSIONS_PER_DAY`), 403 na 11ª tentativa.
   */
  @SkipThrottle()
  @UseGuards(SimulatorUserThrottlerGuard)
  @Post('sessions')
  startSession(@CurrentUser() user: SupabaseJwtPayload, @Body() dto: StartSessionDto) {
    return this.simulator.startSession(user.sub, dto.professionKey);
  }

  /**
   * `choiceId` precisa ser uma das opções da última cena da sessão —
   * validado no service. Devolve a próxima cena (ou final).
   *
   * Mesmo rate limit de `POST /simulator/sessions` — 6 req/min por usuário,
   * mesmo motivo (2 chamadas pagas à Anthropic por request).
   */
  @SkipThrottle()
  @UseGuards(SimulatorUserThrottlerGuard)
  @Post('sessions/:id/messages')
  submitChoice(@CurrentUser() user: SupabaseJwtPayload, @Param('id') id: string, @Body() dto: SubmitChoiceDto) {
    return this.simulator.submitChoice(user.sub, id, dto.choiceId);
  }

  /**
   * Útil pro front recarregar o estado se o usuário atualizar a página no
   * meio da simulação. Leitura pura, sem custo de IA — não tem guard de
   * rate limit dedicado, só o `default` global (60 req/min via `APP_GUARD`,
   * rastreado por IP; ver docs/architecture.md — o rastreio por usuário não
   * é viável aqui sem tornar `JwtAuthGuard` global, porque guards globais
   * rodam ANTES dos guards de controller/rota no Nest, então `request.user`
   * ainda não existiria no momento em que o throttler global avaliasse o
   * tracker).
   */
  @Get('sessions/:id')
  getSession(@CurrentUser() user: SupabaseJwtPayload, @Param('id') id: string) {
    return this.simulator.getSession(user.sub, id);
  }
}
