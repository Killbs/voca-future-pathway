
import { BrainCircuit, Feather, Heart, Bot, Shield, Compass, Gem, Lightbulb, Users } from "lucide-react";
import { ElementType } from "react";

export interface Mascot {
    id: number;
    name: string;
    description: string;
    icon: ElementType;
    enneagramId: number;
    /** Hue/sat/light própria por tipo — antes todos os 9 mascotes usavam a mesma cor primária. */
    hsl: string;
}

export const mascots: Mascot[] = [
    { id: 1, name: "O Arquiteto", description: "Construtor de sistemas e ordem.", icon: BrainCircuit, enneagramId: 1, hsl: "15 65% 52%" },
    { id: 2, name: "O Conector", description: "Une pessoas e corações.", icon: Heart, enneagramId: 2, hsl: "355 65% 55%" },
    { id: 3, name: "A Estrela", description: "Brilha e alcança o sucesso.", icon: Gem, enneagramId: 3, hsl: "38 92% 55%" },
    { id: 4, name: "O Artista", description: "Expressa a beleza única do mundo.", icon: Feather, enneagramId: 4, hsl: "328 70% 55%" },
    { id: 5, name: "O Sábio", description: "Um poço de conhecimento e análise.", icon: Bot, enneagramId: 5, hsl: "255 50% 58%" },
    { id: 6, name: "O Guardião", description: "Protege e guia com lealdade.", icon: Shield, enneagramId: 6, hsl: "215 55% 50%" },
    { id: 7, name: "O Explorador", description: "Busca novas aventuras e ideias.", icon: Compass, enneagramId: 7, hsl: "175 60% 42%" },
    { id: 8, name: "O Líder", description: "Comanda com força e assertividade.", icon: Lightbulb, enneagramId: 8, hsl: "286 65% 55%" },
    { id: 9, name: "O Diplomata", description: "Harmoniza e cria a paz.", icon: Users, enneagramId: 9, hsl: "145 42% 40%" },
];
