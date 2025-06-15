
const FAQHero = () => {
  return (
    <section className="relative pt-32 pb-20 md:pt-48 md:pb-24 text-center">
      <div className="absolute inset-0 -z-10 bg-grid-white/[0.05]"></div>
      <div className="absolute top-0 left-0 right-0 h-[400px] bg-gradient-to-b from-primary/10 via-transparent to-transparent -z-10"></div>
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s]">
          Perguntas Frequentes
        </h1>
        <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 animate-[fade-in-up_0.7s]">
          Encontre respostas para as suas dúvidas sobre nossa plataforma, testes e planos.
        </p>
      </div>
    </section>
  );
};

export default FAQHero;
