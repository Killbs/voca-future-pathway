
import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { scrollToSection } from "@/lib/scrollToSection";
import { mentors } from "@/data/mentors";
import { communities } from "@/data/communities";
import MentorCard from "@/components/mentorship/MentorCard";
import CommunityCard from "@/components/mentorship/CommunityCard";
import MentorFilters from "@/components/mentorship/MentorFilters";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CheckCircle, Lightbulb, Users, Network } from "lucide-react";

const MentorshipPage = () => {
  const [selectedArea, setSelectedArea] = useState("Todos");

  const filteredMentors = useMemo(() => {
    if (selectedArea === "Todos") {
      return mentors;
    }
    return mentors.filter((mentor) => mentor.areas.includes(selectedArea));
  }, [selectedArea]);

  const benefits = [
    {
      icon: Lightbulb,
      text: "Clareza na carreira com apoio de quem vive o mercado.",
    },
    {
      icon: Users,
      text: "Rede de apoio para trocar experiências e aprender.",
    },
    {
      icon: Network,
      text: "Networking que abre portas para novas oportunidades.",
    },
    {
      icon: CheckCircle,
      text: "Eventos, desafios e mentorias exclusivas para membros.",
    },
  ];

  const faqItems = [
    {
      question: "Como funciona a mentoria?",
      answer: "É simples! Escolha seu mentor, verifique a disponibilidade de horários e agende uma sessão online diretamente pela plataforma. Você receberá um link para a chamada de vídeo."
    },
    {
      question: "A comunidade é paga?",
      answer: "Não, o acesso à comunidade é um benefício gratuito para todos os usuários da plataforma. Queremos que você se conecte e cresça sem barreiras."
    },
    {
      question: "Posso participar de mais de uma comunidade?",
      answer: "Sim! Incentivamos que você participe de todas as comunidades que fizerem sentido para sua jornada. O conhecimento é plural!"
    },
    {
      question: "E se eu não encontrar um mentor na minha área?",
      answer: "Estamos sempre expandindo nossa rede. Se não encontrar um mentor ideal, você pode nos enviar uma solicitação através da plataforma e faremos o possível para encontrar novos especialistas."
    }
  ];

  return (
    <DashboardLayout>
      <div className="space-y-20 md:space-y-28 py-8">
        {/* Hero Section */}
        <section className="text-center animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight brand-gradient-text mb-4">
            Acelere sua Jornada.
          </h1>
          <p className="text-xl md:text-2xl font-light mb-2">
            Aprenda com quem já vive sua futura profissão.
          </p>
          <p className="max-w-3xl mx-auto text-muted-foreground mb-8">
            Conecte-se com mentores do mercado e participe de comunidades que te ajudam a crescer, trocar experiências e se desenvolver.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" onClick={() => scrollToSection("mentors")}>Encontrar meu Mentor</Button>
            <Button size="lg" variant="outline" onClick={() => scrollToSection("communities")}>Acessar a Comunidade</Button>
          </div>
        </section>

        {/* Mentors Section */}
        <section id="mentors" className="scroll-mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Escolha seu Mentor e Agende uma Conversa Transformadora</h2>
            <p className="max-w-2xl mx-auto text-muted-foreground mt-2">
              Nossos mentores são profissionais que estão atuando no mercado, prontos para te ajudar a tomar decisões, entender sua profissão e acelerar sua jornada.
            </p>
          </div>
          <MentorFilters selectedArea={selectedArea} setSelectedArea={setSelectedArea} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMentors.map((mentor) => (
              <MentorCard key={mentor.id} mentor={mentor} />
            ))}
          </div>
        </section>

        {/* Communities Section */}
        <section id="communities" className="scroll-mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Participe de uma Comunidade que Impulsiona sua Jornada</h2>
            <p className="max-w-2xl mx-auto text-muted-foreground mt-2">
              Encontre pessoas na mesma jornada, troque experiências, participe de eventos, desafios e desenvolva suas habilidades junto com quem entende sua realidade.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {communities.map((community) => (
              <CommunityCard key={community.id} community={community} />
            ))}
          </div>
        </section>

        {/* Benefits Section */}
        <section>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center bg-muted/40 p-8 rounded-lg">
            <div className="space-y-4">
                <h2 className="text-3xl font-bold">Benefícios que te levam mais longe</h2>
                <p className="text-muted-foreground">
                    Ao participar da nossa rede, você tem acesso a ferramentas e conexões que fazem a diferença no seu futuro profissional.
                </p>
            </div>
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="flex-1 text-muted-foreground">{benefit.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Perguntas Frequentes</h2>
          </div>
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
                 <AccordionItem key={index} value={`item-${index + 1}`}>
                   <AccordionTrigger className="text-lg text-left">{item.question}</AccordionTrigger>
                   <AccordionContent className="text-muted-foreground">
                     {item.answer}
                   </AccordionContent>
                 </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="text-center bg-primary/5 p-12 rounded-lg">
          <h2 className="text-3xl font-bold mb-4">Sua jornada fica mais leve quando você não anda sozinho.</h2>
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <Button size="lg" onClick={() => scrollToSection("mentors")}>Encontrar um Mentor</Button>
            <Button size="lg" variant="outline" onClick={() => scrollToSection("communities")}>Participar da Comunidade</Button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default MentorshipPage;
