import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const mockUseAuth = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route path="/login" element={<div>Página de login</div>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Conteúdo protegido</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it('mostra o spinner de carregamento enquanto a sessão está sendo hidratada, sem redirecionar', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: true });

    renderProtected();

    expect(screen.getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
    expect(screen.queryByText('Página de login')).not.toBeInTheDocument();
  });

  it('redireciona para /login quando a sessão terminou de carregar e não há usuário autenticado', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: false });

    renderProtected();

    expect(screen.getByText('Página de login')).toBeInTheDocument();
  });

  it('renderiza o conteúdo protegido quando autenticado', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isLoading: false });

    renderProtected();

    expect(screen.getByText('Conteúdo protegido')).toBeInTheDocument();
  });
});
