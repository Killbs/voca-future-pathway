
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { jobOpportunities } from "@/data/jobOpportunities";
import JobCard from "@/components/opportunities/JobCard";
import JobSearch from "@/components/opportunities/JobSearch";
import JobFilters from "@/components/opportunities/JobFilters";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const OpportunitiesPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedArea, setSelectedArea] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedModality, setSelectedModality] = useState("all");

  const areas = useMemo(() => [...new Set(jobOpportunities.map((job) => job.area))], []);
  const levels = useMemo(() => [...new Set(jobOpportunities.map((job) => job.level))], []);
  const modalities = useMemo(() => [...new Set(jobOpportunities.map((job) => job.modality))], []);

  const filteredJobs = useMemo(() => {
    return jobOpportunities.filter((job) => {
      const searchMatch =
        searchTerm === "" ||
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.description.toLowerCase().includes(searchTerm.toLowerCase());

      const areaMatch = selectedArea === "all" || job.area === selectedArea;
      const levelMatch = selectedLevel === "all" || job.level === selectedLevel;
      const modalityMatch = selectedModality === "all" || job.modality === selectedModality;

      return searchMatch && areaMatch && levelMatch && modalityMatch;
    });
  }, [searchTerm, selectedArea, selectedLevel, selectedModality]);

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedArea("all");
    setSelectedLevel("all");
    setSelectedModality("all");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vagas & Oportunidades</h1>
          <p className="text-muted-foreground mt-2">
            Veja como será a busca de vagas quando esta área abrir.
          </p>
          <p role="note" className="mt-4 rounded-md border border-amber-300 bg-amber-100 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">Em breve. As vagas e empresas abaixo são exemplos fictícios.</p>
        </div>
        
        <Card>
            <CardContent className="p-6 space-y-6">
                <JobSearch searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                <JobFilters
                    areas={areas}
                    levels={levels}
                    modalities={modalities}
                    selectedArea={selectedArea}
                    setSelectedArea={setSelectedArea}
                    selectedLevel={selectedLevel}
                    setSelectedLevel={setSelectedLevel}
                    selectedModality={selectedModality}
                    setSelectedModality={setSelectedModality}
                    clearFilters={clearFilters}
                />
            </CardContent>
        </Card>

        <div>
            <h2 className="text-xl font-semibold mb-4">
                {filteredJobs.length} vagas de exemplo
            </h2>
            {filteredJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredJobs.map((job) => (
                        <JobCard key={job.id} job={job} />
                    ))}
                </div>
            ) : (
                <Card className="text-center py-12">
                  <CardHeader>
                    <CardTitle>Nenhuma vaga encontrada</CardTitle>
                    <CardDescription>Tente ajustar seus filtros ou limpar a busca para ver mais oportunidades.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button onClick={clearFilters}>Limpar Filtros e Busca</Button>
                  </CardContent>
                </Card>
            )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OpportunitiesPage;
