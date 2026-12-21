import { ReactNode } from 'react';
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
 * simulador de carreira com IA e mentorias/comunidades (contato com adulto
 * desconhecido) ficam bloqueados para usuário menor de idade sem
 * consentimento do responsável confirmado. Cadastro, teste vocacional e
 * relatório básico NÃO usam este wrapper.
 *
 * Bloqueia acesso direto pela URL, não só o menu — envolve a rota inteira
 * (ver src/App.tsx: `/simulador`, `/dashboard/simulador`,
 * `/dashboard/mentorias`), então digitar a URL direto também cai aqui.
 *
 * Deslogado NÃO é gating de menor — é o fluxo normal (rota pública, como
 * `/simulador`, ou `ProtectedRoute` já teria redirecionado pra /login
 * antes de este componente ser alcançado em rotas do dashboard).
 */
const RequiresGuardianConsent = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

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
            confirmar, esta área é liberada automaticamente — não é preciso fazer nada aqui.
            {isDemoMode && getDemoGuardianToken(user.id) && (
              // Só no build demo: não há e-mail real, então oferecemos o link
              // que o responsável receberia, para quem testa ver o fluxo inteiro.
              <Button asChild className="mt-4 h-auto min-h-10 w-full whitespace-normal" variant="outline">
                <Link to={`/consentimento-responsavel?token=${getDemoGuardianToken(user.id)}`}>
                  Demo: abrir o link que o responsável receberia
                </Link>
              </Button>
            )}
            <Button asChild className="mt-3 w-full">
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
