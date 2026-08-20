
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";
import CareerSelect from "@/components/reports/CareerSelect";
import MarketAnalysisSection from "@/components/career/MarketAnalysisSection";
import ProfessionFutureSection from "@/components/career/ProfessionFutureSection";
import FutureIndicatorsSection from "@/components/career/FutureIndicatorsSection";
import { professionFutureVisionData, findProfessionFutureVisionByKey } from "@/data/professionFutureVision";

const ALL_CAREER_NAMES = professionFutureVisionData.map((entry) => entry.profession);

/**
 * Fase 1 (MVP) da Visão de Futuro — ver `docs/visao-de-futuro-spec.md`.
 * 100% dado curado, client-only, sem chamada de IA em runtime: mostra
 * mercado + comparativo hoje x 2030 + indicadores extras (automação,
 * habilidades, formação, carreiras adjacentes) para a profissão selecionada.
 *
 * Substitui o placeholder anterior, que prometia cenários gerados por IA
 * para 2030/2040/2050 com ramos clicáveis — promessa descartada pela spec
 * (seção 7) por falta de fonte de dado que sustente previsão a 20-30 anos.
 *
 * `?profession=<professionKey>` pré-seleciona a profissão quando o usuário
 * chega por um link externo (ex. o link cruzado em Relatórios > Mercado);
 * sem o param, cai na primeira profissão do catálogo.
 */
const FutureVisionPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const professionKeyParam = searchParams.get("profession");
    const entryFromParam = professionKeyParam ? findProfessionFutureVisionByKey(professionKeyParam) : undefined;
    const selectedCareer = entryFromParam?.profession ?? ALL_CAREER_NAMES[0];

    const handleChange = (careerName: string) => {
        const entry = professionFutureVisionData.find((item) => item.profession === careerName);
        setSearchParams(entry ? { profession: entry.professionKey } : {});
    };

    return (
        <DashboardLayout>
            <div className="w-full space-y-6">
                <Card className="animate-fade-in shadow-lg">
                    <CardHeader className="items-center text-center">
                        <div className="mx-auto bg-teal-100 dark:bg-teal-900/30 p-4 rounded-full mb-4 border border-teal-200 dark:border-teal-800/50">
                            <BrainCircuit className="h-10 w-10 text-teal-500 dark:text-teal-400" />
                        </div>
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500 bg-clip-text text-transparent">
                            Presente e futuro da sua profissão
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground pt-2 max-w-2xl mx-auto">
                            Salário, demanda, exposição a automação e as habilidades que mais importam — hoje e em uma estimativa para 2030.
                            É uma projeção baseada em dado histórico e tendência de mercado, não uma garantia do que vai acontecer.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <CareerSelect
                            label="Ver visão de futuro para:"
                            careers={ALL_CAREER_NAMES}
                            value={selectedCareer}
                            onChange={handleChange}
                        />
                    </CardContent>
                </Card>

                <div className="space-y-3">
                    <h3 className="text-xl font-semibold">Mercado hoje</h3>
                    <MarketAnalysisSection careerName={selectedCareer} />
                </div>

                <div className="space-y-3">
                    <h3 className="text-xl font-semibold">Hoje x 2030</h3>
                    <ProfessionFutureSection careerName={selectedCareer} />
                </div>

                <div className="space-y-3">
                    <h3 className="text-xl font-semibold">Automação, habilidades e caminhos</h3>
                    <FutureIndicatorsSection careerName={selectedCareer} />
                </div>
            </div>
        </DashboardLayout>
    );
};

export default FutureVisionPage;
