import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MeModule } from './me/me.module';
import { ProfilesModule } from './profiles/profiles.module';
import { SimulatorModule } from './simulator/simulator.module';
import { DEFAULT_THROTTLE, RATE_LIMIT_ERROR_MESSAGE } from './common/rate-limit.constants';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    /**
     * Rate limit (docs/architecture.md, "Rate limit + teto de sessões diário
     * no simulador"). `default` (60 req/min, rastreado por IP — comportamento
     * padrão do `ThrottlerGuard`) cobre tudo que não tiver um limite mais
     * específico via `@Throttle(...)` na própria rota (ver
     * `AuthController.signup`, `GuardianConsentController.confirm`). Os
     * endpoints do simulador que disparam chamada paga à Anthropic usam um
     * guard à parte, rastreado por usuário (`SimulatorUserThrottlerGuard`,
     * `backend/src/common/guards/simulator-user-throttler.guard.ts`), não
     * este throttler nomeado `default`.
     *
     * LIMITAÇÃO CONHECIDA: `@nestjs/throttler` guarda o estado (contadores
     * das janelas) em memória do processo por padrão
     * (`ThrottlerStorageService`) — aceitável hoje porque a infra é uma
     * única instância do backend, mas para de proteger direito se um dia
     * houver múltiplas instâncias rodando atrás de um load balancer (cada
     * instância teria seu próprio contador isolado, então o limite real
     * efetivo vira `limite × nº de instâncias`). `ThrottlerStorage` é
     * plugável (ex.: Redis via `@nestjs/throttler`'s storage option) — troca
     * de storage fica como trabalho futuro, quando a decisão de
     * escalonamento horizontal existir (ver docs/architecture.md,
     * "Infraestrutura"). Não implementado agora deliberadamente.
     */
    ThrottlerModule.forRoot({
      throttlers: [DEFAULT_THROTTLE],
      errorMessage: RATE_LIMIT_ERROR_MESSAGE,
    }),
    PrismaModule,
    ProfilesModule,
    AuthModule,
    MeModule,
    SimulatorModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
