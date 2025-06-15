
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const AccountDeletionSection = () => {
    const { logout } = useAuth();
    
    const handleDeleteAccount = () => {
        toast.error("Sua conta foi permanentemente excluída.");
        // In a real app, this would trigger a backend process.
        // After success, we log the user out.
        setTimeout(() => {
            logout();
        }, 2000);
    }

  return (
    <Card className="border-destructive">
      <CardHeader>
        <CardTitle>Encerramento de Conta</CardTitle>
        <CardDescription>Esta ação é permanente e não pode ser desfeita.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-sm">
            Ao prosseguir, todos os seus dados, incluindo seu perfil, progresso nas trilhas, histórico de simulações e conquistas, serão permanentemente apagados em conformidade com a Lei Geral de Proteção de Dados (LGPD).
        </p>
        <div className="space-y-2">
            <Label htmlFor="feedback">Gostaríamos de saber o motivo da sua saída (opcional):</Label>
            <Textarea id="feedback" placeholder="Sua opinião é importante para nós..." />
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Solicitar exclusão permanente da conta</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Você tem certeza absoluta?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação é irreversível. Todos os seus dados serão apagados para sempre, incluindo seu perfil, progresso, e todas as suas informações.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={handleDeleteAccount}>Confirmar Exclusão</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default AccountDeletionSection;
