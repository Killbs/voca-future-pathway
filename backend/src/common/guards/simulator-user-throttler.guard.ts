import { Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectThrottlerStorage, ThrottlerGuard, ThrottlerStorage } from '@nestjs/throttler';
import {
  RATE_LIMIT_ERROR_MESSAGE,
  SIMULATOR_USER_THROTTLE,
  SIMULATOR_USER_THROTTLE_NAME,
} from '../rate-limit.constants';

/**
 * Rate limit dos endpoints do simulador que disparam chamadas pagas à
 * Anthropic (`POST /simulator/sessions`, `POST
 * /simulator/sessions/:id/messages`) — 6 req/min, rastreado por
 * `request.user.sub`, NUNCA por IP.
 *
 * Por que um guard customizado em vez de só `@Throttle(...)` sobre o
 * throttler 'default' global: o comportamento padrão do `ThrottlerGuard` é
 * rastrear por IP (`getTracker` base retorna `req.ip`). Se usássemos o
 * 'default' global aqui, vários alunos atrás do mesmo NAT escolar
 * dividiriam a MESMA cota de 6 req/min — punição coletiva por infra
 * compartilhada, não por uso individual abusivo. Sobrescrever `getTracker`
 * resolve isso: cada usuário autenticado tem sua própria janela.
 *
 * Config própria (`super({ throttlers: [...] }, ...)`), não reaproveita o
 * array de throttlers de `ThrottlerModule.forRoot` em `app.module.ts` — de
 * propósito: assim este guard opera num namespace de throttler
 * (`simulator-user`) completamente independente do `default` (IP) usado
 * pelo `ThrottlerGuard` global (`APP_GUARD`). Os dois guards são aplicados
 * juntos nas rotas do simulador (`@SkipThrottle()` no controller desliga só
 * o `default` nessas duas rotas — ver `SimulatorController`), então o único
 * limite que efetivamente vale ali é este, por usuário.
 *
 * Reaproveita o `ThrottlerStorage` injetado globalmente por
 * `ThrottlerModule.forRoot` (módulo `@Global()`) — mesmo backend de memória
 * do throttler `default`, sem precisar de um segundo storage: as chaves são
 * namespaced por nome do throttler (`simulator-user` vs `default`) então
 * não colidem.
 */
@Injectable()
export class SimulatorUserThrottlerGuard extends ThrottlerGuard {
  /**
   * `@Inject(Reflector)` explícito no 2º parâmetro é NECESSÁRIO aqui, não
   * cosmético — sem ele, resolvido via HTTP real (`rate-limit.spec.ts`,
   * supertest) descobriu que o Nest injetava a MESMA instância de
   * `ThrottlerStorage` nos dois parâmetros (bug real, não hipotético: toda
   * requisição pra este guard quebrava com 500 — `this.reflector.
   * getAllAndOverride is not a function`). A classe base `ThrottlerGuard`
   * (compilada de fábrica no pacote, com metadata de decorator já embutida
   * no `.js` publicado) resolve `reflector: Reflector` sem decorator
   * explícito sem problema; ao SUBCLASSEAR com um construtor próprio nesta
   * base de código, a metadata `design:paramtypes` emitida pra esse 2º
   * parâmetro não bastou para o Nest resolver o token certo — por isso o
   * `@Inject(Reflector)` explícito, para não depender de inferência frágil.
   */
  constructor(
    @InjectThrottlerStorage() storageService: ThrottlerStorage,
    @Inject(Reflector) reflector: Reflector,
  ) {
    super(
      {
        throttlers: [{ name: SIMULATOR_USER_THROTTLE_NAME, ...SIMULATOR_USER_THROTTLE }],
        errorMessage: RATE_LIMIT_ERROR_MESSAGE,
      },
      storageService,
      reflector,
    );
  }

  /**
   * Só alcançável depois de `JwtAuthGuard` (guard de classe, roda antes dos
   * guards de método — ver `SimulatorController`), que já preenche
   * `request.user`. O fallback pra `'anonymous'` é só defensivo (nunca devia
   * ser exercitado em uso correto) — deliberadamente NÃO cai para `req.ip`
   * nesse caso, porque isso reintroduziria silenciosamente o problema de NAT
   * que este guard existe pra evitar.
   */
  // `Record<string, any>` reproduz a assinatura exata de `ThrottlerGuard.getTracker`
  // (`@nestjs/throttler`) — precisa bater pra ser um override válido.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected async getTracker(req: Record<string, any>): Promise<string> {
    return req.user?.sub ?? 'anonymous';
  }
}
