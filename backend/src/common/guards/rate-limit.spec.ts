import { CanActivate, Controller, ExecutionContext, INestApplication, Injectable, Post, Req, UseGuards } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import { SimulatorUserThrottlerGuard } from './simulator-user-throttler.guard';
import { RequiresGuardianConsentGuard } from './requires-guardian-consent.guard';
import { AuthController } from '../../auth/auth.controller';
import { AuthService } from '../../auth/auth.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { GuardianConsentController } from '../../guardian-consent/guardian-consent.controller';
import { GuardianConsentService } from '../../guardian-consent/guardian-consent.service';
import { SimulatorController } from '../../simulator/simulator.controller';
import { SimulatorService } from '../../simulator/simulator.service';
import {
  DEFAULT_THROTTLE,
  GUARDIAN_CONSENT_CONFIRM_THROTTLE,
  RATE_LIMIT_ERROR_MESSAGE,
  SIGNUP_THROTTLE,
} from '../rate-limit.constants';

/**
 * Prova, via HTTP real (supertest contra um `INestApplication` de verdade,
 * não mocks de storage) que os limites concretos definidos em
 * `rate-limit.constants.ts` — os mesmos usados por `AppModule`,
 * `AuthController`, `GuardianConsentController` e `SimulatorController` —
 * realmente bloqueiam com 429 depois do número configurado de requisições,
 * que a mensagem de erro é a mesma em PT-BR do corpo da resposta, e que o
 * rastreio por usuário do simulador não compartilha contador entre usuários
 * diferentes (o problema de NAT escolar que `SimulatorUserThrottlerGuard`
 * existe pra evitar).
 *
 * Módulo de teste minimalista (não sobe `AppModule` inteiro — evitaria
 * precisar de Supabase/Prisma/Anthropic reais só pra testar throttling) mas
 * usando as MESMAS classes/config de produção: `ThrottlerModule.forRoot`
 * com `DEFAULT_THROTTLE`, `APP_GUARD` = `ThrottlerGuard` global, `@Throttle`
 * com os mesmos objetos de limite usados nos controllers reais, e
 * `SimulatorUserThrottlerGuard` sem nenhuma modificação.
 */
@Injectable()
class FakeAuthGuard implements CanActivate {
  // Substitui JwtAuthGuard só pra popular request.user a partir de um
  // header de teste — o que está sob teste aqui é o comportamento do
  // ThrottlerGuard/SimulatorUserThrottlerGuard, não a validação de JWT em
  // si (já coberta por jwt-auth.guard.spec.ts).
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const sub = req.headers['x-test-user'];
    if (sub) req.user = { sub };
    return true;
  }
}

@Controller('test')
class RateLimitTestController {
  /** Sem override — usa só o `default` global (60/min por IP). */
  @Post('default')
  defaultRoute() {
    return { ok: true };
  }

  /** Mesmo objeto de limite usado em `AuthController.signup` (5/10min, IP). */
  @Throttle({ default: SIGNUP_THROTTLE })
  @Post('signup-like')
  signupLike() {
    return { ok: true };
  }

  /** Mesmo objeto de limite usado em `GuardianConsentController.confirm` (10/10min, IP). */
  @Throttle({ default: GUARDIAN_CONSENT_CONFIRM_THROTTLE })
  @Post('guardian-consent-like')
  guardianConsentLike() {
    return { ok: true };
  }

  /** Mesmo guard usado nas rotas do simulador — 6/min por `request.user.sub`. */
  @UseGuards(FakeAuthGuard, SimulatorUserThrottlerGuard)
  @Post('simulator-like')
  simulatorLike(@Req() req: { user?: { sub: string } }) {
    return { ok: true, user: req.user?.sub };
  }
}

describe('Rate limit — HTTP real (supertest, sem mockar o storage do throttler)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot({
          throttlers: [DEFAULT_THROTTLE],
          errorMessage: RATE_LIMIT_ERROR_MESSAGE,
        }),
      ],
      controllers: [RateLimitTestController],
      providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }, SimulatorUserThrottlerGuard],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/signup — 5 req / 10 min por IP', () => {
    it('permite as primeiras 5 requisições e bloqueia (429) a 6ª, com mensagem PT-BR no corpo', async () => {
      const server = app.getHttpServer();

      for (let i = 0; i < 5; i++) {
        const res = await request(server).post('/test/signup-like');
        expect(res.status).toBe(201);
      }

      const sixth = await request(server).post('/test/signup-like');
      expect(sixth.status).toBe(429);
      expect(sixth.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
      expect(sixth.body.message).not.toMatch(/Too Many Requests/i);
    });
  });

  describe('POST /guardian-consent/confirm — 10 req / 10 min por IP', () => {
    it('permite as primeiras 10 requisições e bloqueia (429) a 11ª, com mensagem PT-BR no corpo', async () => {
      const server = app.getHttpServer();

      for (let i = 0; i < 10; i++) {
        const res = await request(server).post('/test/guardian-consent-like');
        expect(res.status).toBe(201);
      }

      const eleventh = await request(server).post('/test/guardian-consent-like');
      expect(eleventh.status).toBe(429);
      expect(eleventh.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
    });
  });

  describe('POST /simulator/sessions (e /messages) — 6 req / min por usuário, não por IP', () => {
    it('permite as primeiras 6 requisições de um usuário e bloqueia (429) a 7ª, com mensagem PT-BR', async () => {
      const server = app.getHttpServer();

      for (let i = 0; i < 6; i++) {
        const res = await request(server).post('/test/simulator-like').set('x-test-user', 'user-A');
        expect(res.status).toBe(201);
      }

      const seventh = await request(server).post('/test/simulator-like').set('x-test-user', 'user-A');
      expect(seventh.status).toBe(429);
      expect(seventh.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
    });

    it('rastreia por usuário, não por IP: um segundo usuário (mesma "conexão"/IP de teste) tem cota própria, intacta, mesmo com o primeiro já bloqueado', async () => {
      const server = app.getHttpServer();

      // user-B nunca fez nenhuma requisição nesta rota ainda neste teste —
      // suas 6 primeiras devem passar mesmo que user-A (mesmo IP de teste,
      // supertest sempre bate do mesmo host) já tenha estourado o limite
      // no teste anterior. Isso é a prova de que o rastreio é por
      // request.user.sub, não por IP (o problema de NAT escolar).
      for (let i = 0; i < 6; i++) {
        const res = await request(server).post('/test/simulator-like').set('x-test-user', 'user-B');
        expect(res.status).toBe(201);
        expect(res.body.user).toBe('user-B');
      }

      const seventhForB = await request(server).post('/test/simulator-like').set('x-test-user', 'user-B');
      expect(seventhForB.status).toBe(429);

      // user-A continua bloqueado (não foi "perdoado" pela atividade de user-B).
      const stillBlockedForA = await request(server).post('/test/simulator-like').set('x-test-user', 'user-A');
      expect(stillBlockedForA.status).toBe(429);
    });
  });

  describe('rota sem override — só o `default` global (60 req/min, IP)', () => {
    it('não é afetada pelos limites mais apertados de outras rotas (contador por rota+throttler, não global de fato)', async () => {
      const server = app.getHttpServer();

      // As rotas acima já estouraram seus próprios limites nos testes
      // anteriores; a rota "default" (sem @Throttle) deve continuar liberada.
      const res = await request(server).post('/test/default');
      expect(res.status).toBe(201);
    });
  });
});

/**
 * Lacuna que os testes acima não cobrem: `RateLimitTestController` é
 * sintético — usa os MESMOS objetos de limite/guard de produção, mas nunca
 * toca `AuthController`/`GuardianConsentController`/`SimulatorController`
 * de verdade. Se alguém remover `@Throttle`/`@SkipThrottle`/`@UseGuards`
 * desses controllers reais por engano (ex. num refactor), a suíte acima
 * continua 100% verde e o CI não pega. Este segundo bloco monta os
 * controllers de PRODUÇÃO de verdade (services reais mockados, guards de
 * auth/consentimento sobrescritos por stubs que sempre autorizam — o que
 * está sob teste aqui é throttling, não autenticação) e prova o mesmo
 * comportamento de 429 neles diretamente.
 */
describe('Rate limit — decorators aplicados nos controllers reais de produção', () => {
  let app: INestApplication;

  const authServiceMock = { signup: jest.fn().mockResolvedValue({ userId: 'user-1', email: 'a@a.com' }) };
  const guardianConsentServiceMock = { confirm: jest.fn().mockResolvedValue({ userId: 'user-1' }) };
  const simulatorServiceMock = {
    startSession: jest.fn().mockResolvedValue({ sessionId: 's1', status: 'ongoing', scene: {} }),
    submitChoice: jest.fn().mockResolvedValue({ sessionId: 's1', status: 'ongoing', scene: {} }),
  };

  const allowAllGuard: CanActivate = {
    canActivate: (context: ExecutionContext) => {
      const req = context.switchToHttp().getRequest();
      req.user = { sub: 'user-real-1' };
      return true;
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot({
          throttlers: [DEFAULT_THROTTLE],
          errorMessage: RATE_LIMIT_ERROR_MESSAGE,
        }),
      ],
      controllers: [AuthController, GuardianConsentController, SimulatorController],
      providers: [
        { provide: APP_GUARD, useClass: ThrottlerGuard },
        SimulatorUserThrottlerGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: GuardianConsentService, useValue: guardianConsentServiceMock },
        { provide: SimulatorService, useValue: simulatorServiceMock },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue(allowAllGuard)
      .overrideGuard(RequiresGuardianConsentGuard)
      .useValue(allowAllGuard)
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('AuthController.signup real: 5 passam, 6ª 429 em PT-BR — prova que @Throttle não foi removido do controller de produção', async () => {
    const server = app.getHttpServer();
    const body = { email: 'teste@seufuturo.local', password: 'SenhaForte123!', name: 'Teste', birthDate: '1990-01-01', acceptedTerms: true };

    for (let i = 0; i < 5; i++) {
      const res = await request(server).post('/auth/signup').send(body);
      expect(res.status).toBe(201);
    }

    const sixth = await request(server).post('/auth/signup').send(body);
    expect(sixth.status).toBe(429);
    expect(sixth.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
  });

  it('GuardianConsentController.confirm real: 10 passam, 11ª 429 — prova que @Throttle não foi removido do controller de produção', async () => {
    const server = app.getHttpServer();

    for (let i = 0; i < 10; i++) {
      const res = await request(server).post('/guardian-consent/confirm').send({ token: 'token-de-teste' });
      expect(res.status).toBe(201);
    }

    const eleventh = await request(server).post('/guardian-consent/confirm').send({ token: 'token-de-teste' });
    expect(eleventh.status).toBe(429);
    expect(eleventh.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
  });

  it('SimulatorController.startSession real: 6 passam, 7ª 429 — prova que @SkipThrottle()+@UseGuards(SimulatorUserThrottlerGuard) não foram removidos', async () => {
    const server = app.getHttpServer();

    for (let i = 0; i < 6; i++) {
      const res = await request(server).post('/simulator/sessions').send({ professionKey: 'dev_software' });
      expect(res.status).toBe(201);
    }

    const seventh = await request(server).post('/simulator/sessions').send({ professionKey: 'dev_software' });
    expect(seventh.status).toBe(429);
    expect(seventh.body.message).toBe(RATE_LIMIT_ERROR_MESSAGE);
  });
});
