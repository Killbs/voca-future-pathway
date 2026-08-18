
import { DollarSign, TrendingUp, TrendingDown, Minus, Briefcase } from "lucide-react";
import { careerMarketData } from "@/data/careerMarketData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MarketAnalysisSectionProps {
    careerName: string;
}

const demandIcon = {
    Alta: <TrendingUp className="h-4 w-4 text-emerald-600" />,
    Média: <Minus className="h-4 w-4 text-amber-600" />,
    Baixa: <TrendingDown className="h-4 w-4 text-red-600" />,
};

const MarketAnalysisSection = ({ careerName }: MarketAnalysisSectionProps) => {
    const marketInfo = careerMarketData.find(m => m.profession === careerName);

    const formatCurrency = (value: number) => {
        if (value === 0) return "Variável";
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0 }).format(value);
    }

    if (!marketInfo) {
        return (
            <p className="text-slate-700 dark:text-slate-300">
                Ainda não temos dados de mercado detalhados para {careerName}. Estamos ampliando essa cobertura.
            </p>
        );
    }

    return (
        <div className="grid md:grid-cols-3 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Média Salarial (CLT)</CardTitle>
                    <DollarSign className="h-4 w-4 text-foreground/70" />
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
                    {demandIcon[marketInfo.demand]}
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{marketInfo.demand}</div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{marketInfo.growth}</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Principais Setores</CardTitle>
                    <Briefcase className="h-4 w-4 text-foreground/70" />
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {marketInfo.topSectors.map(sector => <Badge key={sector} variant="outline">{sector}</Badge>)}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default MarketAnalysisSection;
