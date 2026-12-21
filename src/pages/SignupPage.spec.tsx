import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import SignupPage from './SignupPage';

const mockSignup = vi.fn();
vi.mock('@/lib/api', () => ({
  api: { signup: (...args: unknown[]) => mockSignup(...args) },
}));

const mockLogin = vi.fn();
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ login: mockLogin }) }));

const mockToastInfo = vi.fn();
const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();
vi.mock('sonner', () => ({
  toast: {
    success: (...args: unknown[]) => mockToastSuccess(...args),
    info: (...args: unknown[]) => mockToastInfo(...args),
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

function renderSignup() {
  return render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<SignupPage />} />
        <Route path="/dashboard" element={<div>Painel</div>} />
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
    mockLogin.mockReset().mockResolvedValue(undefined);
    mockToastInfo.mockReset();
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

  it('chama api.signup com os dados do formulário e entra direto no painel em caso de sucesso', async () => {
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

    await waitFor(() => expect(screen.getByText('Painel')).toBeInTheDocument());
    expect(mockLogin).toHaveBeenCalledWith('ana@example.com', 'senha1234');
    expect(mockToastSuccess).toHaveBeenCalled();
  });

  it('se a conta é criada mas o login automático falha, manda para o login sem dizer que o cadastro falhou', async () => {
    mockSignup.mockResolvedValue({ userId: 'user-1', email: 'ana@example.com' });
    mockLogin.mockRejectedValue(new Error('rede'));
    renderSignup();

    fillValidForm();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() => expect(screen.getByText('Página de login')).toBeInTheDocument());
    expect(mockToastInfo).toHaveBeenCalledWith(expect.stringContaining('conta foi criada'));
    expect(mockToastError).not.toHaveBeenCalled();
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

  describe('menor de idade — campo de e-mail do responsável', () => {
    function fillMinorForm() {
      fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Bia Menor' } });
      fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bia@example.com' } });
      fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha1234' } });
      fireEvent.change(screen.getByLabelText('Data de nascimento'), { target: { value: '2015-01-01' } });
    }

    it('não mostra o campo de e-mail do responsável para uma data de nascimento de usuário adulto', () => {
      renderSignup();
      fillValidForm();

      expect(screen.queryByLabelText('E-mail do responsável')).not.toBeInTheDocument();
    });

    it('mostra o campo de e-mail do responsável quando a data de nascimento indica menor de idade', () => {
      renderSignup();
      fillMinorForm();

      expect(screen.getByLabelText('E-mail do responsável')).toBeInTheDocument();
    });

    it('bloqueia o envio (sem chamar a API) quando é menor e não preencheu o e-mail do responsável', async () => {
      renderSignup();
      fillMinorForm();
      fireEvent.click(screen.getByRole('checkbox'));
      fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

      await waitFor(() =>
        expect(mockToastError).toHaveBeenCalledWith(expect.stringContaining('e-mail do seu responsável')),
      );
      expect(mockSignup).not.toHaveBeenCalled();
    });

    it('envia guardianEmail no payload quando preenchido, e avisa sobre a autorização pendente em vez do toast padrão', async () => {
      mockSignup.mockResolvedValue({
        userId: 'user-1',
        email: 'bia@example.com',
        guardianConsent: { required: true, confirmUrl: 'http://localhost:8080/consentimento-responsavel?token=x', expiresAt: '2026-08-24T00:00:00.000Z' },
      });
      renderSignup();
      fillMinorForm();
      fireEvent.change(screen.getByLabelText('E-mail do responsável'), {
        target: { value: 'responsavel@example.com' },
      });
      fireEvent.click(screen.getByRole('checkbox'));
      fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

      await waitFor(() =>
        expect(mockSignup).toHaveBeenCalledWith({
          name: 'Bia Menor',
          email: 'bia@example.com',
          password: 'senha1234',
          birthDate: '2015-01-01',
          acceptedTerms: true,
          guardianEmail: 'responsavel@example.com',
        }),
      );

      await waitFor(() => expect(screen.getByText('Painel')).toBeInTheDocument());
      expect(mockToastSuccess).toHaveBeenCalledWith(expect.stringContaining('autorização do seu responsável'));
    });
  });
});
