
import { EnneagramType } from "@/data/enneagramTypes";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import SoftSkillsPanel from "./SoftSkillsPanel";
import GrowthOpportunitiesSection from "./GrowthOpportunitiesSection";

interface PersonalProfileSectionProps {
    persona: EnneagramType;
}

/**
 * Conteúdo da aba "Perfil completo" (Camada 2). O resumo executivo (persona,
 * título, top forças, carreiras em destaque) já vive em
 * `ExecutiveSummarySection`, sempre visível acima das abas — não repetido
 * aqui para não duplicar informação.
 */
const PersonalProfileSection = ({ persona }: PersonalProfileSectionProps) => {
    return (
        <div className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <div>
                    <h4 className="font-semibold text-lg">O que te motiva</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">{persona.motivation}</p>
                </div>
                <div>
                    <h4 className="font-semibold text-lg">Principal receio</h4>
                    <p className="text-slate-700 dark:text-slate-300 mt-1">{persona.fear}</p>
                </div>
            </div>

            <div>
                <h4 className="font-semibold text-lg mb-2">Estilo de trabalho</h4>
                <div className="flex flex-wrap gap-2">
                    {persona.workStyle.map(style => <Badge key={style} variant="secondary">{style}</Badge>)}
                </div>
            </div>

            <div>
                <h4 className="font-semibold text-lg mb-3">Competências-chave</h4>
                <div className="grid sm:grid-cols-2 gap-3">
                    {persona.competencyDetails.map(competency => (
                        <Card key={competency.name} className="bg-secondary/30">
                            <CardContent className="p-4">
                                <p className="font-semibold text-foreground">{competency.name}</p>
                                <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{competency.context}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            <div>
                <h4 className="font-semibold text-lg mb-4">Soft skills</h4>
                <SoftSkillsPanel softSkills={persona.softSkills} />
            </div>

            <GrowthOpportunitiesSection growthOpportunities={persona.growthOpportunities} />
        </div>
    )
}

export default PersonalProfileSection;
