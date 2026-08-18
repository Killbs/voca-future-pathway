
import { EnneagramType } from "@/data/enneagramTypes";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ExecutiveSummarySectionProps {
    persona: EnneagramType;
}

/**
 * Camada 1 do relatório: resumo executivo, sempre visível no topo, nunca
 * escondido atrás de aba/accordion. Só o essencial — o detalhe completo vive
 * nas abas abaixo (Camada 2) e no comparativo hoje x 2030 (Camada 3).
 */
const ExecutiveSummarySection = ({ persona }: ExecutiveSummarySectionProps) => {
    const topStrengths = persona.competencyDetails.slice(0, 3);
    const highlightedCareers = persona.careers.slice(0, 2);

    return (
        <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6 space-y-6">
                <div>
                    <p className="text-sm font-medium text-primary">{persona.name}</p>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">{persona.professionalTitle}</h2>
                    <p className="text-slate-700 dark:text-slate-300 mt-2 max-w-2xl">{persona.description}</p>
                </div>

                <div>
                    <p className="text-sm font-semibold text-foreground mb-2">Suas forças em destaque</p>
                    <div className="flex flex-wrap gap-2">
                        {topStrengths.map(strength => (
                            <Badge key={strength.name} variant="default" className="text-sm py-1 px-3">
                                {strength.name}
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t border-primary/20">
                    <div>
                        <p className="text-sm font-semibold text-foreground">Carreiras em destaque para você</p>
                        <p className="text-slate-700 dark:text-slate-300">{highlightedCareers.join(" · ")}</p>
                    </div>
                    <Button asChild size="lg" className="sm:ml-auto min-h-[44px]">
                        <Link to="/dashboard/simulador">
                            Simular um dia nessa carreira <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default ExecutiveSummarySection;
