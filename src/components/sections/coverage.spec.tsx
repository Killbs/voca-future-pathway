import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { coverage } from '@/data/coverage';
import { TEXT_ONLY, TEXT_SIMULATIONS, textRoute } from '@/data/textSimulations';
import { WORKDAYS } from '@/features/workdays';
import { DEMO_STORIES } from '@/demo/demoScenes';
import PlannedPage from '@/pages/dashboard/PlannedPage';
import SimulatorPage from '@/pages/dashboard/SimulatorPage';
import DetailedBenefits from './benefits/DetailedBenefits';

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1', name: 'Ana', interests: [] } }) }));
vi.mock('@/hooks/useRiasecResult', () => ({ useRiasecResult: () => ({ data: null, isLoading: false }) }));
vi.mock('@/components/layout/DashboardLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

const source = import.meta.glob(['/src/pages/dashboard/*.tsx', '/src/components/sections/**/*.tsx', '/src/components/settings/*.tsx', '!/src/**/*.spec.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('promessas x plataforma', () => {
  it('número de simulações confere com as que abrem', () => {
    TEXT_SIMULATIONS.forEach((item) => expect(DEMO_STORIES, item.key).toHaveProperty(item.key));
    render(<SimulatorPage />, { wrapper: MemoryRouter });
    const routes = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(routes.sort()).toEqual([...WORKDAYS.map((day) => day.route), ...TEXT_ONLY.map((item) => textRoute(item.key))].sort());
    expect(routes).toHaveLength(coverage.simulations);
    expect([coverage.market, coverage.education]).toEqual([20, 24]);
  });

  it('Benefícios separa o que existe do que vem depois e usa a cobertura real', () => {
    render(<DetailedBenefits />, { wrapper: MemoryRouter });
    expect(screen.getByText('O que você já pode usar')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Planejado' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`entre ${coverage.simulations} simulações`))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`para ${coverage.education} carreiras, e salário de contratação, com fonte, para ${coverage.market}`))).toBeInTheDocument();
  });

  it.each(['vagas', 'mentorias'] as const)('%s aparece como "Em breve", sem exemplo inventado e com um caminho que funciona', (area) => {
    const { container } = render(<PlannedPage area={area} />, { wrapper: MemoryRouter });
    expect(screen.getByText('Em breve')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/R\$|exemplo|candidatar|agendar/i);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('a área logada não oferece o que não existe nem mostra nota de desenvolvimento', () => {
    const app = Object.entries(source).filter(([file]) => file.includes('/pages/dashboard/') || file.includes('/settings/'));
    expect(app.length).toBeGreaterThan(10);
    expect(app.filter(([, text]) => /\(Mock\)|em desenvolvimento|ComingSoon|>[^<]*(?:mentoria|vagas exclusivas)[^<]*</i.test(text)).map(([file]) => file)).toEqual([]);
  });

  it.each([
    ['avisos inventados', /novas vagas na sua área|mentor disponível|abriu agenda/i],
    ['progresso inventado', /value=\{25\}/],
    ['promessas que a plataforma não cumpre', /mais atraente para o mercado|perfil dinâmico|acompanhe seu progresso|guia definitivo/i],
  ])('não traz %s', (_nome, pattern) => {
    expect(Object.entries(source).filter(([, t]) => pattern.test(t)).map(([f]) => f)).toEqual([]);
  });
});
