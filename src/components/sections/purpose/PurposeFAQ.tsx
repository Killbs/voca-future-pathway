
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Esse teste é sério?",
    answer: "É uma ferramenta de autoconhecimento baseada no Eneagrama. Ela ajuda a refletir, mas não é um diagnóstico nem substitui a orientação de um profissional.",
  },
  {
    question: "Quanto tempo leva?",
    answer: "São 21 perguntas curtas: 12 de escolha e 9 afirmações. Você responde no seu ritmo, em uma única sessão.",
  },
  {
    question: "Preciso pagar?",
    answer: "Não. O teste é gratuito e não exige cadastro.",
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
