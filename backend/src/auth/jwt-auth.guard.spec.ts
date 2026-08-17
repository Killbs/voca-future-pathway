import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

function fakeContext(): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers: {} }),
      getResponse: () => ({}),
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  it('rejeita quando não há usuário autenticado (token ausente/inválido/expirado)', () => {
    const guard = new JwtAuthGuard();
    // handleRequest é o hook do passport chamado após a estratégia falhar
    // em validar o token — sem usuário, sem erro custom, deve sempre negar.
    expect(() => guard.handleRequest(null, null, null, fakeContext())).toThrow(UnauthorizedException);
  });

  it('propaga o erro original da estratégia quando presente', () => {
    const guard = new JwtAuthGuard();
    const originalError = new Error('jwt expired');
    expect(() => guard.handleRequest(originalError, null, null, fakeContext())).toThrow('jwt expired');
  });

  it('deixa passar quando a estratégia devolve um usuário válido', () => {
    const guard = new JwtAuthGuard();
    const user = { sub: 'user-1' };
    expect(guard.handleRequest(null, user, null, fakeContext())).toBe(user);
  });
});
