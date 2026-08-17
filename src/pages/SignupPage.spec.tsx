import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import SignupPage from './SignupPage';

const mockSignup = vi.fn();
vi.mock('@/lib/api', () => ({
  api: { signup: (...args: unknown[]) => mockSignup(...args) },
}));

const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();
vi.mock('sonner', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

function renderSignup() {
  return render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<SignupPage />} />
        <Route path="/login" element={<div>Página de login</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ana Beatriz' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha1234' } });
  fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2000-01-01' } });
}

describe('SignupPage', () => {
  beforeEach(() => {
    mockSignup.mockReset();
    mockToastSuccess.mockReset();
    mockToastError.mockReset();
  });

  it('não envia o formulário e avisa o usuário quando o checkbox de termos não está marcado', async () => {
    renderSignup();

    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith(expect.stringContaining('aceitar os Termos de Uso')),
    );
    expect(mockSignup).not.toHaveBeenCalled();
  });

  it('chama api.signup com os dados do formulário e redireciona pro login em caso de sucesso', async () => {
    mockSignup.mockResolvedValue({ userId: 'user-1', email: 'ana@example.com' });
    renderSignup();

    fillValidForm();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() =>
      expect(mockSignup).toHaveBeenCalledWith({
        name: 'Ana Beatriz',
        email: 'ana@example.com',
        password: 'senha1234',
        birthDate: '2000-01-01',
        acceptedTerms: true,
      }),
    );

    await waitFor(() => expect(screen.getByText('Página de login')).toBeInTheDocument());
    expect(mockToastSuccess).toHaveBeenCalled();
  });

  it('mostra um erro e não navega quando o backend rejeita o cadastro', async () => {
    mockSignup.mockRejectedValue(new Error('E-mail já cadastrado.'));
    renderSignup();

    fillValidForm();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => expect(mockToastError).toHaveBeenCalledWith('E-mail já cadastrado.'));
    expect(screen.queryByText('Página de login')).not.toBeInTheDocument();
  });
});
