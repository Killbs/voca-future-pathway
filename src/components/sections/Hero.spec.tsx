import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Hero from './Hero';

describe('Hero', () => {
  it('mostra o logo acima do título e leva ao teste', () => {
    render(<Hero />, { wrapper: MemoryRouter });
    const [logo] = screen.getAllByRole('img', { name: 'Seu Futuro' });
    const heading = screen.getByRole('heading', { level: 1 });
    expect(logo.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Começar meu teste' })).toHaveAttribute('href', '/teste');
  });
});
