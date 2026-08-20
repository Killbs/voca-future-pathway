
import { mascots } from "@/data/mascots";
import ProfileCard from "./ProfileCard";
import { Bot } from "lucide-react";

interface MascotDisplayProps {
    mascotId: number | null;
}

const MascotDisplay = ({ mascotId }: MascotDisplayProps) => {
    const mascot = mascots.find(m => m.id === mascotId);

    if (!mascot) {
        return (
            <ProfileCard icon={Bot} title="Seu Mascote">
                <p className="text-muted-foreground">Complete seu teste para descobrir seu mascote!</p>
            </ProfileCard>
        );
    }

    const MascotIcon = mascot.icon;

    return (
        <ProfileCard icon={Bot} title="Seu Mascote: O Guia da Sua Jornada">
            <div className="flex flex-col items-center text-center gap-4">
                <div className="p-4 rounded-full" style={{ backgroundColor: `hsl(${mascot.hsl} / 0.12)` }}>
                    <MascotIcon className="h-16 w-16" style={{ color: `hsl(${mascot.hsl})` }} />
                </div>
                <div>
                    <h3 className="text-xl font-bold">{mascot.name}</h3>
                    <p className="text-muted-foreground mt-1">{mascot.description}</p>
                </div>
            </div>
        </ProfileCard>
    );
}

export default MascotDisplay;
