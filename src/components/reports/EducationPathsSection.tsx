
import { University, Laptop, Award } from "lucide-react";
import { academicPathsData } from "@/data/academicPathsData";
import { Badge } from "@/components/ui/badge";

interface EducationPathsSectionProps {
    careerName: string;
}

const EducationPathsSection = ({ careerName }: EducationPathsSectionProps) => {
    const academicInfo = academicPathsData.find(p => p.profession === careerName);

    if (!academicInfo) {
        return (
            <p className="text-slate-700 dark:text-slate-300">
                Ainda não temos um caminho de formação detalhado para {careerName}. Estamos ampliando essa cobertura.
            </p>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><University className="h-5 w-5 text-primary" /> Graduações Recomendadas</h4>
                <div className="flex flex-wrap gap-2">
                    {academicInfo.graduations.map(grad => <Badge key={grad} variant="default">{grad}</Badge>)}
                </div>
            </div>
            <div>
                <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><Laptop className="h-5 w-5 text-primary" /> Cursos Online e Plataformas</h4>
                <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-1">
                    {academicInfo.onlineCourses.map(course => <li key={course.course}><strong className="text-foreground">{course.platform}:</strong> {course.course}</li>)}
                </ul>
            </div>
            <div>
                <h4 className="font-semibold text-lg flex items-center gap-2 mb-3"><Award className="h-5 w-5 text-primary" /> Certificações que Fazem a Diferença</h4>
                <div className="flex flex-wrap gap-2">
                    {academicInfo.certifications.map(cert => <Badge key={cert} variant="secondary">{cert}</Badge>)}
                </div>
            </div>
        </div>
    )
}

export default EducationPathsSection;
