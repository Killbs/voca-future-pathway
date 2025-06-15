
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface JobSearchProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

const JobSearch = ({ searchTerm, setSearchTerm }: JobSearchProps) => {
  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Buscar por cargo, empresa ou palavra-chave..."
        className="pl-10"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
  );
};

export default JobSearch;
