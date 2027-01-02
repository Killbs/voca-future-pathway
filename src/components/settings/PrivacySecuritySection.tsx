import { useState } from 'react';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { leaveClass } from '@/features/school/school';
import { useAuth } from '@/hooks/useAuth';

/**
 * Direitos de acesso e de eliminação (LGPD, art. 18). 2FA e "sessões ativas"
 * seguem fora até existirem de verdade (docs/architecture.md).
 */
const PrivacySecuritySection = () => {
  const { user, exportData, resetJourney } = useAuth();
  const [busy, setBusy] = useState(false);
  const run = async (action: () => Promise<void>, failure: string) => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      console.error(JSON.stringify({ level: 'error', scope: 'privacy', message: failure, error: String(error) }));
      toast.error(`${failure} Tente de novo.`);
    } finally {
      setBusy(false);
    }
  };
  const download = () => run(async () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(await exportData(), null, 2)], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `seu-futuro-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Cópia baixada neste aparelho.');
  }, 'Não foi possível gerar a cópia.');
  const reset = () => run(async () => {
    await resetJourney();
    if (user) leaveClass(user.id);
    toast.success('Pronto: sua jornada recomeçou do zero.');
  }, 'Não foi possível apagar.');

  return (
    <Card>
      <CardHeader><CardTitle>Privacidade e dados</CardTitle><CardDescription>Os dados são seus: você pode levar uma cópia ou apagar.</CardDescription></CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-3">
          <h4 className="font-medium">Baixar meus dados</h4>
          <p className="text-sm text-muted-foreground">Um arquivo com sua conta, testes, interesses, planos e os casos que você viveu, incluindo o que escreveu neles. Guarde em um lugar seguro.</p>
          <Button variant="outline" className="min-h-11" disabled={busy} onClick={download}>Baixar meus dados</Button>
        </div>
        <div className="space-y-3">
          <h4 className="font-medium">Começar do zero</h4>
          <p className="text-sm text-muted-foreground">Apaga testes, interesses, planos e casos. Sua conta continua.</p>
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="outline" className="min-h-11" disabled={busy}>Quero começar do zero</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Apagar toda a sua jornada?</AlertDialogTitle><AlertDialogDescription>Testes, interesses, planos e casos serão apagados de vez. Não dá para desfazer. Se quiser guardar algo, baixe seus dados antes.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={reset}>Sim, apagar</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default PrivacySecuritySection;
