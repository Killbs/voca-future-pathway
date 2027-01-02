import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WorkdayPage from './WorkdayPage';
import WorkdayCard from '@/components/workday/WorkdayCard';
import { clearWorkday, loadWorkday, saveExperience, saveWorkday } from '@/features/workday/storage';
import { initialState, WorkdayEvent } from '@/features/workday/engine';
import { DOC_IDS } from '@/features/workday/hrStory';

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

  it('corrige o anúncio da IA, recebe comentário e registra se gostou', () => {
    const text = 'Marina, indico a Bianca: tem matrícula ativa e consegue cumprir o novo horário.';
    const base = initialState();
    const log: WorkdayEvent[] = [
      { type: 'read-email', id: 'pedido' }, ...DOC_IDS.map((id): WorkdayEvent => ({ type: 'read-doc', id })),
      { type: 'say', to: 'davi', text: 'Não, isso não é critério.' }, { type: 'deliver', order: base.order, text }, { type: 'read-doc', id: 'ficha' },
    ];
    saveWorkday('u1', { ...base, log, draft: text, pulses: { comparar: 'neutro', mudanca: 'neutro', escrever: 'neutro' } });
    render(<WorkdayPage />, { wrapper: MemoryRouter });
    click('Continuar o dia');
    app('Revisão');
    click(/^Corrigir: O horário/);
    fireEvent.change(screen.getByLabelText('Nova versão da frase'), { target: { value: 'O horário é de segunda a sexta, das 9h às 18h.' } });
    click('Salvar frase');
    click('Enviar para a Helena');
    expect(screen.getByText(/Tudo isto está na ficha/)).toBeInTheDocument();
    expect(screen.queryByText(/Compare os dias/)).not.toBeInTheDocument();
    click(/^Corrigir: Oferecemos/);
    fireEvent.change(screen.getByLabelText('Nova versão da frase'), { target: { value: 'Oferecemos vale-transporte e vale-refeição.' } });
    click('Salvar frase');
    click(/^Corrigir: Buscamos/);
    click('Retirar do anúncio');
    click('Enviar de novo para a Helena');
    expect(screen.getByText('Anúncio aprovado pela Helena e publicado.')).toBeInTheDocument();
  });

  it('quem concluiu no formato anterior continua vendo o resumo; dia pela metade recomeça', () => {
    window.localStorage.setItem('seufuturo-workday:hr:u1', JSON.stringify({ version: 2, phase: 'done', log: [] }));
    expect(loadWorkday('u1')?.phase).toBe('done');
    window.localStorage.setItem('seufuturo-workday:hr:u1', JSON.stringify({ version: 2, phase: 'work', log: [] }));
    expect(loadWorkday('u1')).toBeNull();
  });
});
