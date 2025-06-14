
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HowItWorksHero from "@/components/sections/how-it-works/HowItWorksHero";
import DetailedProcess from "@/components/sections/how-it-works/DetailedProcess";

const HowItWorksPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <HowItWorksHero />
        <DetailedProcess />
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
