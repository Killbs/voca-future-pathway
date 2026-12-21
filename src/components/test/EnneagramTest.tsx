
import { useState } from "react";
import { enneagramTestSequence } from "@/data/enneagramTestSequence";
import { ENNEAGRAM_LIKERT_LABELS } from "@/data/enneagramReverseItems";
import { calculateEnneagramV2Result, EnneagramV2Result } from "@/utils/enneagramCalculator";
import { useAuth } from "@/hooks/useAuth";
import type { CreateTestResultPayload } from "@/lib/api";
import { savePendingTestResult } from "@/lib/pendingTestResult";
import { toast } from "sonner";
import TestNextSteps from "./TestNextSteps";
import TestResults from "./TestResults";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ArrowRight, PlayCircle } from "lucide-react";

const TOTAL_ITEMS = enneagramTestSequence.length;

const EnneagramTest = () => {
  const { isAuthenticated, saveTestResult } = useAuth();
  const [testStarted, setTestStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [forcedChoiceAnswers, setForcedChoiceAnswers] = useState<number[]>([]);
  const [reverseAnswers, setReverseAnswers] = useState<Record<string, number>>({});
  const [testFinished, setTestFinished] = useState(false);
  const [result, setResult] = useState<EnneagramV2Result | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(undefined);

  const currentItem = enneagramTestSequence[currentIndex];

  const handleAnswer = () => {
    if (!selectedOption) return;

    const newForcedChoiceAnswers =
      currentItem.kind === "forced-choice" ? [...forcedChoiceAnswers, parseInt(selectedOption, 10)] : forcedChoiceAnswers;
    const newReverseAnswers =
      currentItem.kind === "reverse"
        ? { ...reverseAnswers, [currentItem.item.id]: parseInt(selectedOption, 10) }
        : reverseAnswers;

    setForcedChoiceAnswers(newForcedChoiceAnswers);
    setReverseAnswers(newReverseAnswers);
    setSelectedOption(undefined);

    if (currentIndex < TOTAL_ITEMS - 1) {
      setCurrentIndex(currentIndex + 1);
      return;
    }

    const finalResult = calculateEnneagramV2Result(newForcedChoiceAnswers, newReverseAnswers);
    setResult(finalResult);
    setTestFinished(true);

    window.scrollTo({ top: 0, behavior: "instant" });

    const payload: CreateTestResultPayload = {
      algorithmVersion: "v2",
      resultTypeId: finalResult.dominantTypeId ?? undefined,
      answers: newForcedChoiceAnswers,
      resultPayload: {
        wing: finalResult.wing,
        secondaryTendency: finalResult.secondaryTendencyTypeId,
        isTie: finalResult.isTie,
        tiedTypeIds: finalResult.tiedTypeIds,
        inconsistentTypeIds: finalResult.inconsistentTypeIds,
      },
    };

    // Visitante vê o resultado sem precisar de login; ele fica guardado na aba
    // e é anexado à conta no primeiro acesso (ver AuthContext).
    if (!isAuthenticated) {
      savePendingTestResult(payload);
      return;
    }
    saveTestResult(payload).catch((error) => {
      console.error("Falha ao salvar o resultado do teste vocacional.", error);
      toast.error("Não foi possível salvar seu resultado. Tente refazer o teste.");
    });
  };

  const handleRetake = () => {
    setTestStarted(true);
    setCurrentIndex(0);
    setForcedChoiceAnswers([]);
    setReverseAnswers({});
    setTestFinished(false);
    setResult(null);
    setSelectedOption(undefined);
  };

  const progressValue = (currentIndex / TOTAL_ITEMS) * 100;

  if (!testStarted) {
    return (
        <div className="container mx-auto px-4 md:px-6 py-20 md:py-32 text-center animate-[fade-in-up_0.5s]">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <PlayCircle className="mx-auto h-12 w-12 text-primary mb-4" />
                    <CardTitle className="text-3xl md:text-4xl font-bold">Descubra Seu Futuro</CardTitle>
                    <CardDescription className="text-lg text-muted-foreground mt-2">
                        Este teste, baseado no Eneagrama, combina 12 perguntas de escolha e 9 afirmações rápidas para te ajudar a descobrir seu perfil vocacional e as carreiras que mais combinam com você.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">São 21 respostas rápidas, no seu ritmo. Você vê o resultado sem criar conta.</p>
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

  if (testFinished && result) {
    return (
      <TestResults
        result={{
          primaryTypeId: result.dominantTypeId,
          isTie: result.isTie,
          tiedTypeIds: result.tiedTypeIds,
          secondaryTendencyTypeId: result.secondaryTendencyTypeId,
          wing: result.wing,
          inconsistentTypeIds: result.inconsistentTypeIds,
        }}
        onRetake={handleRetake}
        nextSteps={<TestNextSteps isAuthenticated={isAuthenticated} />}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 md:py-20 flex justify-center">
      <Card className="w-full max-w-2xl animate-[fade-in-up_0.5s]">
        <CardHeader>
          <Progress value={progressValue} className="mb-4" />
          <CardTitle className="text-2xl font-bold">Pergunta {currentIndex + 1} de {TOTAL_ITEMS}</CardTitle>
          <CardDescription className="text-lg pt-2">
            {currentItem.kind === "forced-choice" ? currentItem.question.text : currentItem.item.statement}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentItem.kind === "forced-choice" ? (
            <RadioGroup key={currentIndex} onValueChange={setSelectedOption} value={selectedOption} className="space-y-4">
              {currentItem.question.options.map((option) => (
                <Label key={option.typeId} htmlFor={option.typeId.toString()} className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-accent has-[input:checked]:bg-primary/10 has-[input:checked]:border-primary transition-colors">
                  <RadioGroupItem value={option.typeId.toString()} id={option.typeId.toString()} />
                  <span>{option.text}</span>
                </Label>
              ))}
            </RadioGroup>
          ) : (
            <RadioGroup key={currentIndex} onValueChange={setSelectedOption} value={selectedOption} className="space-y-4">
              {ENNEAGRAM_LIKERT_LABELS.map((label, likertIndex) => {
                const value = (likertIndex + 1).toString();
                return (
                  <Label key={value} htmlFor={`likert-${value}`} className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-accent has-[input:checked]:bg-primary/10 has-[input:checked]:border-primary transition-colors">
                    <RadioGroupItem value={value} id={`likert-${value}`} />
                    <span>{label}</span>
                  </Label>
                );
              })}
            </RadioGroup>
          )}
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={handleAnswer} disabled={!selectedOption} size="lg">
            {currentIndex < TOTAL_ITEMS - 1 ? "Próxima Pergunta" : "Ver Resultado"}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

export default EnneagramTest;
