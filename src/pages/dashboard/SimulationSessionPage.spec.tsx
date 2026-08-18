import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import SimulationSessionPage from './SimulationSessionPage';

const mockStartSimulation = vi.fn();
const mockSubmitSimulationChoice = vi.fn();
const mockGetSimulationSession = vi.fn();

// DashboardLayout puxa DashboardSidebar -> useAuth() (precisa de
// AuthProvider real + Supabase mockado só pra renderizar um shell de
// navegação que este teste não exercita). Mock raso: este teste cobre o
// comportamento da PÁGINA (início/reload de sessão, escolha, erro,
// fechamento), não o layout/sidebar do dashboard.
vi.mock('@/components/layout/DashboardLayout', () => ({
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// Mock completo (sem `vi.importActual`) — src/lib/api.ts importa
// supabaseClient.ts, que chama createClient do Supabase SDK e lança em
// ambiente de teste sem VITE_SUPABASE_URL/VITE_SUPABASE_ANON_KEY (mesmo
// padrão de GuardianConsentPage.spec.tsx). `ApiError` é reimplementada
// aqui (não reexportada da real) porque o componente usa `instanceof
// ApiError` — sem isso o import ficaria `undefined` e quebraria o teste.
vi.mock('@/lib/api', () => {
  class ApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
    }
  }
  return {
    ApiError,
    api: {
      startSimulation: (...args: unknown[]) => mockStartSimulation(...args),
      submitSimulationChoice: (...args: unknown[]) => mockSubmitSimulationChoice(...args),
      getSimulationSession: (...args: unknown[]) => mockGetSimulationSession(...args),
    },
  };
});

const ongoingScene = {
  narrative: 'Você chega ao escritório para o daily de sprint.',
  choices: [
    { id: 'a', label: 'Revisar o board' },
    { id: 'b', label: 'Ir direto pro daily' },
  ],
  sceneStatus: 'ongoing' as const,
  turnNumber: 1,
};

const finalScene = {
  narrative: 'O dia termina com o deploy no ar. Você aprendeu bastante hoje.',
  choices: [],
  sceneStatus: 'final' as const,
  turnNumber: 5,
};

function renderPage(path = '/dashboard/simulador/dev_software') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/simulador" element={<div>Catálogo de simulações</div>} />
        <Route path="/dashboard/simulador/:professionKey/:sessionId?" element={<SimulationSessionPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

async function skipTypewriter() {
  const narrative = await screen.findByRole('button', { name: 'Clique para revelar o texto completo' });
  fireEvent.click(narrative);
}

describe('SimulationSessionPage', () => {
  beforeEach(() => {
    mockStartSimulation.mockReset();
    mockSubmitSimulationChoice.mockReset();
    mockGetSimulationSession.mockReset();
  });

  it('sem sessionId na URL: inicia uma sessão nova e mostra a primeira cena', async () => {
    mockStartSimulation.mockResolvedValue({ sessionId: 'session-1', status: 'ongoing', scene: ongoingScene });

    renderPage('/dashboard/simulador/dev_software');

    await waitFor(() => expect(mockStartSimulation).toHaveBeenCalled());
    expect(mockGetSimulationSession).not.toHaveBeenCalled();

    await skipTypewriter();
    await waitFor(() => expect(screen.getByText('Revisar o board')).toBeInTheDocument());
    expect(screen.getByText('Ir direto pro daily')).toBeInTheDocument();
  });

  it('chama startSimulation com o professionKey da URL (profissão diferente de Dev de Software)', async () => {
    mockStartSimulation.mockResolvedValue({ sessionId: 'session-1', status: 'ongoing', scene: ongoingScene });

    renderPage('/dashboard/simulador/ux_ui_designer');

    await waitFor(() => expect(mockStartSimulation).toHaveBeenCalledWith('ux_ui_designer'));
    expect(await screen.findByText('Viva como um Designer UX/UI')).toBeInTheDocument();
  });

  it('professionKey desconhecido: nunca chama a API e redireciona pra /dashboard/simulador', async () => {
    renderPage('/dashboard/simulador/profissao-que-nao-existe');

    await waitFor(() => expect(screen.getByText('Catálogo de simulações')).toBeInTheDocument());
    expect(mockStartSimulation).not.toHaveBeenCalled();
    expect(mockGetSimulationSession).not.toHaveBeenCalled();
  });

  it('com sessionId na URL: recarrega o estado via getSimulationSession em vez de iniciar sessão nova', async () => {
    mockGetSimulationSession.mockResolvedValue({
      sessionId: 'session-2',
      status: 'ongoing',
      professionKey: 'dev_software',
      startedAt: new Date().toISOString(),
      endedAt: null,
      currentScene: ongoingScene,
      messages: [],
    });

    renderPage('/dashboard/simulador/dev_software/session-2');

    await waitFor(() => expect(mockGetSimulationSession).toHaveBeenCalledWith('session-2'));
    expect(mockStartSimulation).not.toHaveBeenCalled();

    await skipTypewriter();
    await waitFor(() => expect(screen.getByText('Revisar o board')).toBeInTheDocument());
  });

  it('ao escolher uma opção, chama submitSimulationChoice e mostra a próxima cena', async () => {
    mockStartSimulation.mockResolvedValue({ sessionId: 'session-1', status: 'ongoing', scene: ongoingScene });
    mockSubmitSimulationChoice.mockResolvedValue({
      sessionId: 'session-1',
      status: 'ongoing',
      scene: { ...ongoingScene, narrative: 'Um bug crítico aparece no board.', turnNumber: 2 },
    });

    renderPage('/dashboard/simulador/dev_software');

    await skipTypewriter();
    fireEvent.click(await screen.findByText('Revisar o board'));

    expect(mockSubmitSimulationChoice).toHaveBeenCalledWith('session-1', 'a');

    await skipTypewriter();
    await waitFor(() => expect(screen.getByText('Um bug crítico aparece no board.')).toBeInTheDocument());
  });

  it('mostra a tela de fechamento quando sceneStatus é "final", sem opções de escolha', async () => {
    mockStartSimulation.mockResolvedValue({ sessionId: 'session-1', status: 'final', scene: finalScene });

    renderPage('/dashboard/simulador/dev_software');

    await waitFor(() => expect(screen.getByText('Fim da simulação')).toBeInTheDocument());
    expect(screen.getByRole('link', { name: /voltar para o simulador/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /revisar o board/i })).not.toBeInTheDocument();
  });

  it('mostra estado de erro claro (não tela em branco) quando a API falha, com opção de tentar novamente', async () => {
    mockStartSimulation.mockRejectedValueOnce(new Error('Serviço indisponível'));
    mockStartSimulation.mockResolvedValueOnce({ sessionId: 'session-1', status: 'ongoing', scene: ongoingScene });

    renderPage('/dashboard/simulador/dev_software');

    await waitFor(() => expect(screen.getByText('Algo deu errado')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    await waitFor(() => expect(mockStartSimulation).toHaveBeenCalledTimes(2));
  });
});
