
import DashboardLayout from "@/components/layout/DashboardLayout";
import ProfessionCards from "@/components/sections/simulator/ProfessionCards";
import HowSimulatorWorks from "@/components/sections/simulator/HowSimulatorWorks";
import { Gamepad2 } from "lucide-react";

const SimulatorPage = () => {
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
              Experimente o dia a dia de diversas profissões e encontre a que mais combina com você.
            </p>
          </div>
        </div>

        {/* Reusing existing components for a consistent experience */}
        <HowSimulatorWorks />
        <ProfessionCards />
      </div>
    </DashboardLayout>
  );
};

export default SimulatorPage;
