import PlanCards from "@/components/sections/pricing/PlanCards";

const Pricing = () => (
  <section id="pricing" className="py-20 md:py-28">
    <div className="container mx-auto px-4 md:px-6">
      <div className="mx-auto mb-12 max-w-3xl text-center">
        <h2 className="text-3xl font-bold md:text-4xl">Hoje, tudo é gratuito</h2>
        <p className="mt-4 text-lg text-muted-foreground">Os planos pagos ainda estão sendo preparados.</p>
      </div>
      <PlanCards />
    </div>
  </section>
);

export default Pricing;
