
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BenefitsHero from "@/components/sections/benefits/BenefitsHero";
import HowItWorksCTA from "@/components/sections/how-it-works/HowItWorksCTA";
import DetailedBenefits from "@/components/sections/benefits/DetailedBenefits";

const BenefitsPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <BenefitsHero />
        <DetailedBenefits />
        <HowItWorksCTA />
      </main>
      <Footer />
    </div>
  );
};

export default BenefitsPage;
