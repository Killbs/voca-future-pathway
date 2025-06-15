
import DashboardLayout from "@/components/layout/DashboardLayout"
import { useAuth } from "@/hooks/useAuth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

const DashboardPage = () => {
    const { user } = useAuth();

    return (
        <DashboardLayout>
            <h1 className="text-2xl font-bold mb-4">Bem-vindo(a) de volta, {user?.name}!</h1>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Seu Perfil</CardTitle>
                        <CardDescription>Veja seu resultado do teste vocacional.</CardDescription>
                    </CardHeader>
                    <CardContent>
                       {user?.enneagramResult ? (
                            <>
                                <p className="font-bold text-lg text-primary">{user.enneagramResult.name}</p>
                                <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{user.enneagramResult.description}</p>
                                <Button asChild className="mt-4">
                                    <Link to="/dashboard/perfil">Ver detalhes</Link>
                                </Button>
                            </>
                       ) : (
                           <>
                            <p className="text-muted-foreground">Você ainda não fez o teste.</p>
                            <Button asChild className="mt-4">
                                <Link to="/teste">Fazer o teste</Link>
                            </Button>
                           </>
                       )}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Trilhas de Carreira</CardTitle>
                        <CardDescription>Explore carreiras alinhadas com seu perfil.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Descubra as profissões que mais combinam com você e como chegar lá.</p>
                        <Button asChild className="mt-4" variant="outline">
                            <Link to="/dashboard/trilhas">Explorar trilhas</Link>
                        </Button>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Plano Premium</CardTitle>
                        <CardDescription>Desbloqueie todo o potencial da plataforma.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Tenha acesso a relatórios completos, mentoria e muito mais.</p>
                        <Button asChild className="mt-4">
                            <Link to="/planos">Ver planos</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    )
}

export default DashboardPage
