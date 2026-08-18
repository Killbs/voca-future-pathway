import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import RequiresGuardianConsent from './RequiresGuardianConsent';

const mockUseAuth = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderGuarded() {
  return render(
    <RequiresGuardianConsent>
      <div>Conteúdo sensível</div>
    </RequiresGuardianConsent>,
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
    expect(screen.queryByText('Conteúdo sensível')).not.toBeInTheDocument();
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
