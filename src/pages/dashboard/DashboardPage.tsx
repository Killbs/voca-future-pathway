
import DashboardLayout from "@/components/layout/DashboardLayout"
import { useAuth } from "@/hooks/useAuth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { Progress } from "@/components/ui/progress"
import { Sparkles, TrendingUp, Briefcase, Users, Bell, ArrowRight } from "lucide-react"

const DashboardPage = () => {
    const { user } = useAuth();

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8">
                <div>
                    <h1 className="text-3xl font-bold">Bem-vindo(a), {user?.name}!</h1>
                    <p className="text-muted-foreground">Sua jornada de carreira começa aqui.</p>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Persona Card */}
                    <Card className="lg:col-span-2 bg-card">
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="h-6 w-6 text-primary" />
                                <CardTitle>Sua Persona Profissional</CardTitle>
                            </div>
                            {user?.enneagramResult ? (
                                <>
                                    <p className="text-2xl font-bold text-primary">{user.enneagramResult.name}</p>
                                    <CardDescription>{user.enneagramResult.description.substring(0, 150)}...</CardDescription>
                                </>
                            ) : (
                                <CardDescription>Faça o teste para descobrir sua persona.</CardDescription>
                            )}
                        </CardHeader>
                        <CardContent>
                             {user?.enneagramResult ? (
                                <Button asChild>
                                    <Link to="/dashboard/perfil">Ver persona completa <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                </Button>
                             ) : (
                                <Button asChild>
                                    <Link to="/teste">Fazer o teste <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                </Button>
                             )}
                        </CardContent>
                    </Card>

                    {/* Notifications Card */}
                    <Card className="bg-card">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Bell className="h-6 w-6" />
                                <CardTitle>Notificações</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="bg-primary/10 text-primary p-2 rounded-full">
                                    <Briefcase className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-semibold">3 novas vagas na sua área</p>
                                    <p className="text-sm text-muted-foreground">Encontramos oportunidades em Tech.</p>
                                </div>
                            </div>
                             <div className="flex items-start gap-3">
                                <div className="bg-green-500/10 text-green-600 p-2 rounded-full">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-semibold">1 mentor disponível</p>
                                    <p className="text-sm text-muted-foreground">Joana Silva, UX Designer, abriu agenda.</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Progress & Next Steps */}
                <Card className="bg-card">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                           <TrendingUp className="h-6 w-6 text-green-500" />
                           <CardTitle>Sua Jornada de Desenvolvimento</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-sm font-medium">Progresso da Trilha</p>
                                <p className="text-sm font-bold text-primary">25%</p>
                            </div>
                            <Progress value={25} className="w-full" />
                        </div>
                        
                        <div className="pt-4">
                             <h3 className="font-semibold mb-3 text-lg">Próximos passos</h3>
                             <div className="flex flex-wrap gap-4">
                                <Button asChild>
                                    <Link to="/dashboard/trilhas">Continuar trilha</Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link to="/dashboard/vagas">Ver novas vagas</Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link to="/dashboard/mentorias">Agendar mentoria</Link>
                                </Button>
                             </div>
                        </div>
                    </CardContent>
                </Card>

            </div>
        </DashboardLayout>
    )
}

export default DashboardPage
