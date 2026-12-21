import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Users } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const PLANNED = [
  { icon: Sparkles, title: "Mentorias", description: "Você escolhe um profissional da área que te interessa e agenda uma conversa on-line." },
  { icon: Users, title: "Comunidades", description: "Grupos por área para trocar experiências e tirar dúvidas com quem está no mesmo momento." },
];

/** Sem mentores nem comunidades de exemplo: só listar pessoas e grupos reais, com autorização. */
const MentorshipPage = () => (
  <DashboardLayout>
    <div className="max-w-4xl space-y-8">
      <div>
        <Badge variant="secondary" className="mb-3">Em breve</Badge>
        <h1 className="text-3xl font-bold tracking-tight">Mentorias & Comunidade</h1>
        <p className="mt-2 text-muted-foreground">Ainda estamos montando esta área. Isto é o que você vai encontrar aqui.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {PLANNED.map(({ icon: Icon, title, description }) => (
          <Card key={title}>
            <CardHeader>
              <Icon className="mb-2 h-7 w-7 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription className="text-base">{description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Enquanto isso, viva a profissão por dentro</CardTitle>
          <CardDescription className="text-base">Experimente um dia de trabalho e veja do que você gosta antes de conversar com alguém da área.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="min-h-11"><Link to="/dashboard/simulador">Abrir o simulador <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </CardContent>
      </Card>
    </div>
  </DashboardLayout>
);

export default MentorshipPage;
