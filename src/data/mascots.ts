
import { BrainCircuit, Feather, Heart, Bot, Shield, Compass, Gem, Lightbulb, Users } from "lucide-react";
import { ElementType } from "react";

export interface Mascot {
    id: number;
    name: string;
    description: string;
    icon: ElementType;
    enneagramId: number;
}

export const mascots: Mascot[] = [
    { id: 1, name: "O Arquiteto", description: "Construtor de sistemas e ordem.", icon: BrainCircuit, enneagramId: 1 },
    { id: 2, name: "O Conector", description: "Une pessoas e corações.", icon: Heart, enneagramId: 2 },
    { id: 3, name: "A Estrela", description: "Brilha e alcança o sucesso.", icon: Gem, enneagramId: 3 },
    { id: 4, name: "O Artista", description: "Expressa a beleza única do mundo.", icon: Feather, enneagramId: 4 },
    { id: 5, name: "O Sábio", description: "Um poço de conhecimento e análise.", icon: Bot, enneagramId: 5 },
    { id: 6, name: "O Guardião", description: "Protege e guia com lealdade.", icon: Shield, enneagramId: 6 },
    { id: 7, name: "O Explorador", description: "Busca novas aventuras e ideias.", icon: Compass, enneagramId: 7 },
    { id: 8, name: "O Líder", description: "Comanda com força e assertividade.", icon: Lightbulb, enneagramId: 8 },
    { id: 9, name: "O Diplomata", description: "Harmoniza e cria a paz.", icon: Users, enneagramId: 9 },
];
