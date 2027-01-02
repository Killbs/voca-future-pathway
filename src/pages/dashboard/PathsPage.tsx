
import DashboardLayout from "@/components/layout/DashboardLayout"
import { useAuth } from "@/hooks/useAuth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

const PathsPage = () => {
    const { user } = useAuth();
    const careers = user?.enneagramResult?.careers || [];

    return (
        <DashboardLayout>
            <h1 className="text-2xl font-bold mb-2">Trilhas de Desenvolvimento</h1>
            
            {careers.length > 0 && user?.enneagramResult ? (
                <>
                    <p className="text-muted-foreground mb-6">Baseado no seu perfil de <span className="font-semibold text-primary">{user.enneagramResult.name}</span>, estas são algumas carreiras com alta afinidade.</p>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {careers.map(career => (
                            <Card key={career}>
                                <CardHeader>
                                    <Briefcase className="h-8 w-8 text-primary mb-2"/>
                                    <CardTitle>{career}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-muted-foreground text-sm mb-4">Explore os caminhos para se tornar um(a) {career} de sucesso.</p>
                                    <ul className="space-y-2 text-sm">
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Cursos recomendados</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Mentorias com profissionais</li>
                                        <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Vagas de estágio</li>
                                    </ul>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <Card className="w-full max-w-lg text-center">
                            <CardHeader>
                            <CardTitle>Nenhum resultado encontrado</CardTitle>
                            <CardDescription>Faça o teste para ver suas trilhas de carreira recomendadas.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button asChild>
                                <Link to="/dashboard/teste">Fazer meu teste gratuito</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </DashboardLayout>
    )
}

export default PathsPage
