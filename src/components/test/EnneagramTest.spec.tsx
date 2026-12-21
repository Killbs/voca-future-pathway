import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readPendingTestResult, clearPendingTestResult } from '@/lib/pendingTestResult';
import EnneagramTest from './EnneagramTest';
import { enneagramTestSequence } from '@/data/enneagramTestSequence';

const mockSaveTestResult = vi.fn();
const mockUseAuth = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

function renderTest() {
  return render(<EnneagramTest />, { wrapper: MemoryRouter });
}

/**
 * Responde todo o questionário (12 perguntas de escolha forçada + 9 itens
 * reversos, na sequência de `enneagramTestSequence.ts`) sempre com a
 * PRIMEIRA opção de cada item: nas perguntas de escolha forçada, a primeira
 * opção de cada uma segue o padrão 1,4,7,1,2,3,1,2,3,1,2,3 (ver
 * enneagramQuestions.ts) — tipo 1 aparece 4x (Q1,Q4,Q7,Q10), único no topo,
 * sem empate. Nos itens reversos, a primeira opção é "Discordo totalmente"
 * (valor 1) — nunca sinaliza inconsistência. Resultado determinístico:
 * tipo 1 dominante, asa 2 (ver enneagramCalculator.spec.ts, mesma lógica).
 */
async function answerSequenceWithFirstOption() {
  fireEvent.click(screen.getByRole('button', { name: /Começar o Teste Agora/i }));

  for (let i = 0; i < enneagramTestSequence.length; i += 1) {
    const radios = await screen.findAllByRole('radio');
    fireEvent.click(radios[0]);

    const isLast = i === enneagramTestSequence.length - 1;
    const buttonName = isLast ? /Ver Resultado/i : /Próxima Pergunta/i;
    fireEvent.click(screen.getByRole('button', { name: buttonName }));
  }
}

/**
 * Responde a sequência completa segundo um plano explícito: `forcedChoicePlan`
 * dá o typeId desejado para cada uma das 12 perguntas de escolha forçada
 * (na ordem em que aparecem), `reverseValue` é o valor Likert (1-5) usado em
 * todos os 9 itens reversos. Permite reproduzir cenários exatos do cálculo
 * (ex. o empate real de `enneagramCalculator.spec.ts`, Cenário 3) via UI.
 */
async function answerSequenceWithPlan(forcedChoicePlan: number[], reverseValue: number) {
  fireEvent.click(screen.getByRole('button', { name: /Começar o Teste Agora/i }));

  let forcedChoiceCount = 0;
  for (let i = 0; i < enneagramTestSequence.length; i += 1) {
    const item = enneagramTestSequence[i];
    const radios = await screen.findAllByRole('radio');

    if (item.kind === 'forced-choice') {
      const desiredTypeId = forcedChoicePlan[forcedChoiceCount];
      forcedChoiceCount += 1;
      const optionIndex = item.question.options.findIndex((option) => option.typeId === desiredTypeId);
      fireEvent.click(radios[optionIndex]);
    } else {
      fireEvent.click(radios[reverseValue - 1]);
    }

    const isLast = i === enneagramTestSequence.length - 1;
    const buttonName = isLast ? /Ver Resultado/i : /Próxima Pergunta/i;
    fireEvent.click(screen.getByRole('button', { name: buttonName }));
  }
}

describe('EnneagramTest', () => {
  beforeEach(() => {
    clearPendingTestResult();
    window.scrollTo = vi.fn();
    mockSaveTestResult.mockReset();
    mockSaveTestResult.mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue({ isAuthenticated: false, saveTestResult: mockSaveTestResult });
  });

  it('mostra a tela inicial antes de começar', () => {
    renderTest();

    expect(screen.getByText(/Descubra Seu Futuro/i)).toBeInTheDocument();
    expect(screen.getByText(/12 perguntas de escolha e 9 afirmações rápidas/i)).toBeInTheDocument();
  });

  it('percorre as 12 perguntas + 9 itens reversos e mostra o resultado v2 (usuário anônimo, sem persistir)', async () => {
    renderTest();

    await answerSequenceWithFirstOption();

    // Tipo 1 — "O Perfeccionista Ético" (ver enneagramTypes.ts) dominante,
    // com asa 2 (rawScores: tipo1=4, tipo2=3, tipo9=0 — ver docstring acima).
    await waitFor(() => expect(screen.getByText('O Perfeccionista Ético')).toBeInTheDocument());
    expect(screen.getByText('Asa: 1w2')).toBeInTheDocument();
    // Nota de transparência (seção 8 do doc) deve acompanhar qualquer tela de resultado.
    expect(screen.getByText(/Não existe evidência científica robusta de que o Eneagrama/i)).toBeInTheDocument();
    expect(mockSaveTestResult).not.toHaveBeenCalled();
    // Continuidade: guarda o resultado e oferece salvar na conta.
    expect(readPendingTestResult()?.resultTypeId).toBe(1);
    expect(screen.getByRole('link', { name: /Salvar meu resultado/i })).toHaveAttribute('href', '/cadastro');
  });

  it('usuário autenticado: persiste o resultado v2 via saveTestResult com o shape esperado pelo backend', async () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true, saveTestResult: mockSaveTestResult });
    renderTest();

    await answerSequenceWithFirstOption();

    await waitFor(() => expect(mockSaveTestResult).toHaveBeenCalledTimes(1));
    const payload = mockSaveTestResult.mock.calls[0][0];
    expect(readPendingTestResult()).toBeNull();
    expect(screen.getByRole('link', { name: /Simular uma carreira/i })).toHaveAttribute('href', '/dashboard/simulador');
    expect(payload.algorithmVersion).toBe('v2');
    expect(payload.resultTypeId).toBe(1);
    expect(payload.answers).toEqual([1, 4, 7, 1, 2, 3, 1, 2, 3, 1, 2, 3]);
    expect(payload.resultPayload).toEqual({
      wing: { kind: 'single', dominantTypeId: 1, wingTypeId: 2 },
      secondaryTendency: null,
      isTie: false,
      tiedTypeIds: null,
      inconsistentTypeIds: [],
    });
  });

  it('empate real no topo (tipos 3 e 6): mostra resultado duplo em vez de forçar um vencedor (mesmo cenário de enneagramCalculator.spec.ts)', async () => {
    renderTest();

    // Mesmo forcedChoicePlan do "Cenário 3" em enneagramCalculator.spec.ts:
    // tipo 3 e tipo 6 empatam em 3 pontos cada, tipo 9 fica em 2.
    await answerSequenceWithPlan([3, 6, 7, 4, 5, 9, 1, 6, 3, 6, 2, 3], 2);

    await waitFor(() => expect(screen.getByText(/Combinação entre O Realizador e O Leal/i)).toBeInTheDocument());
    expect(screen.getByText(/Em vez de forçar um único resultado/i)).toBeInTheDocument();
    // Resultado duplo não calcula asa nem tendência secundária (seções 6-7 do doc).
    expect(screen.queryByText(/^Asa:/)).not.toBeInTheDocument();
  });

  it('permite refazer o teste a partir da tela de resultado', async () => {
    renderTest();
    await answerSequenceWithFirstOption();

    await waitFor(() => expect(screen.getByRole('button', { name: /Recalcular minha persona/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Recalcular minha persona/i }));

    expect(screen.getByText(`Pergunta 1 de ${enneagramTestSequence.length}`, { exact: false })).toBeInTheDocument();
  });
});
