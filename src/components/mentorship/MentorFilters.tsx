
import { Button } from "@/components/ui/button";
import { mentorAreas } from "@/data/mentors";

interface MentorFiltersProps {
  selectedArea: string;
  setSelectedArea: (area: string) => void;
}

const MentorFilters = ({ selectedArea, setSelectedArea }: MentorFiltersProps) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
      {mentorAreas.map((area) => (
        <Button
          key={area.name}
          variant={selectedArea === area.name ? "default" : "outline"}
          onClick={() => setSelectedArea(area.name)}
          className="rounded-full transition-all duration-300"
        >
          <area.icon className="mr-2 h-4 w-4" />
          {area.name}
        </Button>
      ))}
    </div>
  );
};

export default MentorFilters;
