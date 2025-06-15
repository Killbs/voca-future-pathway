
import { enneagramTypes, EnneagramType } from "@/data/enneagramTypes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, BrainCircuit, Briefcase, Laptop, Check } from "lucide-react";

interface TestResultsProps {
  resultTypeId: number;
  onRetake: () => void;
}

const InfoCard = ({ title, icon, items }: { title: string, icon: React.ReactNode, items: string[] }) => (
    <Card className="bg-secondary/30 h-full">
        <CardHeader>
            <CardTitle className="text-lg flex items-center gap-3">
                {icon}
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent>
            <ul className="space-y-2">
                {items.map((item) => (
                    <li key={item} className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-1 text-primary shrink-0" />
                        <span className="text-muted-foreground">{item}</span>
                    </li>
                ))}
            </ul>
        </CardContent>
    </Card>
);

const TestResults = ({ resultTypeId, onRetake }: TestResultsProps) => {
  const resultType = enneagramTypes.find(t => t.id === resultTypeId) as EnneagramType;

  return (
    <div className="container mx-auto px-4 md:px-0 py-12 animate-[fade-in-up_0.5s]">
      <Card className="max-w-4xl mx-auto overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-8">
            <div className="flex items-center gap-4">
                <Award className="h-16 w-16" />
                <div>
                    <p className="text-sm font-medium opacity-80">Sua Persona Profissional</p>
                    <CardTitle className="text-4xl font-extrabold tracking-tighter">
                        {resultType.professionalTitle}
                    </CardTitle>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div>
            <h3 className="text-xl font-bold mb-2">Perfil Profissional</h3>
            <p className="text-muted-foreground">{resultType.description}</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
             <InfoCard title="Competências" icon={<BrainCircuit className="h-6 w-6 text-primary"/>} items={resultType.keyCompetencies} />
             <InfoCard title="Áreas de Afinidade" icon={<Briefcase className="h-6 w-6 text-primary"/>} items={resultType.careers} />
             <InfoCard title="Estilo de Trabalho" icon={<Laptop className="h-6 w-6 text-primary"/>} items={resultType.workStyle} />
          </div>
          
          <div className="text-center mt-8">
            <Button variant="outline" size="lg" onClick={onRetake}>
              Recalcular minha persona
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResults;
