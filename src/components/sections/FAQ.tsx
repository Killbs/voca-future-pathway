
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "O teste é confiável?",
    answer: "Sim, nosso teste foi desenvolvido e validado por psicólogos e especialistas em carreira para garantir resultados precisos e úteis."
  },
  {
    question: "Quanto tempo leva para fazer o teste?",
    answer: "O teste é rápido e dinâmico, projetado para ser concluído em apenas 10 a 15 minutos."
  },
  {
    question: "É apenas um teste vocacional?",
    answer: "Não! O teste é apenas o começo. Oferecemos um ecossistema completo com trilhas de aprendizado, mentoria, networking e vagas de emprego."
  },
  {
    question: "Existe uma versão gratuita?",
    answer: "Sim, o teste vocacional básico é 100% gratuito e já oferece ótimos insights para você começar sua jornada."
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Perguntas Frequentes</h2>
        </div>
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-lg text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
