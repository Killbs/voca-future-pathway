
import { Check, Minus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  { feature: "Teste Vocacional", free: "Básico", premium: "Completo", business: "Completo" },
  { feature: "Relatórios de Perfil", free: "Simplificado", premium: "Detalhado", business: "Detalhado" },
  { feature: "Análise Comportamental", free: false, premium: true, business: true },
  { feature: "Sessões de Mentoria", free: false, premium: "1 por mês", business: "Customizável" },
  { feature: "Trilhas de Aprendizagem", free: false, premium: true, business: true },
  { feature: "Acesso a Vagas", free: "Limitado", premium: "Ilimitado", business: "Dashboard de Talentos" },
  { feature: "Suporte", free: "Comunidade", premium: "Prioritário", business: "Dedicado" },
];

const PlanComparison = () => {
  return (
    <section className="py-20 md:py-28 bg-secondary/20">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Compare os Planos</h2>
          <p className="text-muted-foreground mt-4 text-lg">Veja lado a lado o que cada plano oferece para você.</p>
        </div>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-6 font-semibold">Recursos</th>
                    <th className="p-6 font-semibold text-center">Gratuito</th>
                    <th className="p-6 font-semibold text-center text-primary">Premium</th>
                    <th className="p-6 font-semibold text-center">Empresas</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((item, index) => (
                    <tr key={index} className="border-b last:border-none">
                      <td className="p-6 font-medium">{item.feature}</td>
                      <td className="p-6 text-center text-muted-foreground">
                        {renderFeature(item.free)}
                      </td>
                      <td className="p-6 text-center text-foreground">
                        {renderFeature(item.premium)}
                      </td>
                      <td className="p-6 text-center text-muted-foreground">
                        {renderFeature(item.business)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

const renderFeature = (value: string | boolean) => {
  if (typeof value === "boolean") {
    return value ? <Check className="h-5 w-5 text-primary mx-auto" /> : <Minus className="h-5 w-5 text-muted-foreground/50 mx-auto" />;
  }
  return value;
};

export default PlanComparison;
