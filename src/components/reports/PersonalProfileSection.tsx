
import { EnneagramType } from "@/data/enneagramTypes";
import ReportSection from "./ReportSection";
import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SoftSkillsRadar from "./SoftSkillsRadar";

interface PersonalProfileSectionProps {
    persona: EnneagramType;
}

const PersonalProfileSection = ({ persona }: PersonalProfileSectionProps) => {
    return (
        <ReportSection
            icon={User}
            title="Seu Perfil Profissional"
            description="Quem é você no mundo do trabalho?"
        >
            <div className="grid md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div>
                        <h3 className="text-xl font-bold text-primary">{persona.professionalTitle}</h3>
                        <p className="text-muted-foreground mt-2">{persona.description}</p>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold text-lg">O que te motiva</h4>
                            <p className="text-muted-foreground">{persona.motivation}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg">Principal receio</h4>
                            <p className="text-muted-foreground">{persona.fear}</p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg">Estilo de Trabalho</h4>
                             <div className="flex flex-wrap gap-2 mt-2">
                                {persona.workStyle.map(style => <Badge key={style} variant="secondary">{style}</Badge>)}
                            </div>
                        </div>
                        <div>
                            <h4 className="font-semibold text-lg">Competências Chave</h4>
                             <div className="flex flex-wrap gap-2 mt-2">
                                {persona.keyCompetencies.map(comp => <Badge key={comp} variant="secondary">{comp}</Badge>)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="md:col-span-1">
                     <h4 className="font-semibold text-lg mb-4 text-center">Radar de Soft Skills</h4>
                     <SoftSkillsRadar />
                </div>
            </div>
        </ReportSection>
    )
}

export default PersonalProfileSection;
