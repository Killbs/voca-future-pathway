import { Link } from "react-router-dom";
import { ArrowRight, Compass, GraduationCap, RefreshCcw } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const audiences = [
  {
    icon: Compass,
    title: "Vou escolher uma profissão",
    description: "Está no ensino médio ou se preparando para o vestibular? Veja como é um dia de trabalho antes de decidir.",
    action: "Experimentar profissões",
    to: "/simulador",
  },
  {
    icon: GraduationCap,
    title: "Estou em dúvida sobre meu curso",
    description: "Entrou na faculdade e não sabe se acertou? Entenda o que te motiva e compare com o que você estuda hoje.",
    action: "Entender o que me motiva",
    to: "/proposito",
  },
  {
    icon: RefreshCcw,
    title: "Quero mudar de carreira",
    description: "Já tem experiência e pensa em outro caminho? Descubra áreas ligadas ao seu perfil e compare com o que você já sabe fazer.",
    action: "Descobrir minhas áreas",
    to: "/teste",
  },
];

/** "Para quem é" — uma entrada por persona de docs/product.md. */
const Audiences = () => (
  <section aria-labelledby="para-quem-e" className="py-16 md:py-24">
    <div className="container mx-auto px-4 md:px-6">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <h2 id="para-quem-e" className="text-3xl font-bold md:text-4xl">Em que momento você está?</h2>
        <p className="mt-4 text-lg text-muted-foreground">Comece pelo caminho que mais parece com o seu.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {audiences.map(({ icon: Icon, title, description, action, to }) => (
          <Card key={to} className="flex flex-col">
            <CardHeader>
              <Icon className="mb-2 h-8 w-8 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription className="text-base">{description}</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button asChild variant="outline" className="h-auto min-h-11 w-full whitespace-normal">
                <Link to={to}>
                  {action} <ArrowRight className="ml-2 h-4 w-4 shrink-0" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default Audiences;
