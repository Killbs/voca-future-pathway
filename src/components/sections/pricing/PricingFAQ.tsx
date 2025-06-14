
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Posso cancelar meu plano Premium a qualquer momento?",
    answer: "Sim, você pode cancelar sua assinatura a qualquer momento através do seu painel de controle. Seu acesso Premium continuará ativo até o final do período de faturamento atual."
  },
  {
    question: "Qual é a política de reembolso?",
    answer: "Oferecemos uma garantia de satisfação de 7 dias. Se você não estiver satisfeito com o plano Premium nos primeiros 7 dias, entre em contato com nosso suporte para solicitar um reembolso total."
  },
  {
    question: "Como funcionam as sessões de mentoria?",
    answer: "As sessões de mentoria são agendadas online com um de nossos especialistas em carreira. Você poderá escolher o profissional que melhor se adequa às suas necessidades e agendar um horário conveniente."
  },
  {
    question: "O plano para Empresas & Escolas é personalizável?",
    answer: "Totalmente. Entendemos que cada organização tem necessidades únicas. Entre em contato conosco para discutirmos uma solução personalizada que atenda aos seus objetivos e orçamento."
  }
]

const PricingFAQ = () => {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4 md:px-6 max-w-3xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Perguntas Frequentes</h2>
          <p className="text-muted-foreground mt-4 text-lg">Tudo o que você precisa saber sobre nossos planos.</p>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqItems.map((item, index) => (
            <AccordionItem value={`item-${index}`} key={index}>
              <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default PricingFAQ;
