import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from './DashboardLayout';
import Footer from './Footer';
import ScrollManager from './ScrollManager';

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ logout: vi.fn() }) }));

describe('navegação', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    window.innerWidth = 390;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  });

  it('no celular, abre o menu da área logada e fecha ao escolher uma área', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <DashboardLayout>conteúdo</DashboardLayout>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Abrir menu' }));
    const menu = await screen.findByRole('dialog');
    expect(within(menu).getByRole('button', { name: /Sair/ })).toBeInTheDocument();
    fireEvent.click(within(menu).getByRole('link', { name: 'Simulador de Carreiras' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('volta ao topo ao trocar de página', () => {
    render(
      <MemoryRouter>
        <ScrollManager />
        <Link to="/planos">ir</Link>
      </MemoryRouter>,
    );
    expect(window.scrollTo).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: 'ir' }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('link com `scrollTo` leva à seção da home, não a um hash que vira 404', () => {
    render(
      <MemoryRouter initialEntries={['/planos']}>
        <ScrollManager />
        <Routes>
          <Route path="/" element={<section id="pricing">home</section>} />
          <Route path="*" element={<Link to="/" state={{ scrollTo: 'pricing' }}>ver planos</Link>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('link', { name: 'ver planos' }));
    expect(screen.getByText('home')).toBeInTheDocument();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('rodapé apresenta Como Funciona antes de Benefícios', () => {
    render(<Footer />, { wrapper: MemoryRouter });
    const labels = screen.getAllByRole('link').map((link) => link.textContent);
    expect(labels.indexOf('Como Funciona')).toBeLessThan(labels.indexOf('Benefícios'));
  });

  it('rodapé não tem link morto', () => {
    render(<Footer />, { wrapper: MemoryRouter });
    screen.getAllByRole('link').forEach((link) => expect(link.getAttribute('href')).not.toMatch(/#/));
  });
});
