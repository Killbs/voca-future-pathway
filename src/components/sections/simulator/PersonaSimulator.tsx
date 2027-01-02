
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ProfessionCards, { isAvailable, professionsData } from "./ProfessionCards";
import ExpectationForm from "./ExpectationForm";
import { scrollToSection } from "@/lib/scrollToSection";
import { useMemo } from "react";
import { BrainCircuit } from "lucide-react";

const PersonaSimulator = () => {
  const { user } = useAuth();

  const recommendedProfessions = useMemo(() => {
    if (!user?.enneagramResult?.careers) return [];

    const userCareers = user.enneagramResult.careers.map(c => c.toLowerCase());

    return professionsData.filter(profession =>
      profession.tags.some(tag => {
        const lowerCaseTag = tag.toLowerCase();
        return userCareers.some(userCareer => userCareer.includes(lowerCaseTag) || lowerCaseTag.includes(userCareer));
      })
    );
  }, [user]);

  if (!user?.enneagramResult) {
    return (
      <Card className="text-center max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>Descubra sua Persona Profissional</CardTitle>
          <CardDescription>
            Para receber recomendações personalizadas, primeiro você precisa completar nosso teste vocacional.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link to="/dashboard/teste">Fazer meu teste gratuito</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const hasAvailableRecommendation = recommendedProfessions.some(isAvailable);

  return (
    <div className="space-y-16">
      <div className="space-y-6">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <BrainCircuit className="h-6 w-6 text-primary" />
                Seu Perfil: {user.enneagramResult.name} — {user.enneagramResult.professionalTitle}
              </CardTitle>
              <CardDescription>{user.enneagramResult.description}</CardDescription>
          </CardHeader>
        </Card>
        {!hasAvailableRecommendation && (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Já dá para experimentar uma carreira</CardTitle>
              <CardDescription>
                As simulações recomendadas para o seu perfil ainda estão em preparação. Enquanto isso, viva um dia em uma das disponíveis.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => scrollToSection("todas-simulacoes")}>Ver simulações disponíveis</Button>
            </CardContent>
          </Card>
        )}
        <ProfessionCards
          professions={recommendedProfessions}
          title="Simulações Recomendadas para Você"
          description={
            <>
              Com base no seu perfil de <strong>{user.enneagramResult.name}</strong>, estas carreiras têm alto potencial de compatibilidade.
            </>
          }
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-1">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Simulador Sob Medida</h2>
            <p className="text-muted-foreground text-lg">
                Use nossa IA para criar uma experiência profissional única baseada nas suas próprias ideias e aspirações.
            </p>
        </div>
        <div className="lg:col-span-2">
            <ExpectationForm />
        </div>
      </div>
      
      <div className="bg-primary/5 py-20 md:py-24 rounded-lg">
        <ProfessionCards 
            id="todas-simulacoes"
            title="Explore Todas as Simulações" 
            description="Sinta-se à vontade para explorar qualquer carreira, mesmo que não seja uma recomendação direta do seu perfil."
        />
      </div>
    </div>
  );
};

export default PersonaSimulator;
