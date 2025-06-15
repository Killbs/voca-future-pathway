
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PurposeHero from "@/components/sections/purpose/PurposeHero";
import HowPurposeWorks from "@/components/sections/purpose/HowPurposeWorks";
import WhatYouDiscover from "@/components/sections/purpose/WhatYouDiscover";
import PurposeBenefits from "@/components/sections/purpose/PurposeBenefits";
import PurposeTestimonials from "@/components/sections/purpose/PurposeTestimonials";
import PurposeFAQ from "@/components/sections/purpose/PurposeFAQ";
import PurposeCTA from "@/components/sections/purpose/PurposeCTA";

const PurposePage = () => {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1">
        <PurposeHero />
        <HowPurposeWorks />
        <WhatYouDiscover />
        <PurposeBenefits />
        <PurposeTestimonials />
        <PurposeFAQ />
        <PurposeCTA />
      </main>
      <Footer />
    </div>
  );
};

export default PurposePage;
