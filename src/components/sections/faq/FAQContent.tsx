
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqSections = [
  {
    category: "Sobre o Teste Vocacional",
    faqs: [
      {
        question: "O teste é confiável?",
        answer: "Ele é uma ferramenta de autoconhecimento baseada no Eneagrama: ajuda você a refletir sobre suas motivações e seu estilo de trabalho. Não é um diagnóstico nem prevê sucesso em uma profissão. Use o resultado como ponto de partida para pesquisar carreiras."
      },
      {
        question: "Quanto tempo leva para fazer o teste?",
        answer: "São 21 perguntas curtas: 12 de escolha e 9 afirmações. Você responde no seu ritmo, em uma única sessão."
      },
      {
        question: "O que recebo após concluir o teste gratuito?",
        answer: "Você vê sua persona profissional, com competências, estilo de trabalho e quatro áreas de afinidade. Se houver empate entre dois perfis, os dois aparecem."
      }
    ]
  },
  {
    category: "Planos e Pagamentos",
    faqs: [
       {
        question: "Quais são as diferenças entre os planos?",
        answer: "O Gratuito inclui o teste vocacional. O Premium reunirá relatórios detalhados, trilhas e mentorias, e o plano Empresas & Escolas atenderá grupos. A contratação dos dois últimos ainda não está aberta."
      },
      {
        question: "Posso cancelar meu plano a qualquer momento?",
        answer: "Sim. Ainda não abrimos assinaturas; quando abrirmos, você poderá cancelar quando quiser e manter o acesso até o fim do período pago."
      },
      {
        question: "Quais formas de pagamento são aceitas?",
        answer: "Ainda não há cobrança na plataforma. As formas de pagamento serão informadas aqui quando a assinatura abrir."
      }
    ]
  },
  {
    category: "Plataforma e Recursos",
    faqs: [
      {
        question: "A plataforma é apenas um teste vocacional?",
        answer: "Não. Além do teste, a conta gratuita dá acesso a simulações de um dia de trabalho e a dados sobre profissões. Mentorias, comunidades e vagas chegam em breve."
      },
      {
        question: "Como funcionam as trilhas de aprendizado?",
        answer: "Hoje você vê carreiras ligadas ao seu perfil e, para algumas delas, sugestões de formação. Os planos de estudo personalizados chegam em breve."
      }
    ]
  }
];


const FAQContent = () => {
  return (
    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          {faqSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="mb-12">
              <h3 className="text-2xl md:text-3xl font-bold mb-6">{section.category}</h3>
              <Accordion type="single" collapsible className="w-full">
                {section.faqs.map((faq, faqIndex) => (
                  <AccordionItem key={faqIndex} value={`item-${sectionIndex}-${faqIndex}`}>
                    <AccordionTrigger className="text-lg text-left">{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-base">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQContent;
