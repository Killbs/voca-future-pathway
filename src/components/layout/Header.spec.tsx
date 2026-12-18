import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import Header from './Header';

const authState = { isAuthenticated: false };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => authState }));
vi.mock('@/components/auth/UserNav', () => ({ UserNav: () => <div>menu do usuário</div> }));

const renderHeader = () =>
  render(
    <MemoryRouter>
      <Header />
    </MemoryRouter>,
  );

describe('Header — botão Cadastrar', () => {
  it('mostra "Cadastrar" apontando para /cadastro para visitante', () => {
    authState.isAuthenticated = false;
    renderHeader();
    expect(screen.getByRole('link', { name: 'Cadastrar' })).toHaveAttribute('href', '/cadastro');
  });

  it('mostra "Cadastrar" também no menu do celular', async () => {
    authState.isAuthenticated = false;
    renderHeader();
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menu' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('link', { name: 'Cadastrar' })).toHaveAttribute('href', '/cadastro');
  });

  it('esconde "Cadastrar" para usuário logado', () => {
    authState.isAuthenticated = true;
    renderHeader();
    expect(screen.queryByRole('link', { name: 'Cadastrar' })).not.toBeInTheDocument();
  });
});
