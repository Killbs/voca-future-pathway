
import ComingSoonButton from "@/components/common/ComingSoonButton";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { PLAN_PRICES } from "@/data/plans";

const DetailedPricing = () => {
  return (
    <section className="pb-20 md:pb-28">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Gratuito</CardTitle>
              <CardDescription>Para dar o primeiro passo e explorar seu potencial.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-4xl font-bold">R$0<span className="text-sm font-normal text-muted-foreground">/para sempre</span></p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Teste Vocacional Básico</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Recomendações de carreira</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Acesso a artigos e guias</li>
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" asChild><Link to="/teste">Começar agora</Link></Button>
            </CardFooter>
          </Card>

          <Card className="border-primary ring-2 ring-primary shadow-lg">
            <CardHeader>
              <CardTitle>Premium</CardTitle>
              <CardDescription>Para uma análise profunda e direcionamento completo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-4xl font-bold">{PLAN_PRICES.premium}<span className="text-sm font-normal text-muted-foreground">/mês</span></p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Relatórios vocacionais completos</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Análise de perfil comportamental</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Sessões de mentoria com especialistas</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Trilhas de aprendizagem personalizadas</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Acesso a vagas exclusivas</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Suporte prioritário</li>
              </ul>
            </CardContent>
            <CardFooter>
              <ComingSoonButton className="w-full">Assinar Premium</ComingSoonButton>
            </CardFooter>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Empresas & Escolas</CardTitle>
              <CardDescription>Soluções para orientar grupos e equipes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-4xl font-bold">{PLAN_PRICES.schoolPerStudent}<span className="text-sm font-normal text-muted-foreground">/aluno por mês</span></p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Soluções para orientação vocacional em escolas</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Licenciamento da plataforma para empresas</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Dashboard de acompanhamento de talentos</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary"/>Workshops e palestras</li>
              </ul>
            </CardContent>
            <CardFooter>
              <ComingSoonButton className="w-full">Entre em contato</ComingSoonButton>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DetailedPricing;
