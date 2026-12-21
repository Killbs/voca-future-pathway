
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SimulatorHero from "@/components/sections/simulator/SimulatorHero";
import HowSimulatorWorks from "@/components/sections/simulator/HowSimulatorWorks";
import ProfessionCards from "@/components/sections/simulator/ProfessionCards";
import SimulatorCTA from "@/components/sections/simulator/SimulatorCTA";

const CareerSimulatorPage = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <SimulatorHero />
        <HowSimulatorWorks />
        <ProfessionCards id="profissoes" isPreview isAuthenticated={isAuthenticated} />
        <SimulatorCTA />
      </main>
      <Footer />
    </div>
  );
};

export default CareerSimulatorPage;
