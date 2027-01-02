import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Pricing from './Pricing';
import DetailedPricing from './pricing/DetailedPricing';

describe.each([
  ['home', Pricing],
  ['página de planos', DetailedPricing],
])('preços — %s', (_nome, Component) => {
  it('mostra Premium a R$59,90/mês e escolas a R$35,90 por aluno', () => {
    const { container } = render(<Component />, { wrapper: MemoryRouter });
    expect(container).toHaveTextContent('R$59,90/mês');
    expect(container).toHaveTextContent('R$35,90/aluno por mês');
    expect(container).not.toHaveTextContent('R$29');
    // Plano que não existe aparece como planejado e não se vende.
    expect(container).toHaveTextContent('Planejado. Ainda não está à venda.');
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Começar agora']);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
