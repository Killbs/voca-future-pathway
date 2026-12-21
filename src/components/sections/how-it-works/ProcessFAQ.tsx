
import { coverage } from "@/data/coverage";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Quanto tempo leva para fazer o teste?",
    answer: "São 21 perguntas curtas: 12 de escolha e 9 afirmações. Você responde no seu ritmo, em uma única sessão."
  },
  {
    question: "O resultado é realmente confiável?",
    answer: "Ele é uma ferramenta de autoconhecimento baseada no Eneagrama: ajuda você a refletir sobre suas motivações e seu estilo de trabalho. Não é um diagnóstico nem prevê sucesso em uma profissão. Use o resultado como ponto de partida para pesquisar carreiras."
  },
  {
    question: "O que acontece se eu não gostar das carreiras sugeridas?",
    answer: `Tudo bem: o resultado é um ponto de partida. Você pode experimentar qualquer uma das ${coverage.simulations} simulações, mesmo as que não aparecem na sua persona, e ver do que gosta na prática.`
  },
  {
    question: "O que acontece com minhas respostas?",
    answer: "Sem conta, o resultado fica só no seu navegador e some quando você fecha a aba. Ao criar a conta, ele passa a fazer parte do seu perfil. Você pode excluir a conta em Configurações."
  }
];

const ProcessFAQ = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Dúvidas Sobre o Processo?</h2>
          <p className="text-muted-foreground mt-4 text-lg">Esclarecemos as perguntas mais comuns para que você comece com total confiança.</p>
        </div>
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-lg hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default ProcessFAQ;
