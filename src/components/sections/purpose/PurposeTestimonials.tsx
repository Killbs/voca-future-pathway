
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    name: "Julia, 19 anos",
    initials: "J",
    quote: "Eu nunca tinha parado para pensar no que realmente me move. Essa IA me mostrou caminhos que fazem muito mais sentido pra minha vida.",
  },
  {
    name: "Gabriel, 17 anos",
    initials: "G",
    quote: "Descobrir que meu propósito é ajudar pessoas me levou a escolher Psicologia, e isso transformou tudo.",
  },
];

const PurposeTestimonials = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Depoimentos Inspiradores</h2>
          <p className="mt-2 text-lg text-muted-foreground">Veja como outros jovens se encontraram.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="bg-secondary border-border/50">
              <CardContent className="p-6">
                <blockquote className="text-lg italic text-foreground">
                  “{testimonial.quote}”
                </blockquote>
                <div className="flex items-center gap-4 mt-6">
                  <Avatar>
                    <AvatarImage />
                    <AvatarFallback className="bg-primary text-primary-foreground">{testimonial.initials}</AvatarFallback>
                  </Avatar>
                  <p className="font-semibold">{testimonial.name}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PurposeTestimonials;
