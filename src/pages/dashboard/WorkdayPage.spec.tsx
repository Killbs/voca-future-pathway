import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WorkdayPage from './WorkdayPage';
import WorkdayCard from '@/components/workday/WorkdayCard';
import { clearWorkday, loadWorkday, saveExperience } from '@/features/workday/storage';

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1', enneagramResult: null }, logout: vi.fn() }) }));

const click = (name: string | RegExp, within_: HTMLElement = document.body) => fireEvent.click(within(within_).getByRole('button', { name }));
const app = (name: string) => click(new RegExp(`^${name}`), screen.getByRole('navigation', { name: 'Aplicativos' }));

describe('Mesa de trabalho', () => {
  beforeEach(() => {
    clearWorkday('u1');
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  });

  it('libera os arquivos só depois do e-mail e retoma de onde parou', () => {
    const { unmount } = render(<WorkdayPage />, { wrapper: MemoryRouter });
    click('Começar o dia');
    app('Arquivos');
    expect(screen.getByText(/Nenhum documento ainda/)).toBeInTheDocument();
    app('E-mail');
    click(/recomendação hoje/);
    click('Descrição da vaga');
    expect(screen.getByText('Requisitos obrigatórios')).toBeInTheDocument();
    unmount();

    expect(loadWorkday('u1')?.log).toHaveLength(2);
    render(<WorkdayPage />, { wrapper: MemoryRouter });
    expect(screen.getByRole('button', { name: 'Continuar o dia' })).toBeInTheDocument();
  });

  it('conversa por texto livre e recebe resposta', async () => {
    render(<WorkdayPage />, { wrapper: MemoryRouter });
    click('Começar o dia');
    fireEvent.change(screen.getByLabelText('Mensagem para Helena Prado'), { target: { value: 'Por onde eu começo?' } });
    click('Enviar');
    expect(screen.getByText('Por onde eu começo?')).toBeInTheDocument();
    expect(await screen.findByText(/Comece pela descrição da vaga/, {}, { timeout: 2000 })).toBeInTheDocument();
  });

  it('fala de risco mostra ajuda e não é salva', () => {
    render(<WorkdayPage />, { wrapper: MemoryRouter });
    click('Começar o dia');
    fireEvent.change(screen.getByLabelText('Mensagem para Helena Prado'), { target: { value: 'eu quero morrer' } });
    click('Enviar');
    expect(screen.getByRole('alert')).toHaveTextContent('188');
    expect(JSON.stringify(window.localStorage)).not.toContain('morrer');
  });

  it('explica por que ainda não dá para enviar a indicação', () => {
    render(<WorkdayPage />, { wrapper: MemoryRouter });
    click('Começar o dia');
    app('Indicação');
    click('Enviar para a Marina');
    expect(screen.getByText(/Leia a descrição da vaga e os quatro currículos/)).toBeInTheDocument();
  });

  it('não mistura o progresso de contas diferentes no mesmo navegador', () => {
    saveExperience('u1', { completedAt: '2026-12-21', feelings: { comparar: 'gostei' }, wouldDo: 'sim' });
    render(<><WorkdayCard userId="u1" /><WorkdayCard userId="u2" /></>, { wrapper: MemoryRouter });
    expect(screen.getByText('Você viveu um dia em RH')).toBeInTheDocument();
    expect(screen.getByText('Novo: trabalhe um dia em RH')).toBeInTheDocument();
  });
});
