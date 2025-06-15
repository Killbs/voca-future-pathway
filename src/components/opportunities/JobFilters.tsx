
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface JobFiltersProps {
  areas: string[];
  levels: string[];
  modalities: string[];
  selectedArea: string;
  setSelectedArea: (area: string) => void;
  selectedLevel: string;
  setSelectedLevel: (level: string) => void;
  selectedModality: string;
  setSelectedModality: (modality: string) => void;
  clearFilters: () => void;
}

const JobFilters = ({
  areas,
  levels,
  modalities,
  selectedArea,
  setSelectedArea,
  selectedLevel,
  setSelectedLevel,
  selectedModality,
  setSelectedModality,
  clearFilters,
}: JobFiltersProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-4">
      <Select value={selectedArea} onValueChange={setSelectedArea}>
        <SelectTrigger>
          <SelectValue placeholder="Área" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as Áreas</SelectItem>
          {areas.map((area) => (
            <SelectItem key={area} value={area}>{area}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={selectedLevel} onValueChange={setSelectedLevel}>
        <SelectTrigger>
          <SelectValue placeholder="Nível" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os Níveis</SelectItem>
          {levels.map((level) => (
            <SelectItem key={level} value={level}>{level}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={selectedModality} onValueChange={setSelectedModality}>
        <SelectTrigger>
          <SelectValue placeholder="Modalidade" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas as Modalidades</SelectItem>
          {modalities.map((modality) => (
            <SelectItem key={modality} value={modality}>{modality}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variant="outline" onClick={clearFilters} className="w-full md:w-auto">
        Limpar Filtros
      </Button>
    </div>
  );
};

export default JobFilters;
