
import { findProfessionFutureVisionByName } from "@/data/professionFutureVision";
import { professionsData } from "@/data/professionsData";
import { Zap, AlertTriangle, CheckCircle } from "lucide-react";

interface ProfessionFutureSectionProps {
    careerName: string;
}

/**
 * Comparativo "Hoje x 2030", compartilhado entre Relatórios > Mercado
 * (Camada 3, escondida atrás do toggle "Ver comparação: hoje x 2030") e a
 * Visão de Futuro (`FutureVisionPage.tsx`). Ver `docs/visao-de-futuro-spec.md`,
 * seção 6, sobre por que as duas telas leem a mesma fonte de dado.
 */
const ProfessionFutureSection = ({ careerName }: ProfessionFutureSectionProps) => {
    const futureInfo = findProfessionFutureVisionByName(careerName);
    const professionInfo = professionsData.find(p => p.name === careerName);

    if (!futureInfo) {
        return (
            <p className="text-muted-foreground">
                Ainda não temos essa comparação para {careerName}. Estamos ampliando essa cobertura.
            </p>
        );
    }

    const { today, horizon } = futureInfo.todayVsFuture;

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-border p-4">
                <h4 className="font-semibold text-lg mb-2">Hoje</h4>
                <p className="text-sm text-muted-foreground mb-3">{today}</p>
                {professionInfo && (
                    <ul className="space-y-2 text-sm text-muted-foreground">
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
                <h4 className="font-semibold text-lg mb-2">{horizon.year}</h4>
                <p className="text-sm text-muted-foreground mb-3">{horizon.summary}</p>
                <div className="space-y-3">
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                            <Zap className="h-4 w-4" /> Oportunidades emergentes
                        </p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                            {horizon.opportunities.map(opp => <li key={opp}>{opp}</li>)}
                        </ul>
                    </div>
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-amber-700 dark:text-amber-400">
                            <AlertTriangle className="h-4 w-4" /> Pontos de atenção
                        </p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                            {horizon.risks.map(risk => <li key={risk}>{risk}</li>)}
                        </ul>
                    </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 italic">
                    Estimativa baseada em dado histórico e tendência de mercado — não é uma garantia do que vai acontecer.
                </p>
            </div>
        </div>
    )
}

export default ProfessionFutureSection;
