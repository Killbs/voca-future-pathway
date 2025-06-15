
import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { mockPurposeQuestions } from '@/data/mockPurposeQuestions';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart, Heart, Rocket } from 'lucide-react';

const PurposeJourneyPage = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [showResults, setShowResults] = useState(false);

  const totalQuestions = mockPurposeQuestions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;
  const currentQuestion = mockPurposeQuestions[currentQuestionIndex];

  const handleAnswerSelect = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: value,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  if (showResults) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center w-full h-full">
          <Card className="w-full max-w-2xl animate-fade-in shadow-lg">
            <CardHeader className="items-center text-center">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-green-400 to-blue-500 bg-clip-text text-transparent">
                Seu Mapa de Propósito (Mock)
              </CardTitle>
              <CardDescription className="text-lg text-muted-foreground pt-2">
                Com base nas suas respostas, aqui estão alguns insights.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Heart className="h-8 w-8 text-rose-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-lg">Pilar de Propósito: Conexão Humana</h3>
                  <p className="text-muted-foreground">Você se sente motivado ao ajudar e se conectar com outras pessoas.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <Rocket className="h-8 w-8 text-orange-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-lg">Estilo de Vida Ideal: Flexível e Criativo</h3>
                  <p className="text-muted-foreground">Você prospera em ambientes que oferecem autonomia e espaço para inovação.</p>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 border rounded-lg">
                <BarChart className="h-8 w-8 text-blue-500 mt-1 shrink-0" />
                <div>
                  <h3 className="font-semibold text-lg">Carreiras Sugeridas</h3>
                  <p className="text-muted-foreground">Psicologia, Recursos Humanos, Design, Gestão de Projetos Sociais.</p>
                </div>
              </div>
               <div className="text-center pt-4">
                 <Button asChild>
                   <Link to="/dashboard/proposito">
                     <ArrowLeft className="mr-2 h-4 w-4" />
                     Voltar
                   </Link>
                 </Button>
               </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center w-full h-full">
        <Card className="w-full max-w-2xl animate-fade-in">
          <CardHeader>
            <Progress value={progress} className="mb-4" />
            <CardTitle className="text-2xl">Pergunta {currentQuestionIndex + 1}/{totalQuestions}</CardTitle>
            <CardDescription className="text-lg pt-2">{currentQuestion.question}</CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={handleAnswerSelect}
              className="space-y-4"
            >
              {currentQuestion.options.map((option) => (
                <div key={option.id} className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent has-[[data-state=checked]]:bg-accent">
                  <RadioGroupItem value={option.id} id={`q${currentQuestion.id}-o${option.id}`} />
                  <Label htmlFor={`q${currentQuestion.id}-o${option.id}`} className="flex-1 cursor-pointer">{option.text}</Label>
                </div>
              ))}
            </RadioGroup>
            <div className="mt-8 flex justify-end">
              <Button onClick={handleNext} disabled={!answers[currentQuestion.id]}>
                {currentQuestionIndex < totalQuestions - 1 ? 'Próxima' : 'Ver Resultado'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PurposeJourneyPage;
