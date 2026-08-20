
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MarketTab from './MarketTab';
import { enneagramTypes } from '@/data/enneagramTypes';

// Tipo 5 (Investigador) recomenda tanto "Ciência de Dados" quanto
// "Desenvolvimento de Software" — as duas têm dado real em
// `professionFutureVision.ts`, então dá pra provar que trocar a seleção
// troca o dado exibido (e não só o rótulo do seletor).
const persona = enneagramTypes.find((type) => type.id === 5)!;

// MarketTab -> FutureComparisonToggle renderiza um <Link> (link cruzado para
// a Visão de Futuro, docs/visao-de-futuro-spec.md seção 6) — precisa de um
// Router de verdade em volta, mesmo em teste isolado (em produção sempre
// roda dentro do BrowserRouter de App.tsx via ReportsPage).
function renderMarketTab() {
  return render(
    <MemoryRouter>
      <MarketTab persona={persona} />
    </MemoryRouter>,
  );
}

describe('MarketTab', () => {
  it('mostra os dados de mercado da primeira carreira recomendada por padrão', () => {
    renderMarketTab();

    expect(screen.getByRole('combobox')).toHaveTextContent('Ciência de Dados');
    expect(screen.getByText('R$ 6.000')).toBeInTheDocument(); // salário júnior de Ciência de Dados
  });

  it('troca o dado de mercado exibido ao selecionar outra carreira recomendada', () => {
    renderMarketTab();

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Desenvolvimento de Software' }));

    expect(screen.getByRole('combobox')).toHaveTextContent('Desenvolvimento de Software');
    expect(screen.getByText('R$ 5.000')).toBeInTheDocument(); // salário júnior de Dev de Software
    expect(screen.queryByText('R$ 6.000')).not.toBeInTheDocument();
  });

  it('mostra mensagem de dado indisponível para carreira sem cobertura de mercado, sem quebrar', () => {
    renderMarketTab();

    fireEvent.click(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Pesquisa' }));

    expect(screen.getByText(/ainda não temos dados de mercado detalhados para Pesquisa/i)).toBeInTheDocument();
  });

  it('esconde o comparativo hoje x 2030 por padrão, atrás de um toggle explícito', () => {
    renderMarketTab();

    expect(screen.queryByText('2030')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /ver comparação: hoje x 2030/i }));

    expect(screen.getByText('2030')).toBeInTheDocument();
    expect(screen.getByText('Hoje')).toBeInTheDocument();
  });
});
