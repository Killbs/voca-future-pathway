
import { useState } from "react";
import { Link } from "react-router-dom";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import ProfessionFutureSection from "@/components/career/ProfessionFutureSection";
import { findProfessionFutureVisionByName } from "@/data/professionFutureVision";

interface FutureComparisonToggleProps {
    careerName: string;
}

/**
 * Camada 3 do relatório: opcional, escondida por padrão atrás deste
 * toggle. `careerName` vem da mesma seleção da aba "Mercado" (não é um
 * seletor à parte) — decisão de engenharia para não duplicar o seletor de
 * carreira numa mesma aba.
 */
const FutureComparisonToggle = ({ careerName }: FutureComparisonToggleProps) => {
    const [open, setOpen] = useState(false);
    const professionKey = findProfessionFutureVisionByName(careerName)?.professionKey;

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger asChild>
                <Button
                    variant="outline"
                    className="w-full sm:w-auto min-h-[44px] justify-between sm:justify-start gap-2"
                    aria-expanded={open}
                >
                    Ver comparação: hoje x 2030
                    <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
                </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-4 space-y-3">
                <ProfessionFutureSection careerName={careerName} />
                {professionKey && (
                    <Link
                        to={`/dashboard/futuro?profession=${professionKey}`}
                        className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                    >
                        Ver visão completa de futuro
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                )}
            </CollapsibleContent>
        </Collapsible>
    );
};

export default FutureComparisonToggle;
