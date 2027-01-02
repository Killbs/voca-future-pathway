
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BrainCircuit } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { enneagramTypes } from "@/data/enneagramTypes";
import Trends from "@/components/trends/Trends";
import CareerSelect from "@/components/reports/CareerSelect";
import MarketAnalysisSection from "@/components/career/MarketAnalysisSection";
import ProfessionFutureSection from "@/components/career/ProfessionFutureSection";
import FutureIndicatorsSection from "@/components/career/FutureIndicatorsSection";
import { professionFutureVisionData, findProfessionFutureVisionByKey } from "@/data/professionFutureVision";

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
 * As carreiras oferecidas no seletor são as recomendadas pela persona do
 * usuário (`persona.careers`, mesma lista usada em Relatórios > Mercado),
 * nunca o catálogo geral de `professionFutureVisionData` — evita mostrar
 * "visão de futuro" de profissões sem nenhuma relação com o perfil de quem
 * está olhando. Carreira da persona sem cobertura no catálogo mostra a
 * mesma mensagem de fallback já usada em Relatórios, não uma tela quebrada.
 *
 * `?profession=<professionKey>` pré-seleciona a profissão quando o usuário
 * chega por um link (Relatórios > Mercado, sugestões, página da carreira).
 * Se a carreira não está na lista da persona, entra no seletor mesmo assim:
 * desde jan/2027 as sugestões vêm também de interesses, RIASEC e vivência, e
 * ignorar o link mostrava os dados de outra profissão sem avisar.
 */
const FutureVisionPage = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const requested = findProfessionFutureVisionByKey(searchParams.get("profession") ?? "")?.profession;
    const persona = user?.enneagramResult
        ? enneagramTypes.find((type) => type.id === user.enneagramResult.id)
        : null;

    const careers = persona?.careers ?? [];
    const careerNames = requested && !careers.includes(requested) ? [requested, ...careers] : careers;

    if (careerNames.length === 0) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <Card className="w-full max-w-lg text-center">
                        <CardHeader>
                            <CardTitle>Nenhum resultado encontrado</CardTitle>
                            <CardDescription>
                                Para ver a visão de futuro das suas carreiras recomendadas, primeiro você precisa completar o teste vocacional.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-4">Faça o teste para descobrir seu perfil e ver a visão de futuro personalizada para ele.</p>
                            <Button asChild>
                                <Link to="/dashboard/teste">Fazer meu teste gratuito</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </DashboardLayout>
        );
    }

    return <FutureVisionContent initialNames={careerNames} initial={requested} />;
};

interface FutureVisionContentProps {
    initialNames: string[];
    initial?: string;
}

/**
 * Separado do gate de `!persona` acima para poder usar `useState` livremente
 * (regra dos hooks: nunca depois de um `return` condicional) — mesmo padrão
 * já usado entre `ReportsPage` e `MarketTab`.
 *
 * `selectedCareer` é estado local, não só derivado da URL: uma carreira da
 * persona sem entrada em `professionFutureVisionData` (ex. "Pesquisa" pra
 * quem tem o tipo 5) não tem `professionKey` pra guardar na URL — se a
 * seleção dependesse só do query param, escolher essa carreira limparia o
 * param no próximo clique e a tela voltaria pro default sozinha. A URL é só
 * sincronizada como conveniência de link compartilhável quando a carreira
 * escolhida tem dado real.
 */
const FutureVisionContent = ({ initialNames, initial }: FutureVisionContentProps) => {
    const [, setSearchParams] = useSearchParams();
    // Guardado: trocar de carreira muda a URL, e a que veio no link não pode sumir do seletor.
    const [careerNames] = useState(initialNames);
    const [selectedCareer, setSelectedCareer] = useState(initial ?? careerNames[0]);

    const selectedKey = professionFutureVisionData.find((item) => item.profession === selectedCareer)?.professionKey;

    const handleChange = (careerName: string) => {
        setSelectedCareer(careerName);
        const entry = professionFutureVisionData.find((item) => item.profession === careerName);
        setSearchParams(entry ? { profession: entry.professionKey } : {}, { replace: true });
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
                            careers={careerNames}
                            value={selectedCareer}
                            onChange={handleChange}
                        />
                    </CardContent>
                </Card>

                {selectedKey && <Trends only careers={[selectedKey]} />}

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
