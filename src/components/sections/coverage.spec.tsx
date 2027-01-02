import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { coverage } from '@/data/coverage';
import { isAvailable, professionsData } from './simulator/ProfessionCards';
import { WORKDAYS } from '@/features/workdays';
import DetailedBenefits from './benefits/DetailedBenefits';
import MentorshipPage from '@/pages/dashboard/MentorshipPage';

vi.mock('@/components/layout/DashboardLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

const source = import.meta.glob(['/src/pages/dashboard/*.tsx', '/src/components/sections/**/*.tsx', '!/src/**/*.spec.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('promessas x plataforma', () => {
  it('número de simulações confere com as que abrem', () => {
    expect(professionsData.filter(isAvailable)).toHaveLength(coverage.simulations);
    expect(professionsData.filter((p) => p.workdayRoute).map((p) => p.workdayRoute).sort()).toEqual(WORKDAYS.map((w) => w.route).sort());
    expect(WORKDAYS).toHaveLength(coverage.updated);
    expect(coverage.market).toBeGreaterThan(0);
    expect(coverage.education).toBeGreaterThan(0);
  });

  it('Benefícios separa o que existe do que vem depois e usa a cobertura real', () => {
    render(<DetailedBenefits />, { wrapper: MemoryRouter });
    expect(screen.getByText('O que você já pode usar')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Em breve' })).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`entre ${coverage.simulations} simulações`))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`para ${coverage.market} profissões, e cursos e graduações para ${coverage.education}`))).toBeInTheDocument();
  });

  it('Mentorias aparece como "Em breve", sem pessoas de exemplo', () => {
    render(<MentorshipPage />, { wrapper: MemoryRouter });
    expect(screen.getByText('Em breve')).toBeInTheDocument();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
  });

  it.each([
    ['avisos inventados', /novas vagas na sua área|mentor disponível|abriu agenda/i],
    ['progresso inventado', /value=\{25\}/],
    ['promessas que a plataforma não cumpre', /mais atraente para o mercado|perfil dinâmico|acompanhe seu progresso|guia definitivo/i],
  ])('não traz %s', (_nome, pattern) => {
    expect(Object.entries(source).filter(([, t]) => pattern.test(t)).map(([f]) => f)).toEqual([]);
  });
});
