import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Audiences from './Audiences';
import ProfessionCards, { previewProfessions } from './simulator/ProfessionCards';

describe('entradas da área pública', () => {
  it('oferece um caminho para cada momento', () => {
    render(<Audiences />, { wrapper: MemoryRouter });
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['/simulador', '/proposito', '/teste']);
  });

  it('prévia do simulador só mostra simulações que funcionam e leva visitante ao cadastro', () => {
    render(<ProfessionCards isPreview />, { wrapper: MemoryRouter });
    expect(previewProfessions).toHaveLength(3);
    expect(previewProfessions.every((p) => p.simulationRoute)).toBe(true);
    screen.getAllByRole('link').forEach((l) => expect(l).toHaveAttribute('href', '/cadastro'));
  });

  it('prévia leva quem está logado direto à simulação', () => {
    render(<ProfessionCards isPreview isAuthenticated />, { wrapper: MemoryRouter });
    screen.getAllByRole('link').forEach((l) => expect(l.getAttribute('href')).toMatch(/^\/dashboard\/simulador\//));
  });
});
