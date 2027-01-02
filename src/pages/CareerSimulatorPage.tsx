
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SimulatorHero from "@/components/sections/simulator/SimulatorHero";
import HowSimulatorWorks from "@/components/sections/simulator/HowSimulatorWorks";
import WorkdayShowcase from "@/components/sections/WorkdayShowcase";
import SimulatorCTA from "@/components/sections/simulator/SimulatorCTA";

const CareerSimulatorPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <SimulatorHero />
        <HowSimulatorWorks />
        <WorkdayShowcase id="profissoes" onSimulatorPage />
        <SimulatorCTA />
      </main>
      <Footer />
    </div>
  );
};

export default CareerSimulatorPage;
