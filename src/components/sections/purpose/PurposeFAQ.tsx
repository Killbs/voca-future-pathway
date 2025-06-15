
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Esse teste é sério?",
    answer: "Sim! É baseado em metodologias como Ikigai, Golden Circle e inteligência artificial de última geração. Nosso objetivo é oferecer uma ferramenta de reflexão profunda, mas de forma leve e acessível.",
  },
  {
    question: "Quanto tempo leva?",
    answer: "A jornada de reflexão inicial leva de 5 a 10 minutos. O importante é que você reserve um momento tranquilo para responder com sinceridade.",
  },
  {
    question: "Preciso pagar?",
    answer: "A primeira jornada de propósito é gratuita! Queremos que todos tenham a oportunidade de iniciar essa descoberta. Recursos mais avançados estarão disponíveis em nossos planos.",
  },
];

const PurposeFAQ = () => {
  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto max-w-3xl px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Perguntas Frequentes</h2>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger className="text-lg">{item.question}</AccordionTrigger>
              <AccordionContent className="text-base text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default PurposeFAQ;
