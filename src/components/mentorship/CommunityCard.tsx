
import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, LucideIcon } from "lucide-react";

type Community = {
  id: number;
  name: string;
  description: string;
  members: string;
  icon: LucideIcon;
  activeTopics: string[];
};

interface CommunityCardProps {
  community: Community;
}

const CommunityCard = ({ community }: CommunityCardProps) => {
  return (
    <Card className="flex flex-col h-full transform transition-all duration-300 hover:shadow-lg animate-fade-in">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <community.icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle>{community.name}</CardTitle>
            <CardDescription>{community.members}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm mb-4">{community.description}</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {community.activeTopics.map((topic) => (
            <li key={topic} className="flex items-start gap-2">
              <ChevronRight className="h-4 w-4 mt-1 text-primary flex-shrink-0" />
              <span>{topic}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <ComingSoonButton className="w-full">Entrar na Comunidade</ComingSoonButton>
      </CardFooter>
    </Card>
  );
};

export default CommunityCard;
