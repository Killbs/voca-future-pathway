
import { EnneagramType } from "@/data/enneagramTypes";
import ReportSection from "./ReportSection";
import { GraduationCap, University, Laptop, Award } from "lucide-react";
import { academicPathsData } from "@/data/academicPathsData";
import { Badge } from "@/components/ui/badge";

interface EducationPathsSectionProps {
    persona: EnneagramType;
}

const EducationPathsSection = ({ persona }: EducationPathsSectionProps) => {
    const primaryCareerName = persona.careers[0];
    const academicInfo = academicPathsData.find(p => p.profession === primaryCareerName);

    if (!academicInfo) {
        return null;
    }

    return (
        <ReportSection
            icon={GraduationCap}
            title="Como Chegar Lá: Formação e Estudos"
            description={`O caminho do conhecimento para a carreira de ${primaryCareerName}.`}
        >
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><University className="h-5 w-5 text-primary" /> Graduações Recomendadas</h4>
                    <div className="flex flex-wrap gap-2">
                        {academicInfo.graduations.map(grad => <Badge key={grad} variant="default">{grad}</Badge>)}
                    </div>
                </div>
                 <div>
                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><Laptop className="h-5 w-5 text-primary" /> Cursos Online e Plataformas</h4>
                     <ul className="list-disc list-inside text-muted-foreground space-y-1">
                        {academicInfo.onlineCourses.map(course => <li key={course.course}><strong>{course.platform}:</strong> {course.course}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><Award className="h-5 w-5 text-primary" /> Certificações que Fazem a Diferença</h4>
                     <div className="flex flex-wrap gap-2">
                        {academicInfo.certifications.map(cert => <Badge key={cert} variant="secondary">{cert}</Badge>)}
                    </div>
                </div>
            </div>
        </ReportSection>
    )
}

export default EducationPathsSection;
