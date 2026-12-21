
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqItems = [
  {
    question: "Quanto tempo leva para fazer o teste?",
    answer: "O teste foi projetado para ser rápido e eficiente. A maioria das pessoas o completa em cerca de 15 a 20 minutos. Você pode fazer no seu próprio ritmo, sem pressão."
  },
  {
    question: "O resultado é realmente confiável?",
    answer: "Ele é uma ferramenta de autoconhecimento baseada no Eneagrama: ajuda você a refletir sobre suas motivações e seu estilo de trabalho. Não é um diagnóstico nem prevê sucesso em uma profissão. Use o resultado como ponto de partida para pesquisar carreiras."
  },
  {
    question: "O que acontece se eu não gostar das carreiras sugeridas?",
    answer: "Nossos resultados são um ponto de partida, não um destino final. Eles servem para abrir seus horizontes. Se você não se identificar, pode explorar outras áreas dentro do seu perfil ou usar os insights sobre suas habilidades e valores para encontrar outras opções."
  },
  {
    question: "Meus dados estão seguros?",
    answer: "Absolutamente. Levamos sua privacidade a sério. Suas respostas são anônimas e usadas exclusivamente para gerar seu perfil vocacional. Utilizamos criptografia de ponta para proteger todas as informações."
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
