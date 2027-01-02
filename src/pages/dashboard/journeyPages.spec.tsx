import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AccessibilityEffects from '@/components/settings/AccessibilityEffects';
import PrivacySecuritySection from '@/components/settings/PrivacySecuritySection';
import SchoolSection from '@/components/settings/SchoolSection';
import { enneagramTypes } from '@/data/enneagramTypes';
import { VALUE_PAIRS } from '@/features/portrait/values';
import { classesOf, createClass } from '@/features/school/school';
import CareerPage from './CareerPage';
import CareersPage from './CareersPage';
import DashboardPage from './DashboardPage';
import MomentPage from './MomentPage';
import ReportsPage from './ReportsPage';
import ValuesPage from './ValuesPage';

vi.hoisted(() => { vi.stubEnv('VITE_DEMO_MODE', 'true'); });
const auth = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth.value }));
vi.mock('@/hooks/useRiasecResult', () => ({ useRiasecResult: () => ({ data: null, isLoading: false }) }));
vi.mock('@/components/layout/DashboardLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));

const updateUser = vi.fn();
const as = (extra = {}) => { auth.value = { user: { id: 'u1', name: 'Ana', interests: ['Saúde'], enneagramResult: null, enneagramV2: null, ...extra }, updateUser, exportData: vi.fn().mockResolvedValue({ ok: true }), resetJourney: vi.fn().mockResolvedValue(undefined) }; };
const show = (node: React.ReactNode) => render(<MemoryRouter>{node}</MemoryRouter>);
const career = (key: string) => render(<MemoryRouter initialEntries={[`/c/${key}`]}><Routes><Route path="/c/:key" element={<CareerPage />} /></Routes></MemoryRouter>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); updateUser.mockReset().mockResolvedValue(undefined); window.scrollTo = vi.fn(); as(); });

describe('carreiras', () => {
  it('mostra salário com fonte, período e limite, e separa a nossa análise', () => {
    career('enfermagem');
    expect(screen.getByRole('link', { name: /Caged/ })).toHaveAttribute('href', expect.stringMatching(/^https:/));
    expect(screen.getByText(/Não inclui autônomos/)).toBeInTheDocument();
    expect(screen.getByText(/análise nossa/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'e-MEC' })).toBeInTheDocument();
  });
  it('sem dado de salário, não inventa um valor', () => {
    career('musica');
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });
  it('começa o plano e marca um passo', async () => {
    const view = career('historia');
    press('Começar o plano');
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ plans: { historia: [] } }));
    view.unmount();
    as({ plans: { historia: [] } });
    career('historia');
    press(/Conversar com quem trabalha na área: marcar/);
    await waitFor(() => expect(updateUser).toHaveBeenLastCalledWith({ plans: { historia: ['conversar'] } }));
  });
  it('busca por carreira ou curso, sem exigir acento', () => {
    show(<CareersPage />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'historia' } });
    expect(screen.getByRole('link', { name: /^História/ })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzzz' } });
    expect(screen.getByText(/Não temos essa carreira ainda/)).toBeInTheDocument();
  });
});

describe('valores', () => {
  it('pessoas diferentes recebem resultados diferentes, e só salva completo', async () => {
    show(<ValuesPage />);
    expect(screen.getByRole('button', { name: 'Ver meu resumo' })).toBeDisabled();
    VALUE_PAIRS.forEach((pair) => press(pair.b.label));
    press('Ver meu resumo');
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ values: Object.fromEntries(VALUE_PAIRS.map((pair) => [pair.id, 'b'])) }));
    expect(await screen.findByText(VALUE_PAIRS[0].b.label)).toBeInTheDocument();
    expect(screen.queryByText(VALUE_PAIRS[0].a.label)).not.toBeInTheDocument();
  });
});

describe('momento de vida', () => {
  it.each([
    ['Ensino Médio', 'Uma conversa com a família', 'Quanto custa a mudança'],
    ['Universidade', 'O que dá para aproveitar', 'Uma conversa com a família'],
    ['Transição de Carreira', 'Quanto custa a mudança', 'O que dá para aproveitar'],
  ])('%s vê as próprias ferramentas', (status, yes, no) => {
    as({ status });
    show(<MomentPage />);
    expect(screen.getByRole('heading', { name: yes })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: no })).not.toBeInTheDocument();
  });
  it('a conta da mudança não é salva', () => {
    as({ status: 'Transição de Carreira' });
    show(<MomentPage />);
    fireEvent.change(screen.getByLabelText('Quanto você gasta por mês'), { target: { value: '3000' } });
    fireEvent.change(screen.getByLabelText('Quantos meses deve durar a mudança'), { target: { value: '10' } });
    expect(screen.getByText('R$ 30.000', { exact: false })).toBeInTheDocument();
    expect(updateUser).not.toHaveBeenCalled();
  });
  it('o painel pergunta o momento uma vez e aproveita a resposta do teste', async () => {
    sessionStorage.setItem('seufuturo:pending-moment', 'escola');
    show(<DashboardPage />);
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ status: 'Ensino Médio' }));
  });
});

describe('relatório', () => {
  it('vazio, mostra por onde começar', () => {
    as({ interests: [] });
    show(<ReportsPage />);
    expect(screen.getByRole('link', { name: 'Fazer o teste' })).toBeInTheDocument();
  });
  it('reúne o retrato, avisa que as notas são da persona e imprime', () => {
    window.print = vi.fn();
    as({ status: 'Universidade', enneagramResult: enneagramTypes[1], values: { ritmo: 'b' }, plans: { historia: ['conversar'] } });
    show(<ReportsPage />);
    ['Quem eu sou hoje', 'Carreiras para explorar', 'Meus planos'].forEach((name) => expect(screen.getByRole('heading', { name })).toBeInTheDocument());
    expect(screen.getByText('Conversar com quem trabalha na área (feito)')).toBeInTheDocument();
    expect(screen.getByText(/não são uma medição sua/)).toBeInTheDocument();
    press(/Imprimir/);
    expect(window.print).toHaveBeenCalled();
  });
});

describe('configurações', () => {
  it('fonte e animações mudam a página de verdade e voltam ao normal', () => {
    as({ accessibilityPreferences: { fontSize: 'large', animations: false } });
    const view = render(<AccessibilityEffects />);
    expect(document.documentElement.style.fontSize).toBe('118.75%');
    expect(document.documentElement).toHaveClass('sem-animacao');
    view.unmount();
    expect(document.documentElement.style.fontSize).toBe('');
    expect(document.documentElement).not.toHaveClass('sem-animacao');
  });
  it('baixa a cópia neste aparelho, e começar do zero pede confirmação', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x'); URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    show(<PrivacySecuritySection />);
    press('Baixar meus dados');
    await waitFor(() => expect(click).toHaveBeenCalled());
    click.mockRestore();
    press('Quero começar do zero');
    expect(auth.value.resetJourney).not.toHaveBeenCalled();
    await act(async () => press('Sim, apagar'));
    expect(auth.value.resetJourney).toHaveBeenCalled();
  });
  it('aluno só entra na turma depois de autorizar', () => {
    const room = createClass('escola', '3º B');
    show(<SchoolSection />);
    fireEvent.change(screen.getByLabelText('Código da turma'), { target: { value: room.code } });
    expect(screen.getByRole('button', { name: 'Entrar na turma' })).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    press('Entrar na turma');
    expect(classesOf('escola')[0].students[0].name).toBe('Ana');
    press('Sair da turma');
    expect(classesOf('escola')[0].students).toEqual([]);
  });
});
