import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';

describe('Hero', () => {
  it('mostra o logo (versão para fundo escuro) acima do título', () => {
    render(
      <MemoryRouter>
        <Hero />
      </MemoryRouter>,
    );
    const logo = screen.getByRole('img', { name: 'Seu Futuro' });
    expect(logo).toHaveAttribute('src', '/logo-seu-futuro-dark.png');
    const heading = screen.getByRole('heading', { level: 1 });
    expect(logo.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
