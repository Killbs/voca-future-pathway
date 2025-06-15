
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";

const PurposeDiscoveryPage = () => {
    return (
        <DashboardLayout>
            <div className="flex flex-col items-center justify-center w-full h-full">
                <Card className="w-full max-w-2xl animate-fade-in shadow-lg">
                    <CardHeader className="items-center text-center">
                        <div className="mx-auto bg-amber-100 dark:bg-amber-900/30 p-4 rounded-full mb-4 border border-amber-200 dark:border-amber-800/50">
                            <Lightbulb className="h-10 w-10 text-amber-500 dark:text-amber-400" />
                        </div>
                        <CardTitle className="text-3xl font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 bg-clip-text text-transparent">
                            Descubra o que te motiva
                        </CardTitle>
                        <CardDescription className="text-lg text-muted-foreground pt-2">
                            Uma jornada de autoconhecimento para conectar suas paixões à sua carreira.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="mb-8 text-muted-foreground max-w-md mx-auto">
                            Através de uma série de perguntas reflexivas, nossa IA vai te ajudar a mapear seus valores, talentos e o impacto que você deseja causar no mundo.
                        </p>
                        <Button size="lg" asChild className="glowing-btn">
                            {/* O link aqui levará para o teste interativo no futuro */}
                            <Link to="#"> 
                                <span className="glowing-btn-inner"></span>
                                <span>Iniciar Jornada de Propósito</span>
                            </Link>
                        </Button>
                        <p className="text-xs text-muted-foreground mt-4">Leva de 5 a 10 minutos.</p>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
};

export default PurposeDiscoveryPage;
