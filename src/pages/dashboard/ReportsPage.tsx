
import ComingSoonButton from "@/components/common/ComingSoonButton";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Lock, FileDown } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { enneagramTypes } from "@/data/enneagramTypes";
import ExecutiveSummarySection from "@/components/reports/ExecutiveSummarySection";
import PersonalProfileSection from "@/components/reports/PersonalProfileSection";
import CareerOptionsSection from "@/components/reports/CareerOptionsSection";
import MarketTab from "@/components/reports/MarketTab";
import EducationTab from "@/components/reports/EducationTab";

const ReportsPage = () => {
  const { user } = useAuth();
  const persona = user?.enneagramResult ? enneagramTypes.find(type => type.id === user.enneagramResult.id) : null;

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
                            <Link to="/dashboard/teste">Fazer meu teste gratuito</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
     )
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6">
        <header className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Relatório de Carreira</h1>
              <p className="text-muted-foreground mt-1">Seu mapa de desenvolvimento profissional, {user?.name}.</p>
            </div>
            <ComingSoonButton className="min-h-[44px] shrink-0"><FileDown className="mr-2 h-4 w-4" /> Baixar PDF</ComingSoonButton>
          </div>
        </header>

        <ExecutiveSummarySection persona={persona} />

        <Tabs defaultValue="perfil" className="w-full">
          <TabsList className="w-full h-auto flex-wrap justify-start gap-1 sm:inline-flex">
            <TabsTrigger value="perfil" className="min-h-[44px] px-4">Perfil completo</TabsTrigger>
            <TabsTrigger value="carreiras" className="min-h-[44px] px-4">Carreiras</TabsTrigger>
            <TabsTrigger value="mercado" className="min-h-[44px] px-4">Mercado</TabsTrigger>
            <TabsTrigger value="formacao" className="min-h-[44px] px-4">Formação</TabsTrigger>
          </TabsList>

          <TabsContent value="perfil">
            <Card>
              <CardContent className="p-6">
                <PersonalProfileSection persona={persona} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="carreiras">
            <CareerOptionsSection persona={persona} />
          </TabsContent>

          <TabsContent value="mercado">
            <Card>
              <CardContent className="p-6">
                <MarketTab persona={persona} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="formacao">
            <Card>
              <CardContent className="p-6">
                <EducationTab persona={persona} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ReportsPage;
