
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Posso cancelar meu plano Premium a qualquer momento?",
    answer: "Sim. Ainda não abrimos assinaturas; quando abrirmos, você poderá cancelar quando quiser e manter o acesso até o fim do período pago."
  },
  {
    question: "Qual é a política de reembolso?",
    answer: "Ainda não há cobrança na plataforma. As condições de reembolso serão publicadas aqui antes da abertura das assinaturas."
  },
  {
    question: "Como funcionam as sessões de mentoria?",
    answer: "As mentorias ainda não existem. Planejamos que você escolha um profissional e agende uma conversa on-line."
  },
  {
    question: "Como funciona o plano para escolas?",
    answer: "O valor previsto é por aluno, por mês. A contratação ainda não está aberta. Na versão de demonstração, dá para criar uma conta de escola e conhecer o painel de turmas."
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
