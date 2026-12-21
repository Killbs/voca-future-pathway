import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { MeResponse } from '@/lib/api';
import {
  clearPendingTestResult,
  getMeAttachingPendingResult,
  readPendingTestResult,
  savePendingTestResult,
} from './pendingTestResult';

const pending = { algorithmVersion: 'v2', resultTypeId: 1, answers: [1, 4, 7] };
const me = (testResult: unknown = null) => ({ id: 'u1', testResult }) as unknown as MeResponse;

describe('pendingTestResult', () => {
  beforeEach(() => {
    clearPendingTestResult();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('sem pendente, só busca o perfil', async () => {
    const api = { getMe: vi.fn().mockResolvedValue(me()), addTestResult: vi.fn() };
    await getMeAttachingPendingResult(api);
    expect(api.getMe).toHaveBeenCalledTimes(1);
    expect(api.addTestResult).not.toHaveBeenCalled();
  });

  it('anexa o pendente à conta sem persona, devolve o perfil atualizado e limpa', async () => {
    savePendingTestResult(pending);
    const updated = me({ resultTypeId: 1 });
    const api = {
      getMe: vi.fn().mockResolvedValueOnce(me()).mockResolvedValueOnce(updated),
      addTestResult: vi.fn().mockResolvedValue(undefined),
    };
    await expect(getMeAttachingPendingResult(api)).resolves.toBe(updated);
    expect(api.addTestResult).toHaveBeenCalledWith(pending);
    expect(readPendingTestResult()).toBeNull();
  });

  it('nunca sobrescreve a persona que a conta já tem, e avisa', async () => {
    savePendingTestResult(pending);
    const api = { getMe: vi.fn().mockResolvedValue(me({ resultTypeId: 5 })), addTestResult: vi.fn() };
    const onKept = vi.fn();
    await getMeAttachingPendingResult(api, onKept);
    expect(api.addTestResult).not.toHaveBeenCalled();
    expect(onKept).toHaveBeenCalledTimes(1);
    expect(readPendingTestResult()).toBeNull();
  });

  it('falha ao salvar não derruba o login e mantém o pendente', async () => {
    savePendingTestResult(pending);
    const profile = me();
    const api = { getMe: vi.fn().mockResolvedValue(profile), addTestResult: vi.fn().mockRejectedValue(new Error('500')) };
    await expect(getMeAttachingPendingResult(api)).resolves.toBe(profile);
    expect(readPendingTestResult()).toEqual(pending);
  });

  it('ignora conteúdo corrompido', () => {
    window.sessionStorage.setItem('seufuturo:pending-test-result', '{quebrado');
    expect(readPendingTestResult()).toBeNull();
  });
});
