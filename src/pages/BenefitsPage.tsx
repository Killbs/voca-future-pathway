
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BenefitsHero from "@/components/sections/benefits/BenefitsHero";
import DetailedBenefits from "@/components/sections/benefits/DetailedBenefits";

const BenefitsPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <BenefitsHero />
        <DetailedBenefits />
      </main>
      <Footer />
    </div>
  );
};

export default BenefitsPage;
