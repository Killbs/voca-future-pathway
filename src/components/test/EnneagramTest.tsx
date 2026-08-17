
import { useState } from "react";
import { enneagramQuestions } from "@/data/enneagramQuestions";
import { calculateEnneagramType } from "@/utils/enneagramCalculator";
import { useAuth } from "@/hooks/useAuth";
import TestResults from "./TestResults";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowRight, PlayCircle } from "lucide-react";

const EnneagramTest = () => {
  const { isAuthenticated, saveTestResult } = useAuth();
  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [testFinished, setTestFinished] = useState(false);
  const [resultTypeId, setResultTypeId] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);

  const handleAnswer = () => {
    if (!selectedOption) return;

    const newAnswers = [...answers, parseInt(selectedOption)];
    setAnswers(newAnswers);
    setSelectedOption(undefined);

    if (currentQuestionIndex < enneagramQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      const finalTypeId = calculateEnneagramType(newAnswers);
      setResultTypeId(finalTypeId);
      setTestFinished(true);

      // Usuário anônimo em /teste continua vendo o resultado só localmente
      // (rota pública, não forçamos login) — só persiste quando autenticado.
      if (isAuthenticated) {
        saveTestResult(finalTypeId, newAnswers).catch((error) => {
          console.error("Falha ao salvar o resultado do teste vocacional.", error);
        });
      }
    }
  };

  const handleRetake = () => {
    setTestStarted(true);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setTestFinished(false);
    setResultTypeId(null);
  };
  
  const progressValue = (currentQuestionIndex / enneagramQuestions.length) * 100;
  const currentQuestion = enneagramQuestions[currentQuestionIndex];

  if (!testStarted) {
    return (
        <div className="container mx-auto px-4 md:px-6 py-20 md:py-32 text-center animate-[fade-in-up_0.5s]">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <PlayCircle className="mx-auto h-12 w-12 text-primary mb-4" />
                    <CardTitle className="text-3xl md:text-4xl font-bold">Descubra Seu Futuro</CardTitle>
                    <CardDescription className="text-lg text-muted-foreground mt-2">
                        Este teste rápido de 9 perguntas, baseado no Eneagrama, te ajudará a descobrir seu perfil vocacional e as carreiras que mais combinam com você.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">Pronto para começar sua jornada de autoconhecimento?</p>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <Button size="lg" onClick={() => setTestStarted(true)}>
                        Começar o Teste Agora
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
  }

  if (testFinished && resultTypeId) {
    return <TestResults resultTypeId={resultTypeId} onRetake={handleRetake} />;
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 flex justify-center">
      <Card className="w-full max-w-2xl animate-[fade-in-up_0.5s]">
        <CardHeader>
          <Progress value={progressValue} className="mb-4" />
          <CardTitle className="text-2xl font-bold">Pergunta {currentQuestionIndex + 1} de {enneagramQuestions.length}</CardTitle>
          <CardDescription className="text-lg pt-2">{currentQuestion.text}</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup onValueChange={setSelectedOption} value={selectedOption} className="space-y-4">
            {currentQuestion.options.map((option) => (
              <Label key={option.typeId} htmlFor={option.typeId.toString()} className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-accent has-[input:checked]:bg-primary/10 has-[input:checked]:border-primary transition-colors">
                <RadioGroupItem value={option.typeId.toString()} id={option.typeId.toString()} />
                <span>{option.text}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleAnswer} disabled={!selectedOption} size="lg">
            {currentQuestionIndex < enneagramQuestions.length - 1 ? "Próxima Pergunta" : "Ver Resultado"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default EnneagramTest;
