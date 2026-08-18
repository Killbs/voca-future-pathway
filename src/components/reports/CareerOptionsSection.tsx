
import { EnneagramType } from "@/data/enneagramTypes";
import ReportSection from "./ReportSection";
import { Briefcase, CheckCircle } from "lucide-react";
import { professionsData } from "@/data/professionsData";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CareerOptionsSectionProps {
    persona: EnneagramType;
}

const CareerOptionsSection = ({ persona }: CareerOptionsSectionProps) => {
    const recommendedCareers = persona.careers
        .map(careerName => professionsData.find(p => p.name === careerName))
        .filter((c): c is NonNullable<typeof c> => c !== undefined);
    
    if (recommendedCareers.length === 0) {
        return null;
    }

    return (
        <ReportSection
            icon={Briefcase}
            title="Suas Carreiras em Destaque"
            description="Com base no seu perfil, exploramos algumas profissões que têm tudo a ver com você."
        >
            <div className="grid md:grid-cols-2 gap-6">
                {recommendedCareers.slice(0, 4).map(career => {
                    const CareerIcon = career.icon;
                    return (
                        <Card key={career.name} className="flex flex-col">
                            <CardHeader>
                                <div className="flex items-start gap-4">
                                    <div className="bg-primary/10 text-primary p-3 rounded-lg">
                                        <CareerIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-xl">{career.name}</CardTitle>
                                        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{career.description}</p>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow flex flex-col justify-between">
                               <div>
                                 <h4 className="font-semibold mb-2">Dia a dia da profissão:</h4>
                                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                                      {career.dayToDay.slice(0, 3).map(item => (
                                          <li key={item} className="flex items-start gap-2">
                                              <CheckCircle className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                                              <span>{item}</span>
                                          </li>
                                      ))}
                                  </ul>
                               </div>
                               <div className="mt-4">
                                  <h4 className="font-semibold mb-2">Habilidades Essenciais:</h4>
                                   <div className="flex flex-wrap gap-2">
                                      {career.skills.map(skill => <Badge key={skill} variant="secondary">{skill}</Badge>)}
                                  </div>
                               </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </ReportSection>
    )
}

export default CareerOptionsSection;
