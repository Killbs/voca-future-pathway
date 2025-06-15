
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { Link } from "react-router-dom";

const ReportsPage = () => {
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
};

export default ReportsPage;
