import { RiasecDimension, RIASEC_DIMENSION_ORDER, getRiasecDimension } from "@/data/riasecTypes";
import { RiasecDimensionScores } from "@/utils/riasecCalculator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Award, Check, X } from "lucide-react";

interface RiasecResultsProps {
  code: string;
  dimensionScores: RiasecDimensionScores;
  onRetake: () => void;
}

const DimensionCard = ({ id }: { id: RiasecDimension }) => {
  const dimension = getRiasecDimension(id);

  return (
    <Card className="bg-secondary/30 h-full">
      <CardHeader>
        <CardTitle className="text-lg">{dimension.shortLabel}</CardTitle>
        <CardDescription>{dimension.description}</CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 gap-4">
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            <Check className="h-4 w-4 text-primary" /> Tende a gostar
          </p>
          <ul className="space-y-1">
            {dimension.likes.map((item) => (
              <li key={item} className="text-sm text-muted-foreground">
                • {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold mb-2 flex items-center gap-1">
            <X className="h-4 w-4 text-muted-foreground" /> Tende a evitar
          </p>
          <ul className="space-y-1">
            {dimension.dislikes.map((item) => (
              <li key={item} className="text-sm text-muted-foreground">
                • {item}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

const RiasecResults = ({ code, dimensionScores, onRetake }: RiasecResultsProps) => {
  const codeLetters = code.split("") as RiasecDimension[];
  const otherDimensions = RIASEC_DIMENSION_ORDER.filter((d) => !codeLetters.includes(d));

  return (
    <div className="container mx-auto px-4 md:px-0 py-12 animate-[fade-in-up_0.5s]">
      <Card className="max-w-4xl mx-auto overflow-hidden">
        <CardHeader className="bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-8">
          <div className="flex items-center gap-4">
            <Award className="h-16 w-16" />
            <div>
              <p className="text-sm font-medium opacity-80">Seu Código RIASEC</p>
              <CardTitle className="text-5xl font-extrabold tracking-tighter">{code}</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div>
            <h3 className="text-xl font-bold mb-2">O que o seu código significa</h3>
            <p className="text-muted-foreground">
              Seu código combina as 3 dimensões de interesse vocacional (dos 6 do modelo RIASEC / Holland Code) em
              que você pontuou mais alto, da mais para a menos dominante. Ele descreve seus interesses — não é uma
              lista de profissões prontas, mas ajuda a entender o tipo de atividade que tende a te dar mais energia.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-1">
            {codeLetters.map((id) => (
              <DimensionCard key={id} id={id} />
            ))}
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Todas as suas dimensões</h3>
            <div className="space-y-3">
              {RIASEC_DIMENSION_ORDER.map((id) => {
                const dimension = getRiasecDimension(id);
                const isInCode = codeLetters.includes(id);
                return (
                  <div key={id} className="flex items-center gap-3">
                    <span className="w-40 shrink-0 text-sm font-medium flex items-center gap-2">
                      {dimension.shortLabel}
                      {isInCode && (
                        <Badge variant="default" className="text-[10px] px-1.5 py-0">
                          no seu código
                        </Badge>
                      )}
                    </span>
                    <Progress value={dimensionScores[id]} className="flex-1" />
                    <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">
                      {dimensionScores[id]}
                    </span>
                  </div>
                );
              })}
            </div>
            {otherDimensions.length > 0 && (
              <p className="text-sm text-muted-foreground mt-4">
                As demais dimensões ({otherDimensions.map((d) => getRiasecDimension(d).name).join(", ")}) pontuaram
                mais baixo — isso não significa que não tenham nenhuma relação com você, só que são menos dominantes
                no seu perfil de interesses atual.
              </p>
            )}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" size="lg" onClick={onRetake}>
              Refazer o teste RIASEC
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RiasecResults;
