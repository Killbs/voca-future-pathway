
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Smartphone, Monitor } from "lucide-react";

const PrivacySecuritySection = () => {
  const sessions = [
    { device: 'iPhone 14 Pro', type: 'mobile', location: 'São Paulo, BR', date: '14/06/2025', current: true },
    { device: 'MacBook Pro 16"', type: 'desktop', location: 'Rio de Janeiro, BR', date: '12/06/2025', current: false },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Privacidade e Segurança</CardTitle>
        <CardDescription>Gerencie seus dados, sessões e segurança da conta.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
          <div className="space-y-4">
              <h4 className="font-medium">Sessões Ativas</h4>
              <p className="text-sm text-muted-foreground">Estes são os dispositivos que acessaram sua conta recentemente.</p>
              <Card>
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>Dispositivo</TableHead>
                              <TableHead>Localização</TableHead>
                              <TableHead>Data</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {sessions.map((session, index) => (
                              <TableRow key={index}>
                                  <TableCell className="font-medium flex items-center gap-2">
                                      {session.type === 'mobile' ? <Smartphone className="h-4 w-4" /> : <Monitor className="h-4 w-4" />}
                                      {session.device} {session.current && <span className="text-xs text-primary">(Sessão atual)</span>}
                                  </TableCell>
                                  <TableCell>{session.location}</TableCell>
                                  <TableCell>{session.date}</TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </Card>
              <Button variant="outline" onClick={() => toast.success("Você foi desconectado de todos os outros dispositivos.")}>Sair de todas as outras sessões</Button>
          </div>
          
          <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                  <Label htmlFor="2fa" className="font-medium">Autenticação em Dois Fatores (2FA)</Label>
                  <p className="text-xs text-muted-foreground">Aumente a segurança da sua conta.</p>
              </div>
              <Switch id="2fa" onCheckedChange={(checked) => toast.info(`2FA ${checked ? 'ativada' : 'desativada'}.`)} />
          </div>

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
