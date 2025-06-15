
import { enneagramTypes, EnneagramType } from "@/data/enneagramTypes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Briefcase, Heart, Shield, Award, Sparkles } from "lucide-react";

interface TestResultsProps {
  resultTypeId: number;
  onRetake: () => void;
}

const TestResults = ({ resultTypeId, onRetake }: TestResultsProps) => {
  const resultType = enneagramTypes.find(t => t.id === resultTypeId) as EnneagramType;

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 animate-[fade-in-up_0.5s]">
      <Card className="max-w-3xl mx-auto">
        <CardHeader className="text-center">
          <Award className="mx-auto h-12 w-12 text-primary" />
          <p className="text-sm font-medium text-primary">Seu Perfil Profissional</p>
          <CardTitle className="text-4xl font-extrabold tracking-tighter">
            Você é {resultType.name}!
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            {resultType.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4 text-center">
            <div className="bg-secondary/30 p-4 rounded-lg">
              <Heart className="mx-auto h-6 w-6 mb-2 text-primary" />
              <h4 className="font-semibold">Principal Motivação</h4>
              <p className="text-sm text-muted-foreground">{resultType.motivation}</p>
            </div>
            <div className="bg-secondary/30 p-4 rounded-lg">
              <Shield className="mx-auto h-6 w-6 mb-2 text-destructive" />
              <h4 className="font-semibold">Principal Medo</h4>
              <p className="text-sm text-muted-foreground">{resultType.fear}</p>
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              Carreiras com maior afinidade:
            </h3>
            <ul className="space-y-2">
              {resultType.careers.map((career) => (
                <li key={career} className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                  <span className="text-muted-foreground">{career}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t pt-6 text-center">
             <h3 className="text-xl font-bold mb-2 flex items-center gap-2 justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
              Desbloqueie seu Potencial Completo!
            </h3>
            <p className="text-muted-foreground mb-4">Gostou do resultado? Nossos planos pagos oferecem um relatório de 30 páginas, trilhas de estudo personalizadas e acesso a mentores.</p>
            <Button size="lg">Conhecer Planos</Button>
          </div>
           <div className="text-center mt-8">
            <Button variant="outline" onClick={onRetake}>
              Fazer o teste novamente
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResults;
