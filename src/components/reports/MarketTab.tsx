
import { useState } from "react";
import { EnneagramType } from "@/data/enneagramTypes";
import CareerSelect from "./CareerSelect";
import MarketAnalysisSection from "@/components/career/MarketAnalysisSection";
import FutureComparisonToggle from "./FutureComparisonToggle";

interface MarketTabProps {
    persona: EnneagramType;
}

const MarketTab = ({ persona }: MarketTabProps) => {
    const [selectedCareer, setSelectedCareer] = useState(persona.careers[0]);

    return (
        <div className="space-y-6">
            <CareerSelect
                label="Dados de mercado para:"
                careers={persona.careers}
                value={selectedCareer}
                onChange={setSelectedCareer}
            />
            <MarketAnalysisSection careerName={selectedCareer} />
            <div className="pt-2 border-t border-border">
                <FutureComparisonToggle careerName={selectedCareer} />
            </div>
        </div>
    );
};

export default MarketTab;
