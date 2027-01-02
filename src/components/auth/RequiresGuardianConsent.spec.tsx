import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import RequiresGuardianConsent from './RequiresGuardianConsent';

vi.mock('@/components/layout/DashboardLayout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div data-testid="layout-com-menu">{children}</div>,
}));

const mockUseAuth = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderGuarded() {
  return render(
    <RequiresGuardianConsent>
      <div>Conteúdo sensível</div>
    </RequiresGuardianConsent>,
    { wrapper: ({ children }) => <QueryClientProvider client={new QueryClient()}><MemoryRouter>{children}</MemoryRouter></QueryClientProvider> },
  );
}

describe('RequiresGuardianConsent', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it('mostra o spinner enquanto a sessão está carregando, sem vazar o conteúdo nem bloquear precocemente', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: true, user: null });

    renderGuarded();

    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo sensível')).not.toBeInTheDocument();
  });

  it('usuário deslogado cai no fluxo normal (não é gating de menor) — renderiza o conteúdo', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: false, user: null });

    renderGuarded();

    expect(screen.getByText('Conteúdo sensível')).toBeInTheDocument();
  });

  it('bloqueia usuário menor sem consentimento do responsável', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { isMinor: true, guardianConsentAt: null },
    });

    renderGuarded();

    expect(screen.getByText('Autorização do responsável necessária')).toBeInTheDocument();
    // Não pode ser beco sem saída: menu e volta ao painel.
    expect(screen.getByTestId('layout-com-menu')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar ao painel' })).toHaveAttribute('href', '/dashboard');
    expect(screen.queryByText('Conteúdo sensível')).not.toBeInTheDocument();
  });

  it('"Meu responsável já autorizou" confere de novo e diz se ainda não chegou', async () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isLoading: false, user: { isMinor: true, guardianConsentAt: null } });
    renderGuarded();
    fireEvent.click(screen.getByRole('button', { name: 'Meu responsável já autorizou' }));
    expect(await screen.findByText(/ainda não chegou/)).toBeInTheDocument();
  });

  it('libera usuário menor COM consentimento do responsável confirmado', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { isMinor: true, guardianConsentAt: '2026-08-17T12:00:00.000Z' },
    });

    renderGuarded();

    expect(screen.getByText('Conteúdo sensível')).toBeInTheDocument();
    expect(screen.queryByText('Autorização do responsável necessária')).not.toBeInTheDocument();
  });

  it('nunca bloqueia usuário adulto, mesmo sem guardianConsentAt', () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { isMinor: false, guardianConsentAt: null },
    });

    renderGuarded();

    expect(screen.getByText('Conteúdo sensível')).toBeInTheDocument();
  });
});
