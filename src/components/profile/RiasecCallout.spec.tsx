import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RiasecCallout from './RiasecCallout';

const mockUseAuth = vi.fn();
const mockUseRiasecResult = vi.fn();

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('@/hooks/useRiasecResult', () => ({
  useRiasecResult: () => mockUseRiasecResult(),
}));

function renderCallout() {
  return render(
    <MemoryRouter>
      <RiasecCallout />
    </MemoryRouter>,
  );
}

describe('RiasecCallout', () => {
  beforeEach(() => {
    mockUseAuth.mockReset();
    mockUseRiasecResult.mockReset();
  });

  it('não mostra nada se o usuário ainda não tem resultado de Eneagrama', () => {
    mockUseAuth.mockReturnValue({ user: { enneagramResult: null } });
    mockUseRiasecResult.mockReturnValue({ data: null, isLoading: false });

    const { container } = renderCallout();
    expect(container).toBeEmptyDOMElement();
  });

  it('não mostra nada enquanto o resultado do RIASEC ainda está carregando (evita flash incorreto)', () => {
    mockUseAuth.mockReturnValue({ user: { enneagramResult: { id: 5 } } });
    mockUseRiasecResult.mockReturnValue({ data: null, isLoading: true });

    const { container } = renderCallout();
    expect(container).toBeEmptyDOMElement();
  });

  it('não mostra nada se o usuário já tem resultado de RIASEC (não insiste)', () => {
    mockUseAuth.mockReturnValue({ user: { enneagramResult: { id: 5 } } });
    mockUseRiasecResult.mockReturnValue({
      data: { resultTypeId: null, testType: 'riasec', resultPayload: { code: 'RIA' } },
      isLoading: false,
    });

    const { container } = renderCallout();
    expect(container).toBeEmptyDOMElement();
  });

  it('mostra o CTA quando há Eneagrama mas ainda não há RIASEC', () => {
    mockUseAuth.mockReturnValue({ user: { enneagramResult: { id: 5 } } });
    mockUseRiasecResult.mockReturnValue({ data: null, isLoading: false });

    renderCallout();

    expect(screen.getByText(/Aprofunde sua persona com o teste RIASEC/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Fazer o teste RIASEC/i })).toHaveAttribute(
      'href',
      '/dashboard/proposito/riasec',
    );
  });
});
