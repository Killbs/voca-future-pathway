
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Gamepad2 } from "lucide-react";
import PersonaSimulator from "@/components/sections/simulator/PersonaSimulator";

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
              Sua jornada profissional personalizada começa aqui.
            </p>
          </div>
        </div>
        
        <div className="mt-4">
            <PersonaSimulator />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SimulatorPage;
