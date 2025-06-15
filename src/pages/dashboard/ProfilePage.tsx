
import DashboardLayout from "@/components/layout/DashboardLayout"
import TestResults from "@/components/test/TestResults"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

const ProfilePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleRetake = () => {
        navigate('/teste');
    }

    return (
        <DashboardLayout>
             <h1 className="text-3xl font-bold mb-6">Minha Persona Profissional</h1>
             {user?.enneagramResult ? (
                <TestResults resultTypeId={user.enneagramResult.id} onRetake={handleRetake} />
             ) : (
                <div className="flex items-center justify-center h-full">
                    <Card className="w-full max-w-lg text-center">
                         <CardHeader>
                            <CardTitle>Nenhum resultado encontrado</CardTitle>
                            <CardDescription>Parece que você ainda não completou nosso teste vocacional.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-4">Faça o teste para descobrir seu perfil e ver recomendações de carreira personalizadas.</p>
                            <Button asChild>
                                <Link to="/teste">Fazer meu teste gratuito</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
             )}
        </DashboardLayout>
    )
}

export default ProfilePage;
