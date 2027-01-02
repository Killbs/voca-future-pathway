import { Briefcase, BrainCircuit, BookOpen, Compass, FileText, Gamepad2, Rocket, Sparkles, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { coverage } from "@/data/coverage";

const FREE = "Sem cadastro";
const ACCOUNT = "Com conta grátis";

const available = [
  {
    icon: Rocket,
    title: "Teste vocacional",
    access: FREE,
    description: "São 21 perguntas baseadas no Eneagrama, sobre o que te motiva e seu jeito de trabalhar. O resultado aparece na hora.",
  },
  {
    icon: BrainCircuit,
    title: "Sua persona profissional",
    access: FREE,
    description: "Entre nove perfis, você vê o que mais combina com suas respostas: competências, estilo de trabalho e quatro carreiras para pesquisar.",
  },
  {
    icon: Gamepad2,
    title: "Um dia na profissão",
    access: ACCOUNT,
    description: `Escolha entre ${coverage.simulations} simulações de trabalho. RH, Dev de Software, Advocacia e Marketing já estão no formato atualizado: você passa uma manhã na empresa, conversa com colegas, decide e recebe devolutiva.`,
  },
  {
    icon: Compass,
    title: "Teste de interesses",
    access: ACCOUNT,
    description: "Depois da persona, responda ao RIASEC e descubra que tipo de atividade mais te atrai.",
  },
  {
    icon: TrendingUp,
    title: "Salário, futuro e formação",
    access: ACCOUNT,
    description: `Estimativas de salário e tendências para ${coverage.market} profissões, e cursos e graduações para ${coverage.education}, por enquanto.`,
  },
  {
    icon: FileText,
    title: "Relatório do seu perfil",
    access: ACCOUNT,
    description: "Reúne sua persona, pontos fortes, o que desenvolver e carreiras em um só lugar, para consultar ou mostrar a quem te orienta.",
  },
];

const comingSoon = [
  { icon: Sparkles, title: "Mentorias", description: "Conversas com quem já vive a profissão." },
  { icon: Users, title: "Comunidades", description: "Troca de experiências por área de interesse." },
  { icon: Briefcase, title: "Vagas", description: "Estágios e empregos ligados ao seu perfil." },
  { icon: BookOpen, title: "Trilhas de estudo", description: "Roteiros completos para cada carreira." },
];

const DetailedBenefits = () => {
  return (
    <>
      <section id="detailed-benefits" className="py-20 md:py-28 bg-muted">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">O que você já pode usar</h2>
            <p className="text-muted-foreground mt-4 text-lg">Hoje, tudo isto é gratuito.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {available.map((benefit) => (
              <Card key={benefit.title} className="bg-card border-border flex flex-col">
                <CardHeader>
                  <div className="mb-2 flex items-center justify-between gap-4">
                    <benefit.icon className="h-8 w-8 text-primary shrink-0" aria-hidden="true" />
                    <Badge variant="secondary">{benefit.access}</Badge>
                  </div>
                  <CardTitle className="text-xl">{benefit.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <CardDescription className="text-base">{benefit.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">Menores de 18 anos precisam da autorização do responsável para usar as simulações.</p>
        </div>
      </section>
      <section aria-labelledby="em-breve" className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6">
          <h2 id="em-breve" className="mb-8 text-center text-2xl font-bold">Em breve</h2>
          <ul className="mx-auto grid max-w-4xl gap-x-12 gap-y-6 sm:grid-cols-2">
            {comingSoon.map((item) => (
              <li key={item.title} className="flex items-start gap-4">
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div><p className="font-semibold">{item.title}</p><p className="text-muted-foreground">{item.description}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default DetailedBenefits;
