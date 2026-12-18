import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { AlertTriangle, Loader2, PartyPopper } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { api, ApiError, SceneDto } from '@/lib/api';
import { useTypewriter } from '@/hooks/useTypewriter';
import { professionsData } from '@/components/sections/simulator/ProfessionCards';
import { isDemoMode } from '@/demo/demoMode';

/**
 * Simulador de Carreira (IA) — 5 profissões cobertas neste corte
 * (docs/backlog.md, backend/src/simulator/story-beats/), sempre iniciada
 * no backend (`POST /simulator/sessions`, `professionKey` validado contra
 * uma allowlist fechada no servidor — nunca texto livre interpretado).
 * Rota atrás de `ProtectedRoute` + `RequiresGuardianConsent` (ver
 * src/App.tsx), então esta página nunca é alcançada por usuário deslogado
 * ou menor sem consentimento do responsável confirmado.
 *
 * Sem sessionId na URL: inicia uma sessão nova e troca a URL (replace) pra
 * incluir o id devolvido — assim um F5 no meio da simulação recarrega o
 * estado via GET /simulator/sessions/:id em vez de começar tudo de novo.
 *
 * Cabeçalho/ícone: resolvidos a partir de `professionsData`
 * (`ProfessionCards.tsx`), casando por `simulationRoute` — não duplica um
 * segundo catálogo de nomes de profissão no front. `professionKey` que não
 * bate com nenhuma entrada conhecida (usuário digitando URL à mão)
 * redireciona pra `/dashboard/simulador` em vez de quebrar a tela.
 */
const SimulationSessionPage = () => {
  const { professionKey: professionKeyParam, sessionId: sessionIdParam } = useParams<{
    professionKey?: string;
    sessionId?: string;
  }>();
  const navigate = useNavigate();

  const profession = professionsData.find(
    (p) => p.simulationRoute === `/dashboard/simulador/${professionKeyParam}`,
  );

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
    if (!professionKeyParam) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.startSimulation(professionKeyParam);
      setSessionId(result.sessionId);
      setScene(result.scene);
      skipNextParamEffect.current = true;
      navigate(`/dashboard/simulador/${professionKeyParam}/${result.sessionId}`, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível iniciar a simulação agora. Verifique sua conexão e tente novamente.',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate, professionKeyParam]);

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

  // `professionKey` que não bate com nenhuma entrada conhecida de
  // `professionsData` (ex.: usuário digitando a URL à mão) — redireciona
  // pra `/dashboard/simulador` em vez de tentar iniciar/carregar uma
  // simulação com profissão desconhecida.
  useEffect(() => {
    if (!profession) {
      navigate('/dashboard/simulador', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profession]);

  useEffect(() => {
    if (!profession) return;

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
  }, [sessionIdParam, profession]);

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

  // Redirect em andamento (professionKey desconhecido) — ver effect acima;
  // evita renderizar a tela com cabeçalho/estado indefinidos por um frame.
  if (!profession) return null;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-3xl mx-auto">
        <div className="flex items-center gap-4 animate-fade-in">
          <div className="bg-muted p-3 rounded-lg">{profession.icon}</div>
          <div>
            <h1 className="text-2xl font-bold">{profession.title}</h1>
            <p className="text-muted-foreground">
              {isDemoMode
                ? 'Roteiro de demonstração (na versão completa, a cena é gerada por IA) — suas escolhas moldam o dia.'
                : 'Simulação gerada por IA — suas escolhas moldam o dia.'}
            </p>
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
