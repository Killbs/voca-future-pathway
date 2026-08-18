
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import EducationTab from './EducationTab';
import { enneagramTypes } from '@/data/enneagramTypes';

const persona = enneagramTypes.find((type) => type.id === 5)!; // Investigador

describe('EducationTab', () => {
  it('mostra a formação da primeira carreira recomendada por padrão', () => {
    render(<EducationTab persona={persona} />);

    expect(screen.getByRole('combobox')).toHaveTextContent('Ciência de Dados');
    expect(screen.getByText('Estatística')).toBeInTheDocument();
  });

  it('troca o caminho de formação exibido ao selecionar outra carreira recomendada', () => {
    render(<EducationTab persona={persona} />);

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Desenvolvimento de Software' }));

    expect(screen.getByRole('combobox')).toHaveTextContent('Desenvolvimento de Software');
    expect(screen.getByText('Engenharia de Software')).toBeInTheDocument();
    expect(screen.queryByText('Estatística')).not.toBeInTheDocument();
  });

  it('mostra mensagem de dado indisponível para carreira sem cobertura de formação, sem quebrar', () => {
    render(<EducationTab persona={persona} />);

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Análise de Sistemas' }));

    expect(screen.getByText(/ainda não temos um caminho de formação detalhado para Análise de Sistemas/i)).toBeInTheDocument();
  });
});
