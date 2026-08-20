
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MarketAnalysisSection from './MarketAnalysisSection';
import ProfessionFutureSection from './ProfessionFutureSection';
import FutureIndicatorsSection from './FutureIndicatorsSection';

/**
 * `MarketAnalysisSection`/`ProfessionFutureSection` são o mesmo componente
 * usado em Relatórios > Mercado (`MarketTab.tsx`) e em `FutureVisionPage`
 * (docs/visao-de-futuro-spec.md, seção 6) — por construção, a mensagem de
 * fallback para profissão sem dado é idêntica nas duas telas. Este teste
 * fixa esse texto para não divergir silenciosamente no futuro.
 */
describe('mensagem de fallback para profissão sem dado (compartilhada entre Relatórios e Visão de Futuro)', () => {
  const UNCOVERED_CAREER = 'Profissão Sem Cobertura De Teste';

  it('MarketAnalysisSection mostra fallback sem quebrar', () => {
    render(<MarketAnalysisSection careerName={UNCOVERED_CAREER} />);
    expect(
      screen.getByText(`Ainda não temos dados de mercado detalhados para ${UNCOVERED_CAREER}. Estamos ampliando essa cobertura.`),
    ).toBeInTheDocument();
  });

  it('ProfessionFutureSection mostra fallback sem quebrar', () => {
    render(<ProfessionFutureSection careerName={UNCOVERED_CAREER} />);
    expect(
      screen.getByText(`Ainda não temos essa comparação para ${UNCOVERED_CAREER}. Estamos ampliando essa cobertura.`),
    ).toBeInTheDocument();
  });

  it('FutureIndicatorsSection mostra fallback sem quebrar', () => {
    render(<FutureIndicatorsSection careerName={UNCOVERED_CAREER} />);
    expect(
      screen.getByText(`Ainda não temos esses indicadores para ${UNCOVERED_CAREER}. Estamos ampliando essa cobertura.`),
    ).toBeInTheDocument();
  });

  it('para profissão coberta, MarketAnalysisSection mostra o sourceNote de honestidade do dado', () => {
    render(<MarketAnalysisSection careerName="Desenvolvimento de Software" />);
    expect(screen.getByText(/reconciliação formal contra CAGED\/RAIS/i)).toBeInTheDocument();
  });
});
