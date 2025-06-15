
import { Award, BookOpen, Target, Star, Coffee, MessageSquare } from "lucide-react";

export interface Achievement {
    id: number;
    title: string;
    description: string;
    icon: React.ElementType;
}

export const allAchievements: Achievement[] = [
    { id: 1, title: "Primeira Jornada", description: "Completou o teste vocacional.", icon: Award },
    { id: 2, title: "Explorador de Carreiras", description: "Simulou 3 carreiras diferentes.", icon: BookOpen },
    { id: 3, title: "Visionário", description: "Criou um plano de visão de futuro.", icon: Target },
    { id: 4, title: "Mente Curiosa", description: "Leu 5 artigos da nossa base.", icon: Star },
    { id: 5, title: "Madrugador", description: "Acessou a plataforma antes das 8h.", icon: Coffee },
    { id: 6, title: "Comunicativo", description: "Interagiu na comunidade.", icon: MessageSquare },
];
