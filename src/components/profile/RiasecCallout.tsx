import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRiasecResult } from "@/hooks/useRiasecResult";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, ArrowRight } from "lucide-react";

/**
 * Ponto de entrada para o RIASEC, "2ª etapa opcional depois do Eneagrama"
 * (decisão de produto, ver docs/architecture.md). Só aparece para quem já
 * tem resultado de Eneagrama e ainda não fez o RIASEC — não insiste se já
 * foi feito, e não aparece antes de haver uma persona base.
 */
const RiasecCallout = () => {
  const { user } = useAuth();
  const { data: riasecResult, isLoading } = useRiasecResult();

  if (!user?.enneagramResult) return null;
  if (isLoading) return null;
  if (riasecResult) return null;

  return (
    <Card className="bg-gradient-to-br from-amber-500/10 to-background border-amber-500/30">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <CardTitle className="text-lg">Aprofunde sua persona com o teste RIASEC</CardTitle>
        </div>
        <CardDescription>
          Um teste rápido (leva cerca de 10 minutos) que mapeia seus interesses vocacionais em 6 dimensões e gera um
          código de 3 letras — complementa o que o Eneagrama já te contou sobre você.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to="/dashboard/proposito/riasec">
            Fazer o teste RIASEC <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default RiasecCallout;
