
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, HashRouter, Navigate, Route, Routes, useSearchParams } from "react-router-dom";
import { isDemoMode } from "./demo/demoMode";
import DemoBanner from "./demo/DemoBanner";
import ScrollManager from "./components/layout/ScrollManager";

// Build demo é estático (sem servidor para reescrever rotas) — usa HashRouter.
const Router = isDemoMode ? HashRouter : BrowserRouter;
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import BenefitsPage from "./pages/BenefitsPage";
import HowItWorksPage from "./pages/HowItWorksPage";
import PricingPage from "./pages/PricingPage";
import FAQPage from "./pages/FAQPage";
import TestePage from "./pages/TestePage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import TermsPlaceholderPage from "./pages/TermsPlaceholderPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import PlannedPage from "./pages/dashboard/PlannedPage";
import CareersPage from "./pages/dashboard/CareersPage";
import ValuesPage from "./pages/dashboard/ValuesPage";
import MomentPage from "./pages/dashboard/MomentPage";
import SchoolPage from "./pages/dashboard/SchoolPage";
import AccessibilityEffects from "./components/settings/AccessibilityEffects";
import CareerPage from "./pages/dashboard/CareerPage";
import ProfilePage from "./pages/dashboard/ProfilePage";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RequiresGuardianConsent from "./components/auth/RequiresGuardianConsent";
import GuardianConsentPage from "./pages/GuardianConsentPage";
import ReportsPage from "./pages/dashboard/ReportsPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import CareerSimulatorPage from "./pages/CareerSimulatorPage";
import SimulatorPage from "./pages/dashboard/SimulatorPage";
import SimulationSessionPage from "./pages/dashboard/SimulationSessionPage";
import WorkdayPage from "./pages/dashboard/WorkdayPage";
import CasePage from "./pages/dashboard/CasePage";
import DashboardTestPage from "./pages/dashboard/DashboardTestPage";
import PurposePage from "./pages/PurposePage";
import RiasecTestPage from "./pages/dashboard/RiasecTestPage";
import { findCareer } from "./features/portrait/careers";
import { careerUrl } from "./features/portrait/suggest";
import { ThemeProvider } from "./components/theme-provider";

const queryClient = new QueryClient();

/** Links antigos da Visão de Futuro levam à página da carreira. */
const OldFuturePage = () => {
  const key = useSearchParams()[0].get("profession");
  return <Navigate to={findCareer(key ?? undefined) ? careerUrl(key!) : "/dashboard/carreiras"} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <AccessibilityEffects />
          <Router>
            <ScrollManager />
            {isDemoMode && <DemoBanner />}
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<SignupPage />} />
              <Route path="/termos" element={<TermsPlaceholderPage />} />
              <Route path="/consentimento-responsavel" element={<GuardianConsentPage />} />
              <Route path="/beneficios" element={<BenefitsPage />} />
              <Route path="/como-funciona" element={<HowItWorksPage />} />
              <Route path="/planos" element={<PricingPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/teste" element={<TestePage />} />
              <Route
                path="/simulador"
                element={
                  <RequiresGuardianConsent>
                    <CareerSimulatorPage />
                  </RequiresGuardianConsent>
                }
              />
              <Route path="/proposito" element={<PurposePage />} />
              
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/dashboard/carreiras" element={<ProtectedRoute><CareersPage /></ProtectedRoute>} />
              <Route path="/dashboard/valores" element={<ProtectedRoute><ValuesPage /></ProtectedRoute>} />
              <Route path="/dashboard/momento" element={<ProtectedRoute><MomentPage /></ProtectedRoute>} />
              <Route path="/dashboard/escola" element={<ProtectedRoute><SchoolPage /></ProtectedRoute>} />
              <Route path="/dashboard/vagas" element={<ProtectedRoute><PlannedPage area="vagas" /></ProtectedRoute>} />
              <Route path="/dashboard/mentorias" element={<ProtectedRoute><PlannedPage area="mentorias" /></ProtectedRoute>} />
              {/* Endereços antigos: o conteúdo mudou de lugar. */}
              <Route path="/dashboard/futuro" element={<OldFuturePage />} />
              {[["proposito", "valores"], ["proposito/jornada", "valores"], ["trilhas", "carreiras"]].map(([from, to]) => (
                <Route key={from} path={`/dashboard/${from}`} element={<Navigate to={`/dashboard/${to}`} replace />} />
              ))}
              <Route path="/dashboard/carreiras/:key" element={<ProtectedRoute><CareerPage /></ProtectedRoute>} />
              <Route path="/dashboard/perfil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              {/*
                RIASEC (Holland Code) — 2ª etapa opcional "aprofunde sua
                persona" depois do Eneagrama (docs/architecture.md,
                "Generalização de test_results"). Sem RequiresGuardianConsent:
                teste vocacional continua liberado para menor sem consentimento
                do responsável (só o simulador é
                bloqueados — ver "Gating de features para menor").
              */}
              <Route path="/dashboard/proposito/riasec" element={<ProtectedRoute><RiasecTestPage /></ProtectedRoute>} />
              <Route path="/dashboard/relatorios" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
              <Route path="/dashboard/configuracoes" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/dashboard/teste" element={<ProtectedRoute><DashboardTestPage /></ProtectedRoute>} />
              <Route
                path="/dashboard/simulador"
                element={
                  <ProtectedRoute>
                    <RequiresGuardianConsent>
                      <SimulatorPage />
                    </RequiresGuardianConsent>
                  </ProtectedRoute>
                }
              />
              {/*
                Simulador de Carreira (IA) — 5 profissões cobertas neste
                corte (docs/backlog.md, backend/src/simulator/story-beats/).
                `professionKey` na URL identifica qual delas (validado no
                backend contra a allowlist fechada de PROFESSION_STORIES —
                nunca texto livre). Rota com e sem sessionId: sem id inicia
                sessão nova (POST /simulator/sessions) e troca a URL via
                `replace`; com id, recarrega o estado via
                GET /simulator/sessions/:id (F5 no meio da simulação).
              */}
              {/* Piloto "Mesa de trabalho" — rota estática vence a de :sessionId abaixo. */}
              <Route
                path="/dashboard/simulador/hr_manager/mesa"
                element={
                  <ProtectedRoute>
                    <RequiresGuardianConsent>
                      <WorkdayPage />
                    </RequiresGuardianConsent>
                  </ProtectedRoute>
                }
              />
              {/* Casos no mesmo formato, escritos como dados em `features/cases`. */}
              <Route
                path="/dashboard/simulador/:caseKey/mesa"
                element={
                  <ProtectedRoute>
                    <RequiresGuardianConsent>
                      <CasePage />
                    </RequiresGuardianConsent>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/simulador/:professionKey/:sessionId?"
                element={
                  <ProtectedRoute>
                    <RequiresGuardianConsent>
                      <SimulationSessionPage />
                    </RequiresGuardianConsent>
                  </ProtectedRoute>
                }
              />
              
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
            {/* espaço para a faixa fixa do demo não cobrir o fim das páginas */}
            {isDemoMode && <div className="h-12" aria-hidden="true" />}
          </Router>
        </AuthProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
