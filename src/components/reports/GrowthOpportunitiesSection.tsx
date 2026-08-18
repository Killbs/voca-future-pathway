
import { GrowthOpportunity } from "@/data/enneagramTypes";
import { Compass, ArrowRight } from "lucide-react";

interface GrowthOpportunitiesSectionProps {
  growthOpportunities: GrowthOpportunity[];
}

/**
 * "Oportunidades de evolução" — framing SOAR: nunca uma fraqueza isolada,
 * sempre um padrão observável pareado com um próximo passo concreto.
 */
const GrowthOpportunitiesSection = ({ growthOpportunities }: GrowthOpportunitiesSectionProps) => {
  return (
    <div>
      <h4 className="font-semibold text-lg flex items-center gap-2 mb-1">
        <Compass className="h-5 w-5 text-primary" /> Oportunidades de evolução
      </h4>
      <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
        Padrões que aparecem no seu jeito de trabalhar, cada um com um próximo passo concreto pra testar.
      </p>
      <ul className="space-y-4">
        {growthOpportunities.map((opportunity) => (
          <li key={opportunity.pattern} className="rounded-lg border border-border bg-secondary/30 p-4">
            <p className="text-sm text-foreground">{opportunity.pattern}</p>
            <div className="flex items-start gap-2 mt-2">
              <ArrowRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{opportunity.nextStep}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GrowthOpportunitiesSection;
