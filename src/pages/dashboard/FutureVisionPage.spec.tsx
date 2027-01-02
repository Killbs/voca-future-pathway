
import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FutureVisionPage from './FutureVisionPage';

// DashboardLayout puxa DashboardSidebar -> useAuth() — mesmo mock raso usado
// em ReportsPage.spec.tsx/SimulationSessionPage.spec.tsx, este teste não
// exercita navegação nenhuma.
vi.mock('@/components/layout/DashboardLayout', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const mockUseAuth = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderPage(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <FutureVisionPage />
    </MemoryRouter>,
  );
}

// Persona id 5 ("O Especialista Analítico"), careers: ["Ciência de Dados",
// "Pesquisa", "Desenvolvimento de Software", "Análise de Sistemas"] — só as
// 2 primeiras têm entrada em professionFutureVisionData, o que serve pra
// testar tanto o recorte por perfil quanto o fallback de carreira sem dado
// (mesma persona já usada em MarketTab.spec.tsx, mesmo racional).
const PERSONA_ID_5_USER = { name: 'Ana', enneagramResult: { id: 5 } };

describe('FutureVisionPage', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it('sem resultado de teste vocacional: mostra CTA para fazer o teste, sem quebrar', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: null } });

    renderPage('/dashboard/futuro');

    expect(screen.getByText('Nenhum resultado encontrado')).toBeInTheDocument();
  });

  it('sem ?profession= na URL, usa a 1ª carreira recomendada da persona como padrão, não o catálogo geral', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro');

    expect(screen.getByRole('combobox')).toHaveTextContent('Ciência de Dados');
  });

  it('o seletor só lista as carreiras da persona (4), não as 6 do catálogo geral', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro');
    fireEvent.click(screen.getByRole('combobox'));

    ['Ciência de Dados', 'Pesquisa', 'Desenvolvimento de Software', 'Análise de Sistemas'].forEach((career) => {
      expect(screen.getByRole('option', { name: career })).toBeInTheDocument();
    });
    // Careers de outras personas, cobertas no catálogo geral mas fora do perfil deste usuário.
    expect(screen.queryByRole('option', { name: 'Advocacia' })).not.toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Recursos Humanos' })).not.toBeInTheDocument();
  });

  it('?profession=<key> pré-seleciona a carreira quando ela está na lista da persona', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro?profession=dev_software');

    expect(screen.getByRole('combobox')).toHaveTextContent('Desenvolvimento de Software');
  });

  it('?profession=<key> fora da lista da persona mostra a carreira pedida, nunca outra no lugar', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    // "advocacia" existe no catálogo geral, mas não é carreira da persona id 5.
    renderPage('/dashboard/futuro?profession=advocacia');

    expect(screen.getByRole('combobox')).toHaveTextContent('Advocacia');
  });

  it('sem persona, mas com carreira no link, mostra a carreira em vez de pedir o teste', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: null } });
    renderPage('/dashboard/futuro?profession=psicologia');
    expect(screen.getByRole('combobox')).toHaveTextContent('Psicologia');
  });

  it('?profession= com chave desconhecida cai no default, sem quebrar', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro?profession=chave-que-nao-existe');

    expect(screen.getByRole('combobox')).toHaveTextContent('Ciência de Dados');
  });

  it('carreira da persona sem cobertura no catálogo mostra fallback, não uma tela quebrada', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro');
    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Pesquisa' }));

    expect(screen.getAllByText(/ainda não temos/i).length).toBeGreaterThan(0);
  });

  it('não promete mais cenários para 2040/2050 (promessa removida do placeholder anterior)', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro');

    expect(screen.queryByText(/2040/)).not.toBeInTheDocument();
    expect(screen.queryByText(/2050/)).not.toBeInTheDocument();
  });

  it('mostra as 3 seções da Fase 1: mercado, hoje x 2030, e indicadores extras', () => {
    mockUseAuth.mockReturnValue({ user: PERSONA_ID_5_USER });

    renderPage('/dashboard/futuro?profession=dev_software');

    expect(screen.getByText('Mercado hoje')).toBeInTheDocument();
    expect(screen.getByText('Hoje x 2030')).toBeInTheDocument();
    expect(screen.getByText('Automação, habilidades e caminhos')).toBeInTheDocument();
    expect(screen.getByText('Trilha de Formação')).toBeInTheDocument();
  });
});
