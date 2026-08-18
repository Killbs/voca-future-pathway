
import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ReportsPage from './ReportsPage';

// DashboardLayout puxa DashboardSidebar -> useAuth() (precisa de
// AuthProvider real + Supabase mockado só pra renderizar um shell de
// navegação que este teste não exercita) — mesmo mock raso usado em
// SimulationSessionPage.spec.tsx.
vi.mock('@/components/layout/DashboardLayout', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

const mockUseAuth = vi.fn();
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <ReportsPage />
    </MemoryRouter>,
  );
}

// Radix Tabs troca de aba no `onMouseDown` do gatilho (ativação automática
// por foco/clique do mouse), não no evento `click` em si — `fireEvent.click`
// sozinho não muda a aba ativa em jsdom. Precisa do `mouseDown` disparado
// primeiro, como um clique real de mouse faria.
function clickTab(name: string) {
  const tab = screen.getByRole('tab', { name });
  fireEvent.mouseDown(tab);
  fireEvent.click(tab);
}

describe('ReportsPage', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
  });

  it('sem resultado de teste vocacional: mostra CTA para fazer o teste, sem quebrar', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: null } });

    renderPage();

    expect(screen.getByText('Nenhum resultado encontrado')).toBeInTheDocument();
  });

  it('com persona definida: mostra o resumo executivo (Camada 1) sempre visível, fora das abas', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: { id: 5 } } });

    renderPage();

    expect(screen.getByText('O Especialista Analítico')).toBeInTheDocument();
    expect(screen.getByText('Suas forças em destaque')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /simular um dia nessa carreira/i })).toHaveAttribute(
      'href',
      '/dashboard/simulador',
    );
  });

  it('aba "Perfil completo" é a padrão e mostra motivação, soft skills e oportunidades de evolução', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: { id: 5 } } });

    renderPage();

    expect(screen.getByText('O que te motiva')).toBeInTheDocument();
    expect(screen.getByText('Radar de Soft Skills')).toBeInTheDocument();
    expect(screen.getByText('Oportunidades de evolução')).toBeInTheDocument();
  });

  it('navegação por abas funciona: clicar em "Carreiras" mostra os cards de carreira recomendados', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: { id: 5 } } });

    renderPage();

    expect(screen.queryByText('Suas Carreiras em Destaque')).not.toBeInTheDocument();

    clickTab('Carreiras');

    expect(screen.getByText('Suas Carreiras em Destaque')).toBeInTheDocument();
  });

  it('navegação por abas funciona: clicar em "Mercado" mostra o seletor de carreira e dado de mercado', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: { id: 5 } } });

    renderPage();

    clickTab('Mercado');

    expect(screen.getByText('Dados de mercado para:')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('navegação por abas funciona: clicar em "Formação" mostra o seletor de carreira e o caminho de formação', () => {
    mockUseAuth.mockReturnValue({ user: { name: 'Ana', enneagramResult: { id: 5 } } });

    renderPage();

    clickTab('Formação');

    expect(screen.getByText('Caminho de formação para:')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });
});
