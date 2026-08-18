import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { riasecQuestions, RIASEC_LIKERT_OPTIONS } from "@/data/riasecQuestions";
import { calculateRiasecResult, RiasecResult } from "@/utils/riasecCalculator";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import RiasecResults from "./RiasecResults";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowRight, PlayCircle } from "lucide-react";

/**
 * Fluxo próprio do teste RIASEC — não reaproveita `EnneagramTest.tsx` porque
 * o formato de resposta é diferente (Likert 1-5 por item, não escolha entre
 * 3 opções mapeadas a tipos diferentes). Espelha a estrutura visual do
 * Eneagrama (perguntas + barra de progresso) por consistência de UX.
 */
const RiasecTest = () => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [testFinished, setTestFinished] = useState(false);
  const [result, setResult] = useState<RiasecResult | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleAnswer = () => {
    if (!selectedOption) return;

    const newAnswers = [...answers, parseInt(selectedOption, 10)];
    setAnswers(newAnswers);
    setSelectedOption(undefined);

    if (currentQuestionIndex < riasecQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      return;
    }

    const finalResult = calculateRiasecResult(newAnswers);
    setResult(finalResult);
    setTestFinished(true);
    setSaveError(null);

    if (isAuthenticated) {
      api
        .addTestResult({
          testType: "riasec",
          algorithmVersion: "v1",
          resultPayload: finalResult,
        })
        .then(() => queryClient.invalidateQueries({ queryKey: ["test-result", "riasec"] }))
        .catch((error: unknown) => {
          console.error("Falha ao salvar o resultado do teste RIASEC.", error);
          setSaveError(
            "Não conseguimos salvar seu resultado agora. Você ainda pode ver o resultado abaixo, mas tente refazer o teste mais tarde para ele ficar salvo no seu perfil.",
          );
        });
    }
  };

  const handleRetake = () => {
    setTestStarted(true);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setTestFinished(false);
    setResult(null);
    setSaveError(null);
  };

  const progressValue = (currentQuestionIndex / riasecQuestions.length) * 100;
  const currentQuestion = riasecQuestions[currentQuestionIndex];

  if (!testStarted) {
    return (
      <div className="container mx-auto px-4 md:px-6 py-20 md:py-32 text-center animate-[fade-in-up_0.5s]">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <PlayCircle className="mx-auto h-12 w-12 text-primary mb-4" />
            <CardTitle className="text-3xl md:text-4xl font-bold">Aprofunde sua persona com o RIASEC</CardTitle>
            <CardDescription className="text-lg text-muted-foreground mt-2">
              Este teste de {riasecQuestions.length} afirmações mapeia seus interesses vocacionais em 6 dimensões
              (Realista, Investigativo, Artístico, Social, Empreendedor, Convencional) e gera um código de 3 letras
              que complementa o resultado do seu teste de Eneagrama.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Para cada afirmação, diga o quanto você concorda que ela descreve você — não existe resposta certa ou
              errada.
            </p>
          </CardContent>
          <CardFooter className="flex justify-center">
            <Button size="lg" onClick={() => setTestStarted(true)}>
              Começar o Teste RIASEC
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (testFinished && result) {
    return (
      <div>
        {saveError && (
          <p className="text-center text-sm text-destructive max-w-2xl mx-auto pt-8">{saveError}</p>
        )}
        <RiasecResults code={result.code} dimensionScores={result.dimensionScores} onRetake={handleRetake} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 flex justify-center">
      <Card className="w-full max-w-2xl animate-[fade-in-up_0.5s]">
        <CardHeader>
          <Progress value={progressValue} className="mb-4" />
          <CardTitle className="text-2xl font-bold">
            Afirmação {currentQuestionIndex + 1} de {riasecQuestions.length}
          </CardTitle>
          <CardDescription className="text-lg pt-2">{currentQuestion.text}</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup
            key={currentQuestionIndex}
            onValueChange={setSelectedOption}
            value={selectedOption}
            className="space-y-4"
          >
            {RIASEC_LIKERT_OPTIONS.map((option) => (
              <Label
                key={option.value}
                htmlFor={`riasec-option-${option.value}`}
                className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-accent has-[input:checked]:bg-primary/10 has-[input:checked]:border-primary transition-colors"
              >
                <RadioGroupItem value={option.value.toString()} id={`riasec-option-${option.value}`} />
                <span>{option.label}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleAnswer} disabled={!selectedOption} size="lg">
            {currentQuestionIndex < riasecQuestions.length - 1 ? "Próxima Afirmação" : "Ver Resultado"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default RiasecTest;
