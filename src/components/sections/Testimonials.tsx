
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
    {
        quote: "A plataforma me ajudou a entender meu caminho. Hoje estou no curso certo e muito mais motivado.",
        name: "Lucas",
        age: "17 anos"
    },
    {
        quote: "Descobri minha vocação e consegui meu primeiro estágio pela plataforma! Foi um divisor de águas.",
        name: "Amanda",
        age: "19 anos"
    },
    {
        quote: "Mudou minha visão de futuro. As trilhas me mostraram exatamente o que estudar e por onde começar.",
        name: "Rafael",
        age: "21 anos"
    }
];

const Testimonials = () => {
  return (
    <section id="testimonials" className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Histórias de quem encontrou seu caminho</h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="bg-secondary border-border p-6 flex flex-col justify-between">
              <CardContent className="p-0">
                <p className="text-muted-foreground mb-4">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.age}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials;
