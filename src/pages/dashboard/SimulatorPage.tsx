
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Gamepad2 } from "lucide-react";
import WorkdayGrid from "@/components/workday/WorkdayGrid";
import { usePortrait } from "@/features/portrait/usePortrait";
import PersonaSimulator from "@/components/sections/simulator/PersonaSimulator";

const SimulatorPage = () => {
  const portrait = usePortrait();
  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-4 animate-fade-in">
          <div className="bg-primary/10 text-primary p-3 rounded-lg">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Simulador de Carreiras</h1>
            <p className="text-muted-foreground">
              Sua jornada profissional personalizada começa aqui.
            </p>
          </div>
        </div>
        
        {portrait && (
          <section aria-labelledby="formato-atualizado">
            <h2 id="formato-atualizado" className="text-xl font-semibold">Viva um dia de trabalho</h2>
            <p className="mb-4 mt-1 text-muted-foreground">Quatro casos no formato atualizado: converse, analise documentos, decida e receba devolutiva.</p>
            <WorkdayGrid userId={portrait.user.id} suggestions={portrait.suggestions} />
          </section>
        )}

        <div className="mt-4">
            <PersonaSimulator />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SimulatorPage;
