
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const OpportunitiesPage = () => {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-4">Vagas & Oportunidades</h1>
      <Card>
        <CardHeader>
          <CardTitle>Em Breve</CardTitle>
          <CardDescription>Nosso motor de busca de vagas está sendo calibrado para encontrar as melhores oportunidades para seu perfil. Fique de olho!</CardDescription>
        </CardHeader>
      </Card>
    </DashboardLayout>
  );
};

export default OpportunitiesPage;
