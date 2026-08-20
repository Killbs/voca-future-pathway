
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUserSetting } from "@/hooks/useUpdateUserSetting";

const JourneyPreferencesSection = () => {
    const { user } = useAuth();
    const saveSetting = useUpdateUserSetting();

    const handleResetJourney = () => {
        // Here you would implement the logic to reset user's journey data
        // For now, we just show a toast
        toast.success("Sua jornada foi reiniciada com sucesso!");
    }

    const handleObjectiveChange = (value: 'Explorar' | 'Escolher profissão' | 'Me desenvolver' | 'Buscar vaga') => {
        if(!user) return;
        saveSetting({ journeyObjective: value }, "Seu objetivo foi atualizado!");
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferências de Jornada</CardTitle>
        <CardDescription>Personalize sua experiência na plataforma.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h4 className="font-medium">Atualizar ou Refazer</h4>
            <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" onClick={() => toast.info("Funcionalidade em desenvolvimento.")}>Recalcular Persona Profissional</Button>
                <Button variant="outline" onClick={() => toast.info("Funcionalidade em desenvolvimento.")}>Refazer Simulações</Button>
            </div>
        </div>
        <div className="space-y-4">
            <h4 className="font-medium">Reset de Jornada</h4>
            <p className="text-sm text-muted-foreground">Isso irá apagar seu histórico de trilhas, mentorias e simulações. Esta ação não pode ser desfeita.</p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Quero começar do zero</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação é irreversível e irá apagar permanentemente todo o seu progresso na jornada, incluindo trilhas, histórico de simulações e recomendações.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetJourney}>Sim, quero começar do zero</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
        <div className="space-y-4">
            <h4 className="font-medium">Meu foco atual é...</h4>
            <RadioGroup 
                defaultValue={user?.journeyObjective} 
                onValueChange={handleObjectiveChange}
                className="space-y-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Explorar" id="r1" />
                <Label htmlFor="r1">Explorar novas possibilidades de carreira.</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Escolher profissão" id="r2" />
                <Label htmlFor="r2">Escolher uma profissão para seguir.</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Me desenvolver" id="r3" />
                <Label htmlFor="r3">Me desenvolver na minha área atual.</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Buscar vaga" id="r4" />
                <Label htmlFor="r4">Buscar uma oportunidade no mercado.</Label>
              </div>
            </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
};

export default JourneyPreferencesSection;
