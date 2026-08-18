import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RiasecTest from './RiasecTest';
import { riasecQuestions } from '@/data/riasecQuestions';

const mockAddTestResult = vi.fn();
const mockUseAuth = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

// Mesmo padrão de SimulationSessionPage.spec.tsx: mock completo de
// src/lib/api.ts (evita bater no supabaseClient real em ambiente de teste).
vi.mock('@/lib/api', () => ({
  api: {
    addTestResult: (...args: unknown[]) => mockAddTestResult(...args),
  },
}));

function renderTest() {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <RiasecTest />
    </QueryClientProvider>,
  );
}

/** Responde todas as afirmações com a mesma opção Likert, do início ao fim. */
async function answerAllWith(label: string) {
  fireEvent.click(screen.getByRole('button', { name: /Começar o Teste RIASEC/i }));

  for (let i = 0; i < riasecQuestions.length; i += 1) {
    // Clica no elemento com role="radio" (não no <span> de texto): o
    // label wrapper usa `htmlFor`, mas o controle do Radix é um <button>,
    // não um <input> nativo, então depender de propagação de clique de
    // <label> em jsdom é frágil — clicar direto no radio é o caminho
    // confiável (o nome acessível vem do texto do <label>, via `for`/`id`).
    const option = await screen.findByRole('radio', { name: label });
    fireEvent.click(option);

    const isLast = i === riasecQuestions.length - 1;
    const buttonName = isLast ? /Ver Resultado/i : /Próxima Afirmação/i;
    fireEvent.click(screen.getByRole('button', { name: buttonName }));
  }
}

describe('RiasecTest', () => {
  beforeEach(() => {
    mockAddTestResult.mockReset();
    mockAddTestResult.mockResolvedValue({});
    mockUseAuth.mockReturnValue({ isAuthenticated: false });
  });

  it('mostra a tela inicial antes de começar', () => {
    renderTest();

    expect(screen.getByText(/Aprofunde sua persona com o RIASEC/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`${riasecQuestions.length} afirmações`))).toBeInTheDocument();
  });

  it('percorre todas as afirmações e mostra um código RIASEC válido de 3 letras ao final (usuário anônimo, sem persistir)', async () => {
    renderTest();

    await answerAllWith('Concordo totalmente');

    // Todas as respostas no máximo => as 6 dimensões empatam em 100 => o
    // código usa a ordem canônica de desempate (R, I, A — ver
    // riasecCalculator.spec.ts para o teste unitário do desempate).
    await waitFor(() => expect(screen.getByText('RIA')).toBeInTheDocument());
    expect(mockAddTestResult).not.toHaveBeenCalled();
  });

  it('usuário autenticado: persiste o resultado via api.addTestResult com o shape esperado pelo backend', async () => {
    mockUseAuth.mockReturnValue({ isAuthenticated: true });
    renderTest();

    await answerAllWith('Discordo totalmente');

    await waitFor(() => expect(mockAddTestResult).toHaveBeenCalledTimes(1));
    const payload = mockAddTestResult.mock.calls[0][0];
    expect(payload.testType).toBe('riasec');
    expect(payload.algorithmVersion).toBe('v1');
    expect(payload.resultPayload.code).toMatch(/^[RIASEC]{3}$/);
    expect(Object.keys(payload.resultPayload.dimensionScores).sort()).toEqual(
      ['A', 'C', 'E', 'I', 'R', 'S'],
    );
  });

  it('permite refazer o teste a partir da tela de resultado', async () => {
    renderTest();
    await answerAllWith('Neutro');

    await waitFor(() => expect(screen.getByRole('button', { name: /Refazer o teste RIASEC/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Refazer o teste RIASEC/i }));

    // handleRetake reinicia o questionário diretamente (mesmo comportamento
    // de EnneagramTest.tsx) — não volta pra tela de introdução.
    expect(screen.getByText(`Afirmação 1 de ${riasecQuestions.length}`, { exact: false })).toBeInTheDocument();
  });
});
