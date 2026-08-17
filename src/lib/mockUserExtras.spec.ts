import { describe, it, expect, beforeEach } from 'vitest';
import { getOrCreateMockExtras, updateMockExtras, clearMockExtras } from './mockUserExtras';

describe('mockUserExtras', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('gera e persiste extras mock na primeira leitura', () => {
    const extras = getOrCreateMockExtras('user-1');

    expect(extras.enneagramResult).not.toBeNull();
    expect(extras.hobbies.length).toBeGreaterThan(0);
    expect(localStorage.getItem('mock_user_extras:user-1')).not.toBeNull();
  });

  it('devolve os mesmos extras em leituras seguintes (não gera um novo tipo aleatório a cada chamada)', () => {
    const first = getOrCreateMockExtras('user-1');
    const second = getOrCreateMockExtras('user-1');

    expect(second).toEqual(first);
  });

  it('extras de usuários diferentes não se misturam', () => {
    const a = getOrCreateMockExtras('user-a');
    const b = getOrCreateMockExtras('user-b');

    expect(localStorage.getItem('mock_user_extras:user-a')).not.toEqual(
      localStorage.getItem('mock_user_extras:user-b'),
    );
    expect(a).toBeDefined();
    expect(b).toBeDefined();
  });

  it('updateMockExtras faz merge parcial sem apagar os outros campos', () => {
    const original = getOrCreateMockExtras('user-1');
    const updated = updateMockExtras('user-1', { mascotId: 999 });

    expect(updated.mascotId).toBe(999);
    expect(updated.hobbies).toEqual(original.hobbies);
    expect(updated.enneagramResult).toEqual(original.enneagramResult);
  });

  it('clearMockExtras remove os dados do localStorage', () => {
    getOrCreateMockExtras('user-1');
    clearMockExtras('user-1');

    expect(localStorage.getItem('mock_user_extras:user-1')).toBeNull();
  });
});
