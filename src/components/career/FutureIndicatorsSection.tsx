
import { findProfessionFutureVisionByName } from "@/data/professionFutureVision";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, TrendingUp, TrendingDown, GraduationCap, GitBranch } from "lucide-react";

interface FutureIndicatorsSectionProps {
    careerName: string;
}

const automationBadgeVariant: Record<string, "outline" | "secondary" | "destructive"> = {
    Baixo: "outline",
    Médio: "secondary",
    Alto: "destructive",
};

/**
 * Indicadores exclusivos da Visão de Futuro (não cabem no resumo compacto de
 * Relatórios > Mercado): exposição a automação, mudança de habilidades,
 * trilha educacional e carreiras adjacentes. Ver
 * `docs/visao-de-futuro-spec.md`, seção 3 (indicadores 3, 4, 6, 7) e seção 6
 * (papel de "deep dive" desta tela).
 */
const FutureIndicatorsSection = ({ careerName }: FutureIndicatorsSectionProps) => {
    const info = findProfessionFutureVisionByName(careerName);

    if (!info) {
        return (
            <p className="text-muted-foreground">
                Ainda não temos esses indicadores para {careerName}. Estamos ampliando essa cobertura.
            </p>
        );
    }

    return (
        <div className="grid md:grid-cols-2 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Exposição a Automação por IA</CardTitle>
                    <Bot className="h-4 w-4 text-foreground/70" />
                </CardHeader>
                <CardContent>
                    <Badge variant={automationBadgeVariant[info.automationExposure.level]} className="mb-2">
                        {info.automationExposure.level}
                    </Badge>
                    <p className="text-sm text-muted-foreground">{info.automationExposure.rationale}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Habilidades em Movimento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                            <TrendingUp className="h-4 w-4" /> Em alta
                        </p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                            {info.skillsShift.emerging.map(skill => <li key={skill}>{skill}</li>)}
                        </ul>
                    </div>
                    <div>
                        <p className="text-sm font-semibold flex items-center gap-2 text-muted-foreground">
                            <TrendingDown className="h-4 w-4" /> Em queda
                        </p>
                        <ul className="list-disc list-inside text-sm text-muted-foreground mt-1 space-y-1">
                            {info.skillsShift.declining.map(skill => <li key={skill}>{skill}</li>)}
                        </ul>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Trilha de Formação</CardTitle>
                    <GraduationCap className="h-4 w-4 text-foreground/70" />
                </CardHeader>
                <CardContent>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                        {info.educationPaths.map(path => <li key={path}>{path}</li>)}
                    </ul>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Carreiras Adjacentes</CardTitle>
                    <GitBranch className="h-4 w-4 text-foreground/70" />
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {info.adjacentCareers.map(career => <Badge key={career} variant="outline">{career}</Badge>)}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default FutureIndicatorsSection;
