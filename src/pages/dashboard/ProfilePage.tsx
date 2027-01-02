
import DashboardLayout from "@/components/layout/DashboardLayout"
import TestNextSteps from "@/components/test/TestNextSteps"
import TestResults from "@/components/test/TestResults"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import ProfileHeader from "@/components/profile/ProfileHeader"
import ProfileCard from "@/components/profile/ProfileCard"
import MascotDisplay from "@/components/profile/MascotDisplay"
import AchievementBadge from "@/components/profile/AchievementBadge"
import WorkdayCard from "@/components/workday/WorkdayCard"
import RiasecCallout from "@/components/profile/RiasecCallout"
import { allAchievements } from "@/data/achievements"
import { Award, Lightbulb, Tag, Heart } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const ProfilePage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleRetake = () => {
        navigate('/dashboard/teste');
    }

    if (!user) {
        // Should be handled by ProtectedRoute, but as a fallback.
        return <DashboardLayout><p>Carregando...</p></DashboardLayout>;
    }

    if (!user.enneagramResult) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center h-full">
                    <Card className="w-full max-w-lg text-center">
                        <CardHeader>
                            <CardTitle>Nenhum resultado encontrado</CardTitle>
                            <CardDescription>Parece que você ainda não completou nosso teste vocacional.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-4">Faça o teste para descobrir seu perfil e ver recomendações de carreira personalizadas.</p>
                            <Button asChild>
                                <Link to="/dashboard/teste">Fazer meu teste gratuito</Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </DashboardLayout>
        )
    }

    const userAchievements = allAchievements.filter(ach => user.achievements.includes(ach.id));

    return (
        <DashboardLayout>
            <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8 items-start">
                {/* Coluna da Esquerda */}
                <div className="lg:col-span-1 xl:col-span-1 space-y-8">
                    <ProfileHeader user={user} />
                    <MascotDisplay mascotId={user.mascotId} />
                    
                    {user.hobbies && user.hobbies.length > 0 && (
                        <ProfileCard icon={Tag} title="Meus Hobbies">
                            <div className="flex flex-wrap gap-2">
                                {user.hobbies.map(hobby => (
                                    <Badge key={hobby} variant="secondary" className="text-sm">{hobby}</Badge>
                                ))}
                            </div>
                        </ProfileCard>
                    )}

                    {userAchievements.length > 0 && (
                        <ProfileCard icon={Award} title="Minhas Conquistas">
                            <div className="space-y-3">
                                {userAchievements.map(ach => (
                                    <AchievementBadge key={ach.id} achievement={ach} />
                                ))}
                            </div>
                        </ProfileCard>
                    )}
                </div>

                {/* Coluna da Direita */}
                <div className="lg:col-span-2 xl:col-span-3 space-y-8">
                     <WorkdayCard userId={user.id} />
                     <RiasecCallout />

                     <Card className="bg-gradient-to-br from-primary/10 to-background">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-3">
                                <Lightbulb className="text-amber-400" />
                                O que te motiva
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xl font-semibold text-foreground">
                                "{user.enneagramResult.motivation}"
                            </p>
                            <p className="text-muted-foreground mt-2">
                                Essa é a sua principal força motriz. Ela te impulsiona a buscar ambientes e desafios que ressoem com seus valores mais profundos, moldando sua jornada profissional.
                            </p>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="leading-snug break-words">
                                Sua Persona Profissional: {user.enneagramResult.name} — {user.enneagramResult.professionalTitle}
                            </CardTitle>
                            <CardDescription>
                                Uma análise detalhada do seu perfil, baseada no Eneagrama.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-0 sm:p-0">
                           <TestResults
                             result={{
                               primaryTypeId: user.enneagramResult.id,
                               isTie: user.enneagramV2?.isTie ?? false,
                               tiedTypeIds: user.enneagramV2?.tiedTypeIds ?? null,
                               secondaryTendencyTypeId: user.enneagramV2?.secondaryTendencyTypeId ?? null,
                               wing: user.enneagramV2?.wing ?? null,
                               inconsistentTypeIds: user.enneagramV2?.inconsistentTypeIds ?? [],
                             }}
                             onRetake={handleRetake}
                             nextSteps={<TestNextSteps isAuthenticated />}
                           />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    )
}

export default ProfilePage;
