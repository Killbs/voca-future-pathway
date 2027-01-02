import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CasePage from './CasePage';
import WorkdayGrid from '@/components/workday/WorkdayGrid';
import WorkdayCard from '@/components/workday/WorkdayCard';
import { CASES } from '@/features/cases';
import { clearAllWorkdays, loadCase, saveCaseExperience } from '@/features/workday/storage';

vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1', enneagramResult: null }, logout: vi.fn() }) }));

const open = (key: string) => render(
  <MemoryRouter initialEntries={[`/dashboard/simulador/${key}/mesa`]}>
    <Routes><Route path="/dashboard/simulador/:caseKey/mesa" element={<CasePage />} /><Route path="/dashboard/simulador" element={<p>Catálogo</p>} /></Routes>
  </MemoryRouter>,
);
const click = (name: string | RegExp, root: HTMLElement = document.body) => fireEvent.click(within(root).getByRole('button', { name }));
const app = (name: string) => click(new RegExp(`^${name}`), screen.getByRole('navigation', { name: 'Aplicativos' }));

describe('casos no formato atualizado', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  });

  it.each(Object.values(CASES))('$key abre, libera os arquivos pelo e-mail e retoma', (def) => {
    const { unmount } = open(def.key);
    expect(screen.getByRole('heading', { name: def.intro.title })).toBeInTheDocument();
    click('Começar o dia');
    app(def.decision.app);
    click('Enviar');
    expect(screen.getByText(/Leia todos os arquivos/)).toBeInTheDocument();
    app('E-mail');
    click(new RegExp(def.request.subject.slice(0, 12)));
    click(def.docs[0].name);
    expect(screen.getByRole('heading', { name: def.docs[0].title })).toBeInTheDocument();
    unmount();
    expect(loadCase('u1', def.key)?.log).toHaveLength(2);
    open(def.key);
    expect(screen.getByRole('button', { name: 'Continuar o dia' })).toBeInTheDocument();
  });

  it('fala de risco mostra ajuda e não é salva', () => {
    open('marketing');
    click('Começar o dia');
    fireEvent.change(screen.getByLabelText('Mensagem para Camila Rocha'), { target: { value: 'eu quero morrer' } });
    click('Enviar');
    expect(screen.getByRole('alert')).toHaveTextContent('188');
    expect(JSON.stringify(window.localStorage)).not.toContain('morrer');
  });

  it('caso desconhecido volta ao catálogo', () => {
    open('constructor');
    expect(screen.getByText('Catálogo')).toBeInTheDocument();
  });

  it('destaque: visitante vê os casos e vai ao cadastro; quem entrou vai à simulação', () => {
    const { unmount } = render(<WorkdayGrid />, { wrapper: MemoryRouter });
    expect(screen.getAllByText('Formato atualizado')).toHaveLength(7);
    screen.getAllByRole('link').forEach((l) => expect(l).toHaveAttribute('href', '/cadastro'));
    unmount();
    render(<WorkdayGrid userId="u1" />, { wrapper: MemoryRouter });
    expect(screen.getAllByRole('link').map((l) => l.getAttribute('href'))).toEqual(['hr_manager', 'dev_software', 'advocacia', 'marketing', 'enfermagem', 'educacao', 'meio_ambiente'].map((k) => `/dashboard/simulador/${k}/mesa`));
  });

  it('perfil mostra o que a pessoa achou, por conta, e a exclusão apaga tudo', () => {
    saveCaseExperience('u1', 'advocacia', { completedAt: '2027-01-01', feelings: { revisar: 'gostei' }, wouldDo: 'sim' });
    saveCaseExperience('u2', 'advocacia', { completedAt: '2027-01-01', feelings: {}, wouldDo: 'nao' });
    const { unmount } = render(<WorkdayCard userId="u1" />, { wrapper: MemoryRouter });
    expect(screen.getByText('Você viveu um dia na advocacia')).toBeInTheDocument();
    expect(screen.getByText(/conferir um texto frase por frase/)).toBeInTheDocument();
    unmount();
    clearAllWorkdays('u1');
    expect(Object.keys(window.localStorage).filter((k) => k.includes('workday'))).toEqual(['seufuturo-workday:case-advocacia-experience:u2']);
  });
});
