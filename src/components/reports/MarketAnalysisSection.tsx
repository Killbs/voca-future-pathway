
import { EnneagramType } from "@/data/enneagramTypes";
import ReportSection from "./ReportSection";
import { BarChart, DollarSign, TrendingUp, Briefcase } from "lucide-react";
import { careerMarketData } from "@/data/careerMarketData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MarketAnalysisSectionProps {
    persona: EnneagramType;
}

const MarketAnalysisSection = ({ persona }: MarketAnalysisSectionProps) => {
    // Para simplificar, vamos analisar a primeira carreira da lista.
    const primaryCareerName = persona.careers[0];
    const marketInfo = careerMarketData.find(m => m.profession === primaryCareerName);

    if (!marketInfo) {
        return null;
    }

    const formatCurrency = (value: number) => {
        if (value === 0) return "Variável";
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 }).format(value);
    }
    
    return (
        <ReportSection
            icon={BarChart}
            title={`Análise de Mercado: ${primaryCareerName}`}
            description="Como está o mercado para uma das suas principais áreas de interesse?"
        >
            <div className="grid md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Média Salarial (CLT)</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                           <div className="flex justify-between"><span>Júnior:</span> <span className="font-semibold">{formatCurrency(marketInfo.salary.junior)}</span></div>
                           <div className="flex justify-between"><span>Pleno:</span> <span className="font-semibold">{formatCurrency(marketInfo.salary.pleno)}</span></div>
                           <div className="flex justify-between"><span>Sênior:</span> <span className="font-semibold">{formatCurrency(marketInfo.salary.senior)}</span></div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Demanda de Mercado</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold">{marketInfo.demand}</div>
                         <p className="text-xs text-muted-foreground">{marketInfo.growth}</p>
                    </CardContent>
                </Card>
                <Card>
                     <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Principais Setores</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                       <div className="flex flex-wrap gap-2">
                           {marketInfo.topSectors.map(sector => <Badge key={sector} variant="outline">{sector}</Badge>)}
                       </div>
                    </CardContent>
                </Card>
            </div>
        </ReportSection>
    )
}

export default MarketAnalysisSection;
