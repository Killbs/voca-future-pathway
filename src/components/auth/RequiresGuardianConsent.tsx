import { ReactNode, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { isDemoMode } from '@/demo/demoMode';
import { getDemoGuardianToken } from '@/demo/demoApi';

/**
 * Wrapper reutilizável (análogo a `ProtectedRoute`) para features
 * sensíveis — decisão de produto já tomada (docs/backlog.md, item P0
 * "Gating de features para menor + consentimento do responsável"):
 * simulador de carreira com IA fica bloqueado (e qualquer área futura de
 * contato com adulto desconhecido)  para usuário menor de idade sem
 * consentimento do responsável confirmado. Cadastro, teste vocacional e
 * relatório básico NÃO usam este wrapper.
 *
 * Bloqueia acesso direto pela URL, não só o menu — envolve a rota inteira
 * (ver src/App.tsx: `/simulador`, `/dashboard/simulador`), então digitar a URL direto também cai aqui.
 *
 * Deslogado NÃO é gating de menor — é o fluxo normal (rota pública, como
 * `/simulador`, ou `ProtectedRoute` já teria redirecionado pra /login
 * antes de este componente ser alcançado em rotas do dashboard).
 */
const RequiresGuardianConsent = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState('');
  // A página também confere sozinha a cada 10 s (AuthContext). O botão é para quem não quer esperar.
  const check = async () => {
    setChecking(true);
    setMessage('');
    await queryClient.refetchQueries({ queryKey: ['me'] });
    setChecking(false);
    setMessage('A autorização ainda não chegou. Peça para conferirem o e-mail, inclusive o spam.');
  };

  // Sessão ainda hidratando — evita mostrar o conteúdo sensível por um
  // instante antes de sabermos se o usuário é menor sem consentimento
  // (mesmo motivo do estado de loading em ProtectedRoute).
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" role="status" aria-label="Carregando">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <>{children}</>;
  }

  if (user.isMinor && !user.guardianConsentAt) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <CardTitle>Autorização do responsável necessária</CardTitle>
            <CardDescription>Essa funcionalidade precisa da autorização do seu responsável.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Pedimos a autorização do seu responsável no cadastro, com o e-mail informado. Assim que ele
            confirmar, esta página abre sozinha. Enquanto isso, você pode explorar as carreiras e completar seu retrato.
            {isDemoMode && getDemoGuardianToken(user.id) && (
              // Só no build demo: não há e-mail real, então oferecemos o link
              // que o responsável receberia, para quem testa ver o fluxo inteiro.
              <Button asChild className="mt-4 h-auto min-h-10 w-full whitespace-normal" variant="outline">
                <Link to={`/consentimento-responsavel?token=${getDemoGuardianToken(user.id)}`}>
                  Demo: abrir o link que o responsável receberia
                </Link>
              </Button>
            )}
            <Button className="mt-4 w-full" disabled={checking} onClick={check}>{checking ? 'Verificando…' : 'Meu responsável já autorizou'}</Button>
            <p aria-live="polite" className="mt-2">{message}</p>
            <Button asChild variant="ghost" className="mt-3 w-full">
              <Link to="/dashboard">Voltar ao painel</Link>
            </Button>
          </CardContent>
        </Card>
        </div>
      </DashboardLayout>
    );
  }

  return <>{children}</>;
};

export default RequiresGuardianConsent;
