
import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { JobOpportunity } from "@/data/jobOpportunities";
import { Briefcase, MapPin } from "lucide-react";

interface JobCardProps {
  job: JobOpportunity;
}

const JobCard = ({ job }: JobCardProps) => {
  return (
    <Card className="job-card-gradient-bg flex flex-col h-full transform transition-all duration-300 hover:shadow-lg hover:-translate-y-1 animate-fade-in">
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className="bg-primary/10 p-3 rounded-lg">
            <job.logo className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{job.title}</CardTitle>
            <CardDescription className="flex items-center gap-2 pt-1">
              <Briefcase className="h-4 w-4" /> {job.company}
            </CardDescription>
            <CardDescription className="flex items-center gap-2 pt-1">
              <MapPin className="h-4 w-4" /> {job.location}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground text-sm line-clamp-3">{job.description}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <Badge variant="outline">{job.level}</Badge>
          <Badge variant="outline">{job.modality}</Badge>
          <Badge variant="outline">{job.type}</Badge>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <span className="text-xs text-muted-foreground">{job.postedAt}</span>
        <ComingSoonButton>Ver Vaga</ComingSoonButton>
      </CardFooter>
    </Card>
  );
};

export default JobCard;
