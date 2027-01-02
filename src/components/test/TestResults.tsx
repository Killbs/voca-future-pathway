
import type { ReactNode } from "react";
import { enneagramTypes, EnneagramType } from "@/data/enneagramTypes";
import { WingResult, ENNEAGRAM_TRANSPARENCY_NOTE, ENNEAGRAM_INCONSISTENCY_NOTE } from "@/utils/enneagramCalculator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, BrainCircuit, Briefcase, Laptop, Check, Info, AlertTriangle } from "lucide-react";

/**
 * Shape normalizado que os dois consumidores (EnneagramTest.tsx, logo após
 * calcular o resultado; ProfilePage.tsx, a partir do resultado persistido em
 * `user.enneagramV2`) conseguem montar sem TestResults precisar saber de
 * onde veio o dado. `isTie`/`tiedTypeIds`/`secondaryTendencyTypeId`/`wing`
 * vêm `false`/`null`/`[]` para resultado v1 (sem essa camada) — mantém a
 * tela igual à de antes desta tarefa nesse caso.
 */
export interface EnneagramResultSummary {
  primaryTypeId: number | null;
  isTie: boolean;
  tiedTypeIds: number[] | null;
  secondaryTendencyTypeId: number | null;
  wing: WingResult | null;
  inconsistentTypeIds: number[];
}

interface TestResultsProps {
  result: EnneagramResultSummary;
  onRetake: () => void;
  /** Linha acima do nome da persona, ex.: "Ana, sua persona é". */
  greeting?: string;
  /** Como ler o resultado no momento de vida da pessoa. */
  intro?: string;
  /** Ações de continuidade, logo abaixo do título (ver TestNextSteps). */
  nextSteps?: ReactNode;
  /** Dentro da Minha Persona, que já mostra o nome da persona no topo. */
  bare?: boolean;
}

const InfoCard = ({ title, icon, items }: { title: string, icon: React.ReactNode, items: string[] }) => (
    <Card className="bg-secondary/30 h-full">
        <CardHeader className="p-3 pb-2">
            <CardTitle className="text-lg flex items-center gap-3">
                {icon}
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0">
            <ul className="space-y-2">
                {items.map((item) => (
                    <li key={item} className="flex items-start">
                        <Check className="h-4 w-4 mr-2 mt-1 text-primary shrink-0" />
                        {/* Coluna alargada (menos padding/gap ao redor) + texto 10% menor
                            pra caber palavras longas sem espaço (ex. "Empreendedorismo")
                            numa linha só. break-words fica só como rede de segurança para
                            viewports muito estreitos — não deveria disparar no uso normal. */}
                        <span className="text-muted-foreground min-w-0 break-words text-[0.9rem]">{item}</span>
                    </li>
                ))}
            </ul>
        </CardContent>
    </Card>
);

const typeName = (id: number) => enneagramTypes.find((type) => type.id === id)?.name ?? `tipo ${id}`;

/** A "asa" do Eneagrama em palavras comuns; quem conhece o teste ainda vê a sigla. */
const wingLabel = (wing: WingResult): string =>
  wing.kind === "single"
    ? `Com traços de ${typeName(wing.wingTypeId)} (${wing.dominantTypeId}w${wing.wingTypeId})`
    : `Com traços de ${typeName(wing.candidateTypeIds[0])} e ${typeName(wing.candidateTypeIds[1])}`;

const TransparencyNote = () => (
  <div className="flex items-start gap-3 bg-muted/50 border rounded-lg p-4 text-sm text-muted-foreground">
    <Info className="h-5 w-5 shrink-0 mt-0.5 text-primary" />
    <p>{ENNEAGRAM_TRANSPARENCY_NOTE}</p>
  </div>
);

const PersonaCard = ({ resultType, bare }: { resultType: EnneagramType; bare: boolean }) => (
  <>
    {!bare && <div>
      <h3 className="text-xl font-bold mb-2">Perfil Profissional</h3>
      <p className="text-muted-foreground">{resultType.description}</p>
    </div>}
    <div className="grid md:grid-cols-3 gap-3">
      <InfoCard title="Competências" icon={<BrainCircuit className="h-6 w-6 text-primary"/>} items={resultType.keyCompetencies} />
      <InfoCard title="Áreas de Afinidade" icon={<Briefcase className="h-6 w-6 text-primary"/>} items={resultType.careers} />
      <InfoCard title="Estilo de Trabalho" icon={<Laptop className="h-6 w-6 text-primary"/>} items={resultType.workStyle} />
    </div>
  </>
);

const TestResults = ({ result, onRetake, nextSteps, greeting = 'Sua persona é', intro, bare = false }: TestResultsProps) => {
  const { primaryTypeId, isTie, tiedTypeIds, secondaryTendencyTypeId, wing, inconsistentTypeIds } = result;
  const hasInconsistencyNote = inconsistentTypeIds.length > 0;

  if (isTie && tiedTypeIds && tiedTypeIds.length > 1) {
    const tiedTypes = tiedTypeIds
      .map((typeId) => enneagramTypes.find((type) => type.id === typeId))
      .filter((type): type is EnneagramType => !!type);

    return (
      <div className={bare ? undefined : "container mx-auto px-4 md:px-0 py-12 animate-[fade-in-up_0.5s]"}>
        <Card className="mx-auto overflow-hidden">
          {!bare && (
          <CardHeader className="bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-8">
            <div className="flex items-center gap-4">
              <Award className="h-16 w-16 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-medium opacity-80">{greeting}</p>
                <CardTitle className="text-3xl font-extrabold leading-tight tracking-tighter break-words">
                  Combinação entre {tiedTypes.map((t) => t.name).join(" e ")}
                </CardTitle>
              </div>
            </div>
          </CardHeader>
          )}
          <CardContent className="p-5 sm:p-8 space-y-8">
            {intro && <p className="text-lg">{intro}</p>}
            {nextSteps}
            <p className="text-muted-foreground">
              Seu teste indicou uma combinação forte entre {tiedTypes.map((t) => `${t.id} — ${t.name}`).join(" e ")}. Em
              vez de forçar um único resultado, veja como os dois se manifestam em você.
            </p>
            <div className="grid md:grid-cols-2 gap-5">
              {tiedTypes.map((resultType) => (
                <div key={resultType.id} className="space-y-6 border rounded-lg p-4">
                  <h3 className="text-2xl font-bold text-primary">{resultType.professionalTitle}</h3>
                  <PersonaCard resultType={resultType} bare={bare} />
                </div>
              ))}
            </div>
            {hasInconsistencyNote && (
              <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
                <p>{ENNEAGRAM_INCONSISTENCY_NOTE}</p>
              </div>
            )}
            <TransparencyNote />
            <div className="text-center mt-8">
              <Button variant="outline" size="lg" onClick={onRetake}>
                Refazer o teste
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const resultType = primaryTypeId != null ? enneagramTypes.find((t) => t.id === primaryTypeId) : undefined;
  if (!resultType) return null;

  const secondaryType =
    secondaryTendencyTypeId != null ? enneagramTypes.find((t) => t.id === secondaryTendencyTypeId) : undefined;

  return (
    <div className={bare ? undefined : "container mx-auto px-4 md:px-0 py-12 animate-[fade-in-up_0.5s]"}>
      <Card className={cn("mx-auto overflow-hidden", !bare && "max-w-4xl")}>
        {!bare && (
        <CardHeader className="bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-5 sm:p-8">
            <div className="flex items-center gap-4">
                <Award className="h-10 w-10 sm:h-16 sm:w-16 shrink-0" />
                <div className="min-w-0">
                    <p className="text-sm font-medium opacity-80">{greeting}</p>
                    <CardTitle className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tighter break-words">
                        {resultType.professionalTitle}
                    </CardTitle>
                </div>
            </div>
        </CardHeader>
        )}
        <CardContent className="p-5 sm:p-8 space-y-8">
          {intro && <p className="text-lg">{intro}</p>}
          {nextSteps}
          {(wing || secondaryType) && (
            <div className="flex flex-wrap gap-3 text-sm">
              {wing && (
                <span className="bg-primary/10 text-primary rounded-full px-3 py-1 font-medium">{wingLabel(wing)}</span>
              )}
              {secondaryType && (
                <span className="bg-secondary rounded-full px-3 py-1 font-medium">
                  Forte tendência ao tipo {secondaryType.id} — {secondaryType.name}
                </span>
              )}
            </div>
          )}

          <PersonaCard resultType={resultType} bare={bare} />

          {hasInconsistencyNote && (
            <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-sm">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5 text-amber-600" />
              <p>{ENNEAGRAM_INCONSISTENCY_NOTE}</p>
            </div>
          )}

          <TransparencyNote />

          <div className="text-center mt-8">
            <Button variant="outline" size="lg" onClick={onRetake}>
              Refazer o teste
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResults;
