
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FutureComparisonToggle from './FutureComparisonToggle';

function renderToggle(careerName: string) {
  return render(
    <MemoryRouter>
      <FutureComparisonToggle careerName={careerName} />
    </MemoryRouter>,
  );
}

describe('FutureComparisonToggle — link cruzado para a Visão de Futuro', () => {
  it('ao abrir o toggle, mostra um link para a Visão de Futuro com a professionKey correta', () => {
    renderToggle('Ciência de Dados');

    fireEvent.click(screen.getByRole('button', { name: /ver comparação: hoje x 2030/i }));

    const link = screen.getByRole('link', { name: /ver visão completa de futuro/i });
    expect(link).toHaveAttribute('href', '/dashboard/futuro?profession=ciencia_de_dados');
  });

  it('para carreira sem dado (sem professionKey), não mostra o link cruzado', () => {
    renderToggle('Profissão Sem Cobertura De Teste');

    fireEvent.click(screen.getByRole('button', { name: /ver comparação: hoje x 2030/i }));

    expect(screen.queryByRole('link', { name: /ver visão completa de futuro/i })).not.toBeInTheDocument();
  });
});
