import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import RiasecResults from './RiasecResults';

describe('RiasecResults', () => {
  it('mostra o código de 3 letras e explica cada uma das 3 dimensões que o compõem', () => {
    render(
      <RiasecResults
        code="RIA"
        dimensionScores={{ R: 90, I: 80, A: 60, S: 30, E: 20, C: 10 }}
        onRetake={vi.fn()}
      />,
    );

    expect(screen.getByText('RIA')).toBeInTheDocument();
    // "Realista (R)" etc. aparecem 2x (card de explicação + lista "Todas as
    // suas dimensões") — confirma presença, não unicidade de texto.
    expect(screen.getAllByText('Realista (R)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Investigativo (I)').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Artístico (A)').length).toBeGreaterThan(0);
    // As 3 dimensões do código têm um card de explicação completo (com o
    // que a pessoa "tende a gostar") — não só o rótulo curto na lista.
    expect(screen.getAllByText('Tende a gostar')).toHaveLength(3);
  });

  it('mostra nota sobre as 3 dimensões fora do código, sem prometer profissões sugeridas', () => {
    render(
      <RiasecResults
        code="RIA"
        dimensionScores={{ R: 90, I: 80, A: 60, S: 30, E: 20, C: 10 }}
        onRetake={vi.fn()}
      />,
    );

    const note = screen.getByText(/pontuaram mais baixo/i);
    expect(note.textContent).toContain('Social');
    expect(note.textContent).toContain('Empreendedor');
    expect(note.textContent).toContain('Convencional');
    expect(screen.queryByText(/profiss(ão|ões) sugerida/i)).not.toBeInTheDocument();
  });

  it('chama onRetake ao clicar em "Refazer o teste RIASEC"', () => {
    const onRetake = vi.fn();
    render(
      <RiasecResults
        code="SEC"
        dimensionScores={{ R: 10, I: 20, A: 30, S: 90, E: 80, C: 70 }}
        onRetake={onRetake}
      />,
    );

    screen.getByRole('button', { name: /Refazer o teste RIASEC/i }).click();
    expect(onRetake).toHaveBeenCalledTimes(1);
  });
});
