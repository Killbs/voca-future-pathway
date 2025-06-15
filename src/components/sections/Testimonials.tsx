
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
    {
        quote: "A plataforma me ajudou a entender meu caminho. Hoje estou no curso certo e muito mais motivado.",
        name: "Lucas M.",
        age: "17 anos, Estudante",
        avatar: "https://images.unsplash.com/photo-1628157588553-5eeea00af15c?q=80&w=2080&auto=format&fit=crop"
    },
    {
        quote: "Descobri minha vocação e consegui meu primeiro estágio pela plataforma! Foi um divisor de águas.",
        name: "Amanda S.",
        age: "19 anos, Estagiária de UX",
        avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=1961&auto=format&fit=crop"
    },
    {
        quote: "Mudou minha visão de futuro. As trilhas me mostraram exatamente o que estudar e por onde começar.",
        name: "Rafael P.",
        age: "21 anos, Desenvolvedor Jr.",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop"
    },
    {
        quote: "O simulador de carreira foi incrível! Me deu uma clareza que eu não tinha sobre o futuro.",
        name: "Juliana C.",
        age: "18 anos, Vestibulanda",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1974&auto=format&fit=crop"
    }
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="relative overflow-hidden py-20 md:py-28 bg-secondary/20">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(0,0,255,0.05),transparent_70%)]"></div>
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">A galera que já tá no game</h2>
          <p className="text-muted-foreground mt-4 text-lg">Veja o que a galera que usa a plataforma tem a dizer sobre a experiência.</p>
        </div>
        <Carousel 
          opts={{ align: "start", loop: true, }}
          className="w-full max-w-6xl mx-auto"
        >
          <CarouselContent className="-ml-4">
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <div className="p-1 h-full">
                  <Card className="bg-background border-border p-6 flex flex-col justify-between h-full">
                    <CardContent className="p-0 flex flex-col items-center text-center flex-grow">
                      <Avatar className="w-24 h-24 mb-4 border-4 border-primary/50">
                        <AvatarImage src={testimonial.avatar} alt={testimonial.name} className="object-cover" />
                        <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <p className="text-muted-foreground mb-6 font-light italic text-base">"{testimonial.quote}"</p>
                      <div className="mt-auto">
                        <p className="font-semibold text-lg">{testimonial.name}</p>
                        <p className="text-sm text-muted-foreground">{testimonial.age}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden md:inline-flex" />
          <CarouselNext className="hidden md:inline-flex" />
        </Carousel>
      </div>
    </section>
  )
}

export default Testimonials;
