import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { enneagramTypes } from '@/data/enneagramTypes';
import DashboardPage from './DashboardPage';
import ProfilePage from './ProfilePage';

const auth = vi.hoisted(() => ({ value: {} as Record<string, unknown> }));
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => auth.value }));
vi.mock('@/hooks/useRiasecResult', () => ({ useRiasecResult: () => ({ data: null, isLoading: false }) }));
vi.mock('@/components/layout/DashboardLayout', () => ({ default: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));

const updateUser = vi.fn();
const user = (extra = {}) => ({ id: 'u1', name: 'Ana', interests: [], enneagramResult: null, enneagramV2: null, ...extra });
const open = (page: 'perfil' | 'dashboard', url = '/') => render(<MemoryRouter initialEntries={[url]}>{page === 'perfil' ? <ProfilePage /> : <DashboardPage />}</MemoryRouter>);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('Minha Persona e Dashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    updateUser.mockReset().mockResolvedValue(undefined);
    auth.value = { user: user(), updateUser };
  });

  it('conta nova não mostra tags nem conquistas de exemplo', () => {
    open('perfil');
    expect(screen.queryByText('Fotografia')).not.toBeInTheDocument();
    expect(screen.queryByText(/conquistas/i)).not.toBeInTheDocument();
    expect(screen.getByText('Seu retrato tem 0 de 5 partes')).toBeInTheDocument();
  });

  it('escolhe da lista, escreve um próprio e salva os dois', async () => {
    open('perfil');
    press('Editar meus interesses');
    press('Tecnologia');
    fireEvent.change(screen.getByLabelText('Outro interesse'), { target: { value: 'astronomia' } });
    press('Incluir'); press('Salvar');
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ interests: ['Tecnologia', 'Astronomia'] }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('se não salvar, avisa e mantém as escolhas na tela', async () => {
    updateUser.mockRejectedValue(new Error('fora do ar'));
    open('perfil', '/?editar=interesses');
    press('Jogos'); press('Salvar');
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar');
    expect(screen.getByRole('button', { name: 'Jogos' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('fala de risco mostra o CVV e não entra na lista', () => {
    open('perfil', '/?editar=interesses');
    fireEvent.change(screen.getByLabelText('Outro interesse'), { target: { value: 'quero morrer' } });
    press('Incluir');
    expect(screen.getByRole('alert')).toHaveTextContent('188');
    expect(screen.getByText('0 de 8')).toBeInTheDocument();
  });

  it('"Não é para mim" salva a carreira descartada, e dá para trazer de volta', async () => {
    auth.value = { user: user({ interests: ['Tecnologia'] }), updateUser };
    const view = open('perfil');
    press('Não é para mim: Desenvolvimento de Software');
    await waitFor(() => expect(updateUser).toHaveBeenCalledWith({ dismissedCareers: ['dev_software'] }));
    view.unmount();
    auth.value = { user: user({ interests: ['Tecnologia'], dismissedCareers: ['dev_software'] }), updateUser };
    open('perfil');
    expect(screen.queryByRole('link', { name: 'Desenvolvimento de Software' })).not.toBeInTheDocument();
    press('Trazer de volta Desenvolvimento de Software');
    await waitFor(() => expect(updateUser).toHaveBeenLastCalledWith({ dismissedCareers: [] }));
  });

  it('as duas telas mostram a mesma persona, os mesmos interesses e a mesma primeira sugestão', () => {
    auth.value = { user: user({ interests: ['Tecnologia'], enneagramResult: enneagramTypes[4] }), updateUser };
    ['perfil', 'dashboard'].forEach((page) => {
      const view = open(page as 'perfil');
      expect(screen.getAllByText('O Especialista Analítico')).toHaveLength(1);
      expect(within(screen.getByRole('list', { name: 'Meus interesses' })).getByText('Tecnologia')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /^Viver .*: Desenvolvimento de Software$/ })).toBeInTheDocument();
      view.unmount();
    });
  });
});
