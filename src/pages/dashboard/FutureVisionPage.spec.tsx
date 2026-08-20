
import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FutureVisionPage from './FutureVisionPage';

// DashboardLayout puxa DashboardSidebar -> useAuth() — mesmo mock raso usado
// em ReportsPage.spec.tsx/SimulationSessionPage.spec.tsx, este teste não
// exercita navegação nenhuma.
vi.mock('@/components/layout/DashboardLayout', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

function renderPage(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <FutureVisionPage />
    </MemoryRouter>,
  );
}

describe('FutureVisionPage', () => {
  it('sem ?profession= na URL, usa a primeira profissão do catálogo como padrão', () => {
    renderPage('/dashboard/futuro');

    expect(screen.getByRole('combobox')).toHaveTextContent('Advocacia');
  });

  it('lê ?profession=<key> da URL e pré-seleciona a profissão correspondente', () => {
    renderPage('/dashboard/futuro?profession=ciencia_de_dados');

    expect(screen.getByRole('combobox')).toHaveTextContent('Ciência de Dados');
    expect(screen.getByText('R$ 6.000')).toBeInTheDocument();
  });

  it('?profession= com chave desconhecida cai no default, sem quebrar', () => {
    renderPage('/dashboard/futuro?profession=chave-que-nao-existe');

    expect(screen.getByRole('combobox')).toHaveTextContent('Advocacia');
  });

  it('não promete mais cenários para 2040/2050 (promessa removida do placeholder anterior)', () => {
    renderPage('/dashboard/futuro');

    expect(screen.queryByText(/2040/)).not.toBeInTheDocument();
    expect(screen.queryByText(/2050/)).not.toBeInTheDocument();
  });

  it('mostra as 3 seções da Fase 1: mercado, hoje x 2030, e indicadores extras', () => {
    renderPage('/dashboard/futuro?profession=dev_software');

    expect(screen.getByText('Mercado hoje')).toBeInTheDocument();
    expect(screen.getByText('Hoje x 2030')).toBeInTheDocument();
    expect(screen.getByText('Automação, habilidades e caminhos')).toBeInTheDocument();
    expect(screen.getByText('Trilha de Formação')).toBeInTheDocument();
  });
});
