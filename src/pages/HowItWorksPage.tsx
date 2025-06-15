
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HowItWorksHero from "@/components/sections/how-it-works/HowItWorksHero";
import DetailedProcess from "@/components/sections/how-it-works/DetailedProcess";
import TechBehind from "@/components/sections/how-it-works/TechBehind";
import ExpectedResults from "@/components/sections/how-it-works/ExpectedResults";
import ProcessFAQ from "@/components/sections/how-it-works/ProcessFAQ";
import HowItWorksCTA from "@/components/sections/how-it-works/HowItWorksCTA";

const HowItWorksPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <HowItWorksHero />
        <DetailedProcess />
        <TechBehind />
        <ExpectedResults />
        <ProcessFAQ />
        <HowItWorksCTA />
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
