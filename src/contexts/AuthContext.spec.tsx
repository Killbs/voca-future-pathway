import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './AuthContext';
import { useAuth } from '@/hooks/useAuth';

const authStateCallbacks: Array<(event: string, session: unknown) => void> = [];

const mockGetSession = vi.fn();
const mockSignInWithPassword = vi.fn();
const mockSignOut = vi.fn();

vi.mock('@/lib/supabaseClient', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      signInWithPassword: (...args: unknown[]) => mockSignInWithPassword(...args),
      signOut: (...args: unknown[]) => mockSignOut(...args),
      onAuthStateChange: (cb: (event: string, session: unknown) => void) => {
        authStateCallbacks.push(cb);
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
    },
  },
}));

const mockGetMe = vi.fn();
const mockUpdateMe = vi.fn();
const mockDeleteMe = vi.fn();
const mockAddTestResult = vi.fn();

vi.mock('@/lib/api', () => ({
  api: {
    getMe: (...args: unknown[]) => mockGetMe(...args),
    updateMe: (...args: unknown[]) => mockUpdateMe(...args),
    deleteMe: (...args: unknown[]) => mockDeleteMe(...args),
    addConsent: vi.fn(),
    addTestResult: (...args: unknown[]) => mockAddTestResult(...args),
  },
}));

const fakeSession = {
  user: { id: 'user-1', email: 'ana@example.com' },
  access_token: 'token-abc',
};

const fakeProfile = {
  id: 'user-1',
  name: 'Ana',
  avatarUrl: null,
  plan: 'Gratuito',
  status: 'Ensino Médio',
  preferences: { journeyObjective: 'Explorar' },
  isMinor: false,
  guardianConsentAt: null,
  testResult: null,
};

function Probe() {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(auth.isLoading)}</span>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="name">{auth.user?.name ?? ''}</span>
      <span data-testid="journeyObjective">{auth.user?.journeyObjective ?? ''}</span>
      <span data-testid="enneagram">{auth.user?.enneagramResult?.id ?? ''}</span>
      <button onClick={() => auth.login('ana@example.com', 'senha1234')}>login</button>
      <button onClick={() => auth.logout()}>logout</button>
      <button onClick={() => auth.deleteAccount()}>delete</button>
      <button onClick={() => auth.saveTestResult(5, [5, 5, 6, 5, 5, 7, 1, 5, 6])}>save-test-result</button>
      <button
        onClick={() =>
          auth.updateUser({
            status: 'Universidade',
            journeyObjective: 'Me desenvolver',
            achievements: [1, 2, 3],
          })
        }
      >
        update
      </button>
    </div>
  );
}

function renderAuth() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
    authStateCallbacks.length = 0;
    mockGetSession.mockReset();
    mockSignInWithPassword.mockReset();
    mockSignOut.mockReset();
    mockGetMe.mockReset();
    mockUpdateMe.mockReset();
    mockDeleteMe.mockReset();
    mockAddTestResult.mockReset();
  });

  it('fica em loading até a sessão hidratar, e não autenticado sem sessão', async () => {
    mockGetSession.mockResolvedValue({ data: { session: null } });

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));
    expect(screen.getByTestId('authenticated').textContent).toBe('false');
  });

  it('com sessão válida, busca o perfil e expõe o usuário combinando backend + preferences + mock extras', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue(fakeProfile);

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));
    expect(screen.getByTestId('name').textContent).toBe('Ana');
    expect(screen.getByTestId('journeyObjective').textContent).toBe('Explorar');
    // achievements/mascotId/hobbies continuam mock (fora de escopo deste
    // corte) — mas o usuário ainda não fez o teste (testResult=null), então
    // enneagramResult deve ser null, não sorteado.
    expect(screen.getByTestId('enneagram').textContent).toBe('');
  });

  it('enneagramResult vem do resultado real persistido no backend (testResult), não de sorteio mock', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue({
      ...fakeProfile,
      testResult: { resultTypeId: 5, answers: [5, 5, 6, 5, 5, 7, 1, 5, 6], completedAt: '2026-08-17T12:00:00Z' },
    });

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));
    expect(screen.getByTestId('enneagram').textContent).toBe('5');
  });

  it('saveTestResult chama POST /me/test-result e invalida o cache de /me', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue(fakeProfile);
    mockAddTestResult.mockResolvedValue({
      resultTypeId: 5,
      answers: [5, 5, 6, 5, 5, 7, 1, 5, 6],
      completedAt: '2026-08-17T12:00:00Z',
    });

    renderAuth();
    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));

    screen.getByText('save-test-result').click();

    await waitFor(() =>
      expect(mockAddTestResult).toHaveBeenCalledWith(5, [5, 5, 6, 5, 5, 7, 1, 5, 6]),
    );
    // getMe é chamado de novo (hidratação inicial + invalidação pós-save).
    await waitFor(() => expect(mockGetMe).toHaveBeenCalledTimes(2));
  });

  it('expiração/logout de sessão (onAuthStateChange emitindo null) derruba isAuthenticated', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue(fakeProfile);

    renderAuth();
    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));

    act(() => {
      authStateCallbacks.forEach((cb) => cb('SIGNED_OUT', null));
    });

    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('false'));
  });

  it('login chama supabase.auth.signInWithPassword com as credenciais', async () => {
    mockGetSession.mockResolvedValue({ data: { session: null } });
    mockSignInWithPassword.mockResolvedValue({ error: null });

    renderAuth();
    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'));

    screen.getByText('login').click();

    await waitFor(() =>
      expect(mockSignInWithPassword).toHaveBeenCalledWith({
        email: 'ana@example.com',
        password: 'senha1234',
      }),
    );
  });

  it('updateUser separa campos core/preferences (vão pro PATCH /me) dos campos mock (ficam só no localStorage)', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue(fakeProfile);
    mockUpdateMe.mockResolvedValue(fakeProfile);

    renderAuth();
    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));

    screen.getByText('update').click();

    await waitFor(() =>
      expect(mockUpdateMe).toHaveBeenCalledWith({
        status: 'Universidade',
        preferences: { journeyObjective: 'Me desenvolver' },
      }),
    );
    // achievements não é campo de backend — não deve vazar pro PATCH /me.
    const callArg = mockUpdateMe.mock.calls[0][0];
    expect(callArg).not.toHaveProperty('achievements');
  });

  it('deleteAccount chama DELETE /me e depois signOut', async () => {
    mockGetSession.mockResolvedValue({ data: { session: fakeSession } });
    mockGetMe.mockResolvedValue(fakeProfile);
    mockDeleteMe.mockResolvedValue(undefined);
    mockSignOut.mockResolvedValue({ error: null });

    renderAuth();
    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'));

    screen.getByText('delete').click();

    await waitFor(() => expect(mockDeleteMe).toHaveBeenCalled());
    expect(mockSignOut).toHaveBeenCalled();
  });
});
