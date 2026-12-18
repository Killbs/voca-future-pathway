import { demoDelay, demoLog, newId, readDemo, removeDemo, writeDemo } from './demoMode';

/**
 * Substituto mínimo de `supabase.auth` para o modo demo — só os 4 métodos
 * que o front usa (AuthContext). Contas e sessão ficam no localStorage do
 * navegador de quem testa.
 */
export interface DemoAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  birthDate: string | null;
  guardianEmail: string | null;
  guardianConsentAt: string | null;
  createdAt: string;
}

export interface DemoSession {
  access_token: string;
  user: { id: string; email: string };
}

type Listener = (event: string, session: DemoSession | null) => void;

const ACCOUNTS_KEY = 'accounts';
const SESSION_KEY = 'session';
const listeners = new Set<Listener>();

export function getAccounts(): Record<string, DemoAccount> {
  return readDemo<Record<string, DemoAccount>>(ACCOUNTS_KEY, {});
}

export function saveAccount(account: DemoAccount): void {
  const accounts = getAccounts();
  accounts[account.email.toLowerCase()] = account;
  writeDemo(ACCOUNTS_KEY, accounts);
}

export function findAccountById(id: string): DemoAccount | undefined {
  return Object.values(getAccounts()).find((a) => a.id === id);
}

export function deleteAccountById(id: string): void {
  const accounts = getAccounts();
  for (const [email, account] of Object.entries(accounts)) {
    if (account.id === id) delete accounts[email];
  }
  writeDemo(ACCOUNTS_KEY, accounts);
}

export function getDemoSession(): DemoSession | null {
  const session = readDemo<DemoSession | null>(SESSION_KEY, null);
  if (session && !findAccountById(session.user.id)) {
    removeDemo(SESSION_KEY);
    return null;
  }
  return session;
}

function setSession(session: DemoSession | null) {
  if (session) writeDemo(SESSION_KEY, session);
  else removeDemo(SESSION_KEY);
  listeners.forEach((listener) => listener(session ? 'SIGNED_IN' : 'SIGNED_OUT', session));
}

function nameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Visitante';
  const cleaned = local.replace(/[._-]+/g, ' ').trim();
  return cleaned ? cleaned.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Visitante';
}

export function createAccount(input: {
  email: string;
  password: string;
  name?: string;
  birthDate?: string | null;
  guardianEmail?: string | null;
}): DemoAccount {
  const account: DemoAccount = {
    id: newId(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
    name: input.name?.trim() || nameFromEmail(input.email),
    birthDate: input.birthDate ?? null,
    guardianEmail: input.guardianEmail ?? null,
    guardianConsentAt: null,
    createdAt: new Date().toISOString(),
  };
  saveAccount(account);
  return account;
}

export const demoAuth = {
  async getSession() {
    return { data: { session: getDemoSession() }, error: null };
  },

  onAuthStateChange(callback: Listener) {
    listeners.add(callback);
    return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
  },

  /**
   * No demo, qualquer e-mail entra: se a conta não existe, é criada na hora
   * (adulto, sem bloqueios). Se existe, a senha precisa bater — assim o
   * fluxo de cadastro → login continua fazendo sentido.
   */
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    await demoDelay();
    const key = email.trim().toLowerCase();
    if (!key || !password) {
      return { data: { session: null }, error: new Error('Informe e-mail e senha.') };
    }
    let account = getAccounts()[key];
    if (account && account.password !== password) {
      demoLog('warn', 'login recusado: senha não confere');
      return { data: { session: null }, error: new Error('E-mail ou senha inválidos.') };
    }
    if (!account) {
      account = createAccount({ email: key, password });
      demoLog('info', 'conta demo criada no primeiro login', { userId: account.id });
    }
    const session: DemoSession = { access_token: `demo-${account.id}`, user: { id: account.id, email: account.email } };
    setSession(session);
    return { data: { session }, error: null };
  },

  async signOut() {
    setSession(null);
    return { error: null };
  },
};
