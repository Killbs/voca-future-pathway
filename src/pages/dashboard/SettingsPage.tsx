
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const SettingsPage = () => {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-4">Configurações</h1>
      <Card>
        <CardHeader>
          <CardTitle>Em Breve</CardTitle>
          <CardDescription>A área de configurações está em desenvolvimento. Logo você poderá personalizar sua experiência aqui.</CardDescription>
        </CardHeader>
      </Card>
    </DashboardLayout>
  );
};

export default SettingsPage;
