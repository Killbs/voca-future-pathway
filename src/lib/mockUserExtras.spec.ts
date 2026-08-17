import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getOrCreateMockExtras, updateMockExtras, clearMockExtras } from './mockUserExtras';

describe('mockUserExtras', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('gera e persiste extras mock na primeira leitura', () => {
    const extras = getOrCreateMockExtras('user-1');

    expect(extras.mascotId).not.toBeNull();
    expect(extras.hobbies.length).toBeGreaterThan(0);
    expect(localStorage.getItem('mock_user_extras:user-1')).not.toBeNull();
  });

  it('devolve os mesmos extras em leituras seguintes (não gera um novo tipo aleatório a cada chamada)', () => {
    const first = getOrCreateMockExtras('user-1');
    const second = getOrCreateMockExtras('user-1');

    expect(second).toEqual(first);
  });

  it('extras de usuários diferentes não se misturam', () => {
    // mascotId é sorteado (Math.random) — sem travar a semente, este teste
    // seria estatisticamente flaky (1/9 de chance de sortear o mesmo mascote
    // para os dois usuários e comparar objetos idênticos por coincidência).
    const randomSpy = vi.spyOn(Math, 'random');
    randomSpy.mockReturnValueOnce(0).mockReturnValueOnce(0.99);

    const a = getOrCreateMockExtras('user-a');
    const b = getOrCreateMockExtras('user-b');

    randomSpy.mockRestore();

    expect(a.mascotId).not.toEqual(b.mascotId);
    expect(localStorage.getItem('mock_user_extras:user-a')).not.toBeNull();
    expect(localStorage.getItem('mock_user_extras:user-b')).not.toBeNull();
  });

  it('updateMockExtras faz merge parcial sem apagar os outros campos', () => {
    const original = getOrCreateMockExtras('user-1');
    const updated = updateMockExtras('user-1', { mascotId: 999 });

    expect(updated.mascotId).toBe(999);
    expect(updated.hobbies).toEqual(original.hobbies);
    expect(updated.achievements).toEqual(original.achievements);
  });

  it('clearMockExtras remove os dados do localStorage', () => {
    getOrCreateMockExtras('user-1');
    clearMockExtras('user-1');

    expect(localStorage.getItem('mock_user_extras:user-1')).toBeNull();
  });
});
