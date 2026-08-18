import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useRiasecResult } from "@/hooks/useRiasecResult";
import RiasecTest from "@/components/test/RiasecTest";
import RiasecResults from "@/components/test/RiasecResults";
import { RiasecDimensionScores } from "@/utils/riasecCalculator";
import { Loader2 } from "lucide-react";

interface RiasecResultPayload {
  code: string;
  dimensionScores: RiasecDimensionScores;
}

function isRiasecResultPayload(value: unknown): value is RiasecResultPayload {
  return (
    !!value &&
    typeof value === "object" &&
    typeof (value as RiasecResultPayload).code === "string" &&
    typeof (value as RiasecResultPayload).dimensionScores === "object"
  );
}

/**
 * `/dashboard/proposito/riasec` — 2ª etapa opcional depois do Eneagrama (ver
 * docs/architecture.md, "Generalização de test_results"). Se o usuário já
 * tem um resultado (`GET /me/test-result?testType=riasec`), mostra o
 * resultado direto em vez de insistir no teste de novo.
 */
const RiasecTestPage = () => {
  const { data: riasecResult, isLoading } = useRiasecResult();
  const [forceRetake, setForceRetake] = useState(false);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const payload = riasecResult?.resultPayload;

  if (!forceRetake && isRiasecResultPayload(payload)) {
    return (
      <DashboardLayout>
        <RiasecResults
          code={payload.code}
          dimensionScores={payload.dimensionScores}
          onRetake={() => setForceRetake(true)}
        />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <RiasecTest key={forceRetake ? "retake" : "first"} />
    </DashboardLayout>
  );
};

export default RiasecTestPage;
