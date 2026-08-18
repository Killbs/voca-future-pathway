import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, GraduationCap, Loader2, XCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api } from '@/lib/api';

type Status = 'confirming' | 'confirmed' | 'error';

/**
 * Tela pública (sem sessão/JWT — quem abre é o responsável, não o titular
 * da conta menor) que o link de e-mail em `AuthService.signup` aponta:
 * `${FRONTEND_BASE_URL}/consentimento-responsavel?token=...`. Ver
 * docs/backlog.md, item P0 "Gating de features para menor + consentimento
 * do responsável".
 *
 * Sem infra de e-mail real (ver docs/architecture.md), esta página é o
 * único jeito de exercitar o fluxo de ponta a ponta hoje — o link vem na
 * resposta de `POST /auth/signup` e no log estruturado do backend.
 */
const GuardianConsentPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<Status>('confirming');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Link de confirmação inválido: nenhum token informado.');
      return;
    }

    let cancelled = false;
    api
      .confirmGuardianConsent(token)
      .then(() => {
        if (!cancelled) setStatus('confirmed');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Não foi possível confirmar a autorização. Tente novamente ou peça um novo link.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-8 px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <Link to="/" className="flex items-center justify-center gap-2 font-bold text-2xl mb-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span>Seu Futuro</span>
          </Link>

          {status === 'confirming' && (
            <>
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" aria-hidden="true" />
              <CardTitle className="mt-2">Confirmando autorização...</CardTitle>
            </>
          )}

          {status === 'confirmed' && (
            <>
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" aria-hidden="true" />
              <CardTitle className="mt-2">Autorização confirmada</CardTitle>
              <CardDescription>
                Obrigado! A partir de agora, as funcionalidades que exigem autorização do responsável já estão
                liberadas para o titular da conta.
              </CardDescription>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
              <CardTitle className="mt-2">Não foi possível confirmar</CardTitle>
              <CardDescription>{errorMessage}</CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent>
          <Link to="/" className="underline text-sm">
            Voltar para a página inicial
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default GuardianConsentPage;
