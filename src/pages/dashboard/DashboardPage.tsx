
import DashboardLayout from "@/components/layout/DashboardLayout"
import { useAuth } from "@/hooks/useAuth"
import { useRiasecResult } from "@/hooks/useRiasecResult"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { Progress } from "@/components/ui/progress"
import { Sparkles, TrendingUp, Briefcase, Users, Bell, ArrowRight, User } from "lucide-react"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import NewsFeed from "@/components/dashboard/NewsFeed"

const DashboardPage = () => {
    const { user } = useAuth();
    const { data: riasecResult, isLoading: isRiasecLoading } = useRiasecResult();
    const showRiasecCta = !!user?.enneagramResult && !isRiasecLoading && !riasecResult;

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-8">
                <Card className="relative isolate overflow-hidden p-6 flex flex-col sm:flex-row items-center gap-6 animate-fade-in">
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: `
                                radial-gradient(circle 30vmax at 10% -20%, hsl(var(--flourish) / 0.18), transparent 60%),
                                radial-gradient(circle 35vmax at 105% 130%, hsl(var(--primary) / 0.2), transparent 60%)
                            `,
                        }}
                    />
                    <Avatar className="relative z-10 h-24 w-24 border-4 border-primary/20">
                        <AvatarImage src={user?.avatarUrl} alt={user?.name ?? 'Avatar do usuário'} />
                        <AvatarFallback className="bg-primary/10">
                            <User className="h-10 w-10 text-primary" />
                        </AvatarFallback>
                    </Avatar>
                    <div className="relative z-10 text-center sm:text-left">
                        <h1 className="text-2xl font-bold">Bem-vindo(a) de volta, {user?.name}!</h1>
                        <p className="text-muted-foreground mt-1">Sua jornada de carreira continua. Estamos felizes em te ver.</p>
                        {user?.hobbies && user.hobbies.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                                {user.hobbies.map(hobby => (
                                    <Badge key={hobby} variant="secondary">{hobby}</Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* Persona Card */}
                    <Card className="lg:col-span-2 bg-card animate-fade-in" style={{ animationDelay: "100ms", animationFillMode: "backwards" }}>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="h-6 w-6 text-primary" />
                                <CardTitle>Sua Persona Profissional</CardTitle>
                            </div>
                            {user?.enneagramResult ? (
                                <>
                                    <p className="text-2xl font-bold text-primary">
                                        {user.enneagramResult.name} — {user.enneagramResult.professionalTitle}
                                    </p>
                                    <CardDescription>{user.enneagramResult.description.substring(0, 150)}...</CardDescription>
                                </>
                            ) : (
                                <CardDescription>Faça o teste para descobrir sua persona.</CardDescription>
                            )}
                        </CardHeader>
                        <CardContent>
                             {user?.enneagramResult ? (
                                <div className="flex flex-wrap gap-3">
                                    <Button asChild>
                                        <Link to="/dashboard/perfil">Ver persona completa <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                    </Button>
                                    {showRiasecCta && (
                                        <Button asChild variant="outline">
                                            <Link to="/dashboard/proposito/riasec">Aprofundar com RIASEC <Sparkles className="ml-2 h-4 w-4" /></Link>
                                        </Button>
                                    )}
                                </div>
                             ) : (
                                <Button asChild>
                                    <Link to="/teste">Fazer o teste <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                </Button>
                             )}
                        </CardContent>
                    </Card>

                    {/* Notifications Card */}
                    <Card className="bg-card animate-fade-in" style={{ animationDelay: "150ms", animationFillMode: "backwards" }}>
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

                <NewsFeed />

                {/* Progress & Next Steps */}
                <Card className="bg-card animate-fade-in" style={{ animationDelay: "250ms", animationFillMode: "backwards" }}>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                           <TrendingUp className="h-6 w-6 text-progress" />
                           <CardTitle>Sua Jornada de Desenvolvimento</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-sm font-medium">Progresso da Trilha</p>
                                <p className="text-sm font-bold text-progress">25%</p>
                            </div>
                            <Progress value={25} className="w-full [&>div]:bg-progress" />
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
