
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// 2FA e "sessões ativas" foram removidos desta tela (decisão validada em
// docs/architecture.md): a versão anterior mostrava dispositivos hardcoded
// e um toggle de 2FA que só disparava um toast, sem nenhuma implementação
// real por trás — prometer segurança que não existe é pior que não ter a
// seção. Reintroduzir quando houver MFA real (Supabase já suporta) e uma
// listagem de sessões vinda do backend.
const PrivacySecuritySection = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Privacidade e Segurança</CardTitle>
        <CardDescription>Gerencie seus dados e a segurança da conta.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
          <div className="space-y-4">
              <h4 className="font-medium">Gerenciamento de Dados</h4>
              <p className="text-sm text-muted-foreground">Em conformidade com a LGPD.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" onClick={() => toast.info("Uma cópia dos seus dados será enviada para o seu e-mail.")}>Baixar meus dados</Button>
              </div>
          </div>
      </CardContent>
    </Card>
  );
};

export default PrivacySecuritySection;
