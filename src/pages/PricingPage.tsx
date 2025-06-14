
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PricingHero from "@/components/sections/pricing/PricingHero";
import DetailedPricing from "@/components/sections/pricing/DetailedPricing";
import PlanComparison from "@/components/sections/pricing/PlanComparison";
import PricingFAQ from "@/components/sections/pricing/PricingFAQ";

const PricingPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <PricingHero />
        <DetailedPricing />
        <PlanComparison />
        <PricingFAQ />
      </main>
      <Footer />
    </div>
  );
};

export default PricingPage;
