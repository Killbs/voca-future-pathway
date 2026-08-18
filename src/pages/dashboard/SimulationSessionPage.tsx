import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AlertTriangle, Code, Loader2, PartyPopper } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError, SceneDto } from '@/lib/api';
import { useTypewriter } from '@/hooks/useTypewriter';

/**
 * Simulador de Carreira (IA) — única profissão coberta neste corte é "Dev
 * de Software" (docs/backlog.md), sempre iniciada no backend
 * (`POST /simulator/sessions`, sem nome de profissão no body — fixado no
 * servidor). Rota atrás de `ProtectedRoute` + `RequiresGuardianConsent`
 * (ver src/App.tsx), então esta página nunca é alcançada por usuário
 * deslogado ou menor sem consentimento do responsável confirmado.
 *
 * Sem sessionId na URL: inicia uma sessão nova e troca a URL (replace) pra
 * incluir o id devolvido — assim um F5 no meio da simulação recarrega o
 * estado via GET /simulator/sessions/:id em vez de começar tudo de novo.
 */
const SimulationSessionPage = () => {
  const { sessionId: sessionIdParam } = useParams<{ sessionId?: string }>();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState<string | null>(sessionIdParam ?? null);
  const [scene, setScene] = useState<SceneDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // startNewSession navega pra incluir o sessionId recém-criado na URL
  // (replace, ver comentário abaixo). Isso muda `sessionIdParam` como
  // efeito colateral — sem este guard, o effect de [sessionIdParam] logo
  // abaixo dispararia de novo por causa dessa troca de URL e recarregaria
  // via GET a sessão que acabamos de iniciar, descartando a cena já em
  // tela. `true` só entre "startNewSession decidiu navegar" e "o effect
  // seguinte processou essa mesma navegação".
  const skipNextParamEffect = useRef(false);

  const startNewSession = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.startSimulation();
      setSessionId(result.sessionId);
      setScene(result.scene);
      skipNextParamEffect.current = true;
      navigate(`/dashboard/simulador/dev-software/${result.sessionId}`, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível iniciar a simulação agora. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const loadExistingSession = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const detail = await api.getSimulationSession(id);
      setSessionId(detail.sessionId);
      setScene(detail.currentScene);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível carregar essa simulação. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skipNextParamEffect.current) {
      skipNextParamEffect.current = false;
      return;
    }

    if (sessionIdParam) {
      loadExistingSession(sessionIdParam);
    } else {
      startNewSession();
    }
    // Só na montagem / troca real do parâmetro de rota — startNewSession e
    // loadExistingSession não devem re-disparar a cada re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionIdParam]);

  const { displayedText, isTyping, skip } = useTypewriter(scene?.narrative ?? '');

  const handleChoice = async (choiceId: string) => {
    if (!sessionId) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.submitSimulationChoice(sessionId, choiceId);
      setScene(result.scene);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível continuar a simulação agora. Tente novamente.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    if (sessionIdParam) {
      loadExistingSession(sessionIdParam);
    } else {
      startNewSession();
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-3xl mx-auto">
        <div className="flex items-center gap-4 animate-fade-in">
          <div className="bg-primary/10 text-primary p-3 rounded-lg">
            <Code className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Um dia na vida de um Dev de Software</h1>
            <p className="text-muted-foreground">Simulação gerada por IA — suas escolhas moldam o dia.</p>
          </div>
        </div>

        {loading && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-4 py-16" role="status" aria-live="polite">
              <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
              <p className="text-muted-foreground text-center">
                Gerando sua simulação... isso pode levar alguns segundos.
              </p>
            </CardContent>
          </Card>
        )}

        {!loading && error && (
          <Card className="border-destructive/50">
            <CardHeader>
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="h-6 w-6" aria-hidden="true" />
              </div>
              <CardTitle className="text-center">Algo deu errado</CardTitle>
              <CardDescription className="text-center">{error}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-3">
              <Button onClick={handleRetry}>Tentar novamente</Button>
              <Button variant="outline" asChild>
                <Link to="/dashboard/simulador">Voltar</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {!loading && !error && scene && scene.sceneStatus === 'ongoing' && (
          <Card className="animate-fade-in">
            <CardContent className="pt-6 space-y-6">
              <p
                className="text-base leading-relaxed whitespace-pre-line min-h-[4rem] cursor-pointer"
                onClick={isTyping ? skip : undefined}
                role={isTyping ? 'button' : undefined}
                aria-label={isTyping ? 'Clique para revelar o texto completo' : undefined}
              >
                {displayedText}
                {isTyping && <span className="animate-pulse">▌</span>}
              </p>

              {!isTyping && !submitting && (
                <div className="grid gap-3 animate-fade-in">
                  {scene.choices.map((choice) => (
                    <Button
                      key={choice.id}
                      variant="outline"
                      className="w-full justify-start h-auto py-3 text-left whitespace-normal"
                      onClick={() => handleChoice(choice.id)}
                    >
                      {choice.label}
                    </Button>
                  ))}
                </div>
              )}

              {submitting && (
                <div className="flex items-center justify-center gap-2 text-muted-foreground py-4" role="status" aria-live="polite">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Gerando a próxima cena...</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {!loading && !error && scene && scene.sceneStatus === 'final' && (
          <Card className="animate-fade-in text-center">
            <CardHeader>
              <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <PartyPopper className="h-6 w-6" aria-hidden="true" />
              </div>
              <CardTitle>Fim da simulação</CardTitle>
              <CardDescription className="text-base leading-relaxed whitespace-pre-line pt-2">
                {displayedText}
                {isTyping && <span className="animate-pulse">▌</span>}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-3">
              <Button asChild>
                <Link to="/dashboard/simulador">Voltar para o simulador</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/dashboard">Ir para o dashboard</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SimulationSessionPage;
