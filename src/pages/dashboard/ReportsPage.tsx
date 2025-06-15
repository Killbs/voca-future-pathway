
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, FileDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { enneagramTypes } from "@/data/enneagramTypes";
import PersonalProfileSection from "@/components/reports/PersonalProfileSection";
import CareerOptionsSection from "@/components/reports/CareerOptionsSection";
import MarketAnalysisSection from "@/components/reports/MarketAnalysisSection";
import EducationPathsSection from "@/components/reports/EducationPathsSection";
import ProfessionFutureSection from "@/components/reports/ProfessionFutureSection";

const ReportsPage = () => {
  const { user } = useAuth();
  // Simulação de resultado para o usuário atual para fins de desenvolvimento
  const mockUser = {
      ...user,
      enneagramResult: { id: 5 } // Forçando o perfil "O Investigador"
  };
  const persona = mockUser?.enneagramResult ? enneagramTypes.find(type => type.id === mockUser.enneagramResult.id) : null;

  // Por enquanto, vamos assumir que o usuário é premium.
  const isPremium = true; 

  if (!isPremium) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-4">Relatórios (Premium)</h1>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Lock className="text-primary" /> Funcionalidade Premium</CardTitle>
            <CardDescription>Desbloqueie relatórios detalhados para aprofundar seu autoconhecimento e planejamento de carreira.</CardDescription>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground mb-4">Assine o plano Premium para ter acesso a análises completas, comparações de perfil e muito mais.</p>
              <Button asChild>
                  <Link to="/planos">Ver planos</Link>
              </Button>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  if (!persona) {
     return (
        <DashboardLayout>
            <h1 className="text-2xl font-bold mb-4">Relatório de Perfil</h1>
             <div className="flex items-center justify-center h-full">
                <Card className="w-full max-w-lg text-center">
                     <CardHeader>
                        <CardTitle>Nenhum resultado encontrado</CardTitle>
                        <CardDescription>Para gerar seu relatório, primeiro você precisa completar o teste vocacional.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="mb-4">Faça o teste para descobrir seu perfil e ver seu relatório de carreira personalizado.</p>
                        <Button asChild>
                            <Link to="/teste">Fazer meu teste gratuito</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
     )
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <header className="space-y-2">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Relatório de Carreira</h1>
              <p className="text-muted-foreground mt-1">Seu mapa de desenvolvimento profissional, {user?.name}.</p>
            </div>
            <Button variant="outline"><FileDown className="mr-2"/> Baixar PDF</Button>
          </div>
        </header>

        <div className="space-y-6">
            <PersonalProfileSection persona={persona} />
            <CareerOptionsSection persona={persona} />
            <MarketAnalysisSection persona={persona} />
            <EducationPathsSection persona={persona} />
            <ProfessionFutureSection persona={persona} />
        </div>

      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;
