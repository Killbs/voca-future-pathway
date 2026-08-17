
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
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const AccountDeletionSection = () => {
    const { deleteAccount } = useAuth();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        try {
            // DELETE /me real (LGPD Art. 18) — apaga profile/sensitive_data/consents
            // em cascade e o usuário no Supabase Auth, depois desloga.
            await deleteAccount();
        } catch (error) {
            setIsDeleting(false);
            toast.error(
                error instanceof Error
                    ? `Não foi possível excluir sua conta: ${error.message}`
                    : "Não foi possível excluir sua conta. Tente novamente.",
            );
        }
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
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={handleDeleteAccount}
                disabled={isDeleting}
              >
                {isDeleting ? "Excluindo..." : "Confirmar Exclusão"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};

export default AccountDeletionSection;
