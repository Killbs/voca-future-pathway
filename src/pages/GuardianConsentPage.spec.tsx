import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import GuardianConsentPage from './GuardianConsentPage';

const mockConfirm = vi.fn();
// Mock completo (sem `vi.importActual`) — o módulo real (`src/lib/api.ts`)
// importa `supabaseClient.ts`, que chama `createClient` do Supabase SDK e
// lança em ambiente de teste sem `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`
// configuradas.
vi.mock('@/lib/api', () => ({
  api: { confirmGuardianConsent: (...args: unknown[]) => mockConfirm(...args) },
}));

function renderPage(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/consentimento-responsavel${search}`]}>
      <Routes>
        <Route path="/consentimento-responsavel" element={<GuardianConsentPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GuardianConsentPage', () => {
  beforeEach(() => {
    mockConfirm.mockReset();
  });

  it('mostra erro quando não há token na URL, sem chamar a API', async () => {
    renderPage('');

    await waitFor(() => expect(screen.getByText('Não foi possível confirmar')).toBeInTheDocument());
    expect(mockConfirm).not.toHaveBeenCalled();
  });

  it('confirma com sucesso e mostra a mensagem de autorização confirmada', async () => {
    mockConfirm.mockResolvedValue(undefined);

    renderPage('?token=abc123');

    await waitFor(() => expect(mockConfirm).toHaveBeenCalledWith('abc123'));
    await waitFor(() => expect(screen.getByText('Autorização confirmada')).toBeInTheDocument());
  });

  it('mostra a mensagem de erro da API quando o token é inválido/expirado/já usado', async () => {
    mockConfirm.mockRejectedValue(new Error('Token de consentimento inválido, expirado ou já utilizado.'));

    renderPage('?token=expirado');

    await waitFor(() =>
      expect(screen.getByText('Token de consentimento inválido, expirado ou já utilizado.')).toBeInTheDocument(),
    );
  });
});
