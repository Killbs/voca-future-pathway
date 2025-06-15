
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const MentorshipPage = () => {
  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-4">Mentorias & Comunidade</h1>
      <Card>
        <CardHeader>
          <CardTitle>Em Breve</CardTitle>
          <CardDescription>Estamos preparando uma comunidade vibrante e uma rede de mentores incríveis para você. Volte em breve!</CardDescription>
        </CardHeader>
      </Card>
    </DashboardLayout>
  );
};

export default MentorshipPage;
