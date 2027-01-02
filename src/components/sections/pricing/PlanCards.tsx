import { Check, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FREE_TODAY, PLAN_PRICES, PREMIUM_PLANNED, SCHOOL_PLANNED } from "@/data/plans";

const Items = ({ items, planned = false }: { items: readonly string[]; planned?: boolean }) => {
  const Icon = planned ? Clock : Check;
  return <ul className="space-y-2">{items.map((item) => <li key={item} className="flex items-start gap-2"><Icon className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>)}</ul>;
};

/** Hoje só existe o plano gratuito. Os pagos aparecem como planejados, sem botão de compra. */
const PlanCards = () => (
  <div className="grid items-start gap-8 lg:grid-cols-3">
    <Card className="border-primary shadow-lg ring-2 ring-primary">
      <CardHeader><CardTitle>Gratuito</CardTitle><CardDescription>Disponível hoje</CardDescription></CardHeader>
      <CardContent className="space-y-4"><p className="text-4xl font-bold">R$0</p><Items items={FREE_TODAY} /></CardContent>
      <CardFooter><Button className="w-full" asChild><Link to="/teste">Começar agora</Link></Button></CardFooter>
    </Card>
    <Card>
      <CardHeader><CardTitle>Premium</CardTitle><CardDescription>Planejado. Ainda não está à venda.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-4xl font-bold">{PLAN_PRICES.premium}<span className="text-sm font-normal text-muted-foreground">/mês, preço previsto</span></p>
        <p className="font-medium">Tudo do gratuito e, quando abrir:</p>
        <Items items={PREMIUM_PLANNED} planned />
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Escolas</CardTitle><CardDescription>Em teste. Ainda não está à venda.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-4xl font-bold">{PLAN_PRICES.schoolPerStudent}<span className="text-sm font-normal text-muted-foreground">/aluno por mês, preço previsto</span></p>
        <p className="font-medium">Tudo do gratuito para os alunos e, para a escola:</p>
        <Items items={SCHOOL_PLANNED} planned />
      </CardContent>
    </Card>
  </div>
);

export default PlanCards;
