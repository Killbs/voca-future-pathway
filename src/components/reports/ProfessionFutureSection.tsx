
import { professionFutureData } from "@/data/professionFutureData";
import { professionsData } from "@/data/professionsData";
import { Zap, AlertTriangle, CheckCircle } from "lucide-react";

interface ProfessionFutureSectionProps {
    careerName: string;
}

/**
 * Conteúdo do comparativo "Hoje x 2030" (Camada 3, escondida atrás do
 * toggle em `FutureComparisonToggle`). 2 colunas lado a lado, não texto
 * corrido como na versão anterior do relatório.
 */
const ProfessionFutureSection = ({ careerName }: ProfessionFutureSectionProps) => {
    const futureInfo = professionFutureData.find(f => f.profession === careerName);
    const professionInfo = professionsData.find(p => p.name === careerName);

    if (!futureInfo) {
        return (
            <p className="text-slate-700 dark:text-slate-300">
                Ainda não temos essa comparação para {careerName}. Estamos ampliando essa cobertura.
            </p>
        );
    }

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-border p-4">
                <h4 className="font-semibold text-lg mb-2">Hoje</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">{futureInfo.today}</p>
                {professionInfo && (
                    <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {professionInfo.dayToDay.map(item => (
                            <li key={item} className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 mt-0.5 text-foreground/60 shrink-0" />
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                <h4 className="font-semibold text-lg mb-2">2030</h4>
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-3">{futureInfo.in2030.summary}</p>
                <div className="space-y-3">
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                            <Zap className="h-4 w-4" /> Oportunidades emergentes
                        </p>
                        <ul className="list-disc list-inside text-sm text-slate-700 dark:text-slate-300 mt-1 space-y-1">
                            {futureInfo.in2030.opportunities.map(opp => <li key={opp}>{opp}</li>)}
                        </ul>
                    </div>
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="h-4 w-4" /> Pontos de atenção
                        </p>
                        <ul className="list-disc list-inside text-sm text-slate-700 dark:text-slate-300 mt-1 space-y-1">
                            {futureInfo.in2030.risks.map(risk => <li key={risk}>{risk}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProfessionFutureSection;
