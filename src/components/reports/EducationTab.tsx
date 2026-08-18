
import { useState } from "react";
import { EnneagramType } from "@/data/enneagramTypes";
import CareerSelect from "./CareerSelect";
import EducationPathsSection from "./EducationPathsSection";

interface EducationTabProps {
    persona: EnneagramType;
}

const EducationTab = ({ persona }: EducationTabProps) => {
    const [selectedCareer, setSelectedCareer] = useState(persona.careers[0]);

    return (
        <div className="space-y-6">
            <CareerSelect
                label="Caminho de formação para:"
                careers={persona.careers}
                value={selectedCareer}
                onChange={setSelectedCareer}
            />
            <EducationPathsSection careerName={selectedCareer} />
        </div>
    );
};

export default EducationTab;
