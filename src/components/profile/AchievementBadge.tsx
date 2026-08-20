
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { Achievement } from "@/data/achievements";

interface AchievementBadgeProps {
    achievement: Achievement;
}

const AchievementBadge = ({ achievement }: AchievementBadgeProps) => {
    const Icon = achievement.icon;
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="flex items-center gap-4 p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors cursor-pointer">
                        <div className="p-2 bg-reward/10 rounded-md">
                           <Icon className="h-6 w-6 text-reward" />
                        </div>
                        <span className="font-semibold">{achievement.title}</span>
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{achievement.description}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

export default AchievementBadge;
