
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
        answer: "O teste é rápido e dinâmico, projetado para ser concluído em apenas 10 a 15 minutos. As perguntas são diretas para capturar suas preferências e habilidades de forma eficiente."
      },
      {
        question: "O que recebo após concluir o teste gratuito?",
        answer: "Ao final do teste gratuito, você receberá um relatório resumido com as 3 principais áreas de carreira que mais combinam com você, além de insights sobre seus pontos fortes e interesses."
      }
    ]
  },
  {
    category: "Planos e Pagamentos",
    faqs: [
       {
        question: "Quais são as diferenças entre os planos?",
        answer: "O plano Gratuito oferece o teste vocacional básico. O plano Premium desbloqueia relatórios detalhados, trilhas de aprendizado personalizadas, acesso a mentores e networking. O plano Empresas é voltado para soluções corporativas e educacionais."
      },
      {
        question: "Posso cancelar meu plano a qualquer momento?",
        answer: "Sim, você pode cancelar sua assinatura a qualquer momento através do seu painel de controle. O acesso aos recursos premium continuará até o final do período de faturamento já pago."
      },
      {
        question: "Quais formas de pagamento são aceitas?",
        answer: "Aceitamos os principais cartões de crédito (Visa, MasterCard, American Express) e também pagamentos via Pix para facilitar sua compra."
      }
    ]
  },
  {
    category: "Plataforma e Recursos",
    faqs: [
      {
        question: "A plataforma é apenas um teste vocacional?",
        answer: "Não! O teste é apenas o começo. Oferecemos um ecossistema completo com trilhas de aprendizado, mentoria com profissionais do mercado, networking e um banco de vagas de emprego direcionadas ao seu perfil."
      },
      {
        question: "Como funcionam as trilhas de aprendizado?",
        answer: "Com base nos seus resultados, nossa IA cria um plano de estudos personalizado com cursos, artigos e vídeos para desenvolver as habilidades necessárias para a carreira escolhida. Você pode acompanhar seu progresso e ganhar certificados."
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
