import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enneagramTestSequence } from '@/data/enneagramTestSequence';
import { MOMENTS, stepsFor, TestStep } from '@/data/testVersions';
import { clearPendingTestResult, readPendingName, readPendingTestResult } from '@/lib/pendingTestResult';
import TestePage from '@/pages/TestePage';
import EnneagramTest from './EnneagramTest';

const mockSaveTestResult = vi.fn();
const mockUseAuth = vi.fn();
const mockUpdateUser = vi.fn().mockResolvedValue(undefined);
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => mockUseAuth() }));

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const tick = () => act(() => { vi.advanceTimersByTime(300); });
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

/** Início, nome, idade e momento (o sugerido pela idade, se não for dito outro). */
function start({ name = 'Ana Souza', age = '16', moment = 'escola' as keyof typeof MOMENTS } = {}) {
  click(/Bora começar/);
  if (screen.queryByLabelText('Seu nome ou apelido')) { type('Seu nome ou apelido', name); click(/Continuar/); }
  type('Sua idade', age);
  click(/Continuar/);
  click(new RegExp(MOMENTS[moment].label));
}
/** Responde tudo; `pick` devolve a posição da opção em cada tela. */
function answerAll(pick: (step: TestStep, forcedIndex: number) => number) {
  let forced = 0;
  stepsFor('escola').forEach((step) => {
    const buttons = screen.getAllByRole('listitem').map((li) => li.querySelector('button')!);
    fireEvent.click(buttons[pick(step, step.kind === 'forced-choice' ? forced++ : -1)]);
    tick();
  });
}
const first = () => answerAll(() => 0);

describe('teste vocacional', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    clearPendingTestResult();
    window.scrollTo = vi.fn();
    mockSaveTestResult.mockReset().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue({ isAuthenticated: false, isLoading: false, user: null, saveTestResult: mockSaveTestResult, updateUser: mockUpdateUser });
  });
  afterEach(() => vi.useRealTimers());
  const open = () => render(<EnneagramTest />, { wrapper: MemoryRouter });

  it('pergunta nome e idade e usa cenas do momento sugerido', () => {
    open();
    click(/Bora começar/);
    type('Seu nome ou apelido', 'Ana Souza');
    click(/Continuar/);
    expect(screen.getByRole('heading', { name: 'Oi, Ana! Quantos anos você tem?' })).toBeInTheDocument();
    type('Sua idade', '16');
    click(/Continuar/);
    expect(screen.getByRole('button', { name: /Parece ser o seu/ })).toHaveTextContent(MOMENTS.escola.label);
    click(new RegExp(MOMENTS.mudanca.label));
    expect(screen.getByRole('heading', { name: stepsFor('mudanca')[0].text })).toBeInTheDocument();
  });

  it('não aceita idade vazia nem abaixo do mínimo', () => {
    open();
    click(/Bora começar/);
    type('Seu nome ou apelido', 'Leo');
    click(/Continuar/);
    click(/Continuar/);
    expect(screen.getByRole('alert')).toHaveTextContent('Digite sua idade');
    type('Sua idade', '10');
    click(/Continuar/);
    expect(screen.getByRole('alert')).toHaveTextContent('12 anos ou mais');
  });

  it('visitante: vê o resultado pelo nome, e só o resultado e o nome ficam na aba', () => {
    open();
    start();
    first();
    expect(screen.getByText('Ana, sua persona é')).toBeInTheDocument();
    expect(screen.getByText('O Perfeccionista Ético')).toBeInTheDocument();
    expect(screen.getByText('Com traços de O Ajudador (1w2)')).toBeInTheDocument();
    expect(screen.getByText(MOMENTS.escola.result)).toBeInTheDocument();
    expect(screen.getByText(/Não existe evidência científica robusta de que o Eneagrama/i)).toBeInTheDocument();
    expect(mockSaveTestResult).not.toHaveBeenCalled();
    expect(readPendingTestResult()?.resultTypeId).toBe(1);
    expect(readPendingName()).toBe('Ana Souza');
    expect(JSON.stringify(readPendingTestResult())).not.toMatch(/Ana|escola|"age"/);
    expect(screen.getByRole('link', { name: /Salvar meu resultado/i })).toHaveAttribute('href', '/cadastro');
  });

  it('conta: não pergunta o nome e salva no formato esperado pelo backend', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isLoading: false, user: { name: 'Bruno Lima', enneagramResult: null }, saveTestResult: mockSaveTestResult, updateUser: mockUpdateUser });
    open();
    start({ age: '20' });
    first();
    expect(screen.getByText('Bruno, sua persona é')).toBeInTheDocument();
    expect(mockSaveTestResult).toHaveBeenCalledTimes(1);
    expect(mockSaveTestResult.mock.calls[0][0]).toEqual({
      algorithmVersion: 'v2', resultTypeId: 1, answers: [1, 4, 7, 1, 2, 3, 1, 2, 3, 1, 2, 3],
      resultPayload: { wing: { kind: 'single', dominantTypeId: 1, wingTypeId: 2 }, secondaryTendency: null, isTie: false, tiedTypeIds: null, inconsistentTypeIds: [] },
    });
    expect(readPendingTestResult()).toBeNull();
  });

  it('empate no topo mostra resultado duplo (mesmo cenário de enneagramCalculator.spec.ts)', () => {
    open();
    start();
    const plan = [3, 6, 7, 4, 5, 9, 1, 6, 3, 6, 2, 3];
    answerAll((step, n) => (step.kind === 'forced-choice' ? step.options.findIndex((o) => o.value === plan[n]) : 1));
    expect(screen.getByText(/Combinação entre O Realizador e O Leal/i)).toBeInTheDocument();
    expect(screen.queryByText(/^Com traços de/)).not.toBeInTheDocument();
  });

  it('dá para voltar, a resposta continua marcada, e toque duplo não pula pergunta', () => {
    open();
    start();
    const [a, b] = stepsFor('escola');
    if (a.kind !== 'forced-choice') throw new Error('a primeira é de escolha');
    const option = screen.getByRole('button', { name: a.options[1].label });
    fireEvent.click(option);
    fireEvent.click(option);
    tick();
    expect(screen.getByRole('heading', { name: `“${b.text}”` })).toBeInTheDocument();
    click('Voltar');
    expect(screen.getByRole('button', { name: a.options[1].label })).toHaveAttribute('aria-pressed', 'true');
  });

  it('refazer volta à escolha do momento', () => {
    open();
    start();
    first();
    click('Refazer o teste');
    expect(screen.getByRole('heading', { name: 'Qual destes é o seu momento?' })).toBeInTheDocument();
  });

  it('quem já entrou é levado ao teste dentro do painel', () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, isLoading: false, user: { name: 'Bruno' }, saveTestResult: mockSaveTestResult, updateUser: mockUpdateUser });
    render(<MemoryRouter initialEntries={['/teste']}><Routes><Route path="/teste" element={<TestePage />} /><Route path="/dashboard/teste" element={<p>Teste no painel</p>} /></Routes></MemoryRouter>);
    expect(screen.getByText('Teste no painel')).toBeInTheDocument();
  });

  it('cobre a sequência inteira', () => expect(stepsFor('escola')).toHaveLength(enneagramTestSequence.length));
});
