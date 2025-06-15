
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FAQHero from "@/components/sections/faq/FAQHero";
import FAQContent from "@/components/sections/faq/FAQContent";

const FAQPage = () => {
  return (
    <div className="bg-background text-foreground flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <FAQHero />
        <FAQContent />
      </main>
      <Footer />
    </div>
  );
};

export default FAQPage;
