
import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

type Mentor = {
  id: number;
  name: string;
  avatar: string;
  title: string;
  company: string;
  description: string;
  areas: string[];
  tags: string[];
};

interface MentorCardProps {
  mentor: Mentor;
}

const MentorCard = ({ mentor }: MentorCardProps) => {
  return (
    <Card className="flex flex-col h-full transform transition-all duration-300 hover:scale-105 hover:shadow-xl animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <Avatar className="h-16 w-16 border-2 border-primary/20">
          <AvatarImage src={mentor.avatar} alt={mentor.name} />
          <AvatarFallback>{mentor.name.substring(0, 2)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <CardTitle>{mentor.name}</CardTitle>
          <CardDescription className="flex items-center gap-2 pt-1">
            <Briefcase className="h-4 w-4" /> {mentor.title} @ {mentor.company}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm mb-4">{mentor.description}</p>
        <div className="flex flex-wrap gap-2">
          {mentor.tags.map((tag) => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <ComingSoonButton className="w-full">Agendar Mentoria</ComingSoonButton>
      </CardFooter>
    </Card>
  );
};

export default MentorCard;
