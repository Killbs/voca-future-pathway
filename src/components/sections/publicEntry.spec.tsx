import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Audiences from './Audiences';
import WorkdayShowcase from './WorkdayShowcase';

const auth = vi.hoisted(() => ({ user: null as { id: string } | null }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth }));

describe('entradas da área pública', () => {
  it('oferece um caminho para cada momento', () => {
    render(<Audiences />, { wrapper: MemoryRouter });
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/simulador', '/proposito', '/teste']);
  });

  it('simulador destaca os quatro casos atualizados e leva visitante ao cadastro', () => {
    auth.user = null;
    render(<WorkdayShowcase onSimulatorPage />, { wrapper: MemoryRouter });
    expect(screen.getAllByText('Formato atualizado')).toHaveLength(4);
    expect(screen.getByText(/Outras 3 simulações estão disponíveis na versão em texto/)).toBeInTheDocument();
    screen.getAllByRole('link').forEach((l) => expect(l).toHaveAttribute('href', '/cadastro'));
  });

  it('quem está logado vai direto à simulação', () => {
    auth.user = { id: 'u1' };
    render(<WorkdayShowcase onSimulatorPage />, { wrapper: MemoryRouter });
    screen.getAllByRole('link').forEach((l) => expect(l.getAttribute('href')).toMatch(/^\/dashboard\/simulador\//));
  });
});
