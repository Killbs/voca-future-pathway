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

vi.mock('@/lib/api', () => ({
  api: {
    getMe: (...args: unknown[]) => mockGetMe(...args),
    updateMe: (...args: unknown[]) => mockUpdateMe(...args),
    deleteMe: (...args: unknown[]) => mockDeleteMe(...args),
    addConsent: vi.fn(),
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
};

function Probe() {
  const auth = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(auth.isLoading)}</span>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="name">{auth.user?.name ?? ''}</span>
      <span data-testid="journeyObjective">{auth.user?.journeyObjective ?? ''}</span>
      <span data-testid="enneagram">{auth.user?.enneagramResult ? 'has-mock-extras' : ''}</span>
      <button onClick={() => auth.login('ana@example.com', 'senha1234')}>login</button>
      <button onClick={() => auth.logout()}>logout</button>
      <button onClick={() => auth.deleteAccount()}>delete</button>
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
    // achievements/mascotId/hobbies/enneagramResult continuam mock (fora de
    // escopo deste corte) — mas devem estar presentes no objeto final.
    expect(screen.getByTestId('enneagram').textContent).toBe('has-mock-extras');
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
