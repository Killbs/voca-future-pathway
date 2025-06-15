
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";

const FutureVisionPage = () => {
    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center w-full h-full">
                <Card className="w-full max-w-4xl animate-fade-in shadow-lg">
                    <CardHeader className="items-center text-center">
                        <div className="mx-auto bg-teal-100 dark:bg-teal-900/30 p-4 rounded-full mb-4 border border-teal-200 dark:border-teal-800/50">
                            <BrainCircuit className="h-10 w-10 text-teal-500 dark:text-teal-400" />
                        </div>
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500 bg-clip-text text-transparent">
                            O futuro não é um só. Veja todas as possibilidades.
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground pt-2">
                            Nossa IA mapeia cenários possíveis, positivos ou negativos, e mostra como sua profissão pode evoluir nas próximas décadas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="mb-8 text-muted-foreground max-w-2xl mx-auto">
                            Selecione sua profissão para que nossa IA gere até 3 cenários para cada marco temporal (2030, 2040, 2050). Clique nos ramos para ver detalhes, oportunidades, ameaças e quais habilidades serão essenciais.
                        </p>
                        <div className="p-8 border rounded-lg bg-muted/20">
                            <p className="text-muted-foreground">
                                [Aqui ficará a linha do tempo interativa com os cenários futuros]
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default FutureVisionPage;

