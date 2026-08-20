
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUserSetting } from "@/hooks/useUpdateUserSetting";

const NotificationSettingsSection = () => {
  const { user } = useAuth();
  const saveSetting = useUpdateUserSetting();

  const handleSwitchChange = (key: string, value: boolean) => {
    if(!user) return;
    saveSetting(
      {
        notificationPreferences: {
          ...user?.notificationPreferences,
          [key]: value,
        },
      },
      "Preferência de notificação atualizada.",
    );
  }

  const handleChannelChange = (value: 'email' | 'push' | 'platform') => {
    if(!user) return;
    saveSetting({ notificationChannel: value }, "Canal de notificação atualizado.");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notificações e Alertas</CardTitle>
        <CardDescription>Escolha como e quando você quer ser notificado.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
            <h4 className="font-medium">Ativar/Desativar notificações</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Label htmlFor="new-paths" className="flex flex-col space-y-1">
                    <span>Novas trilhas recomendadas</span>
                </Label>
                <Switch id="new-paths" checked={user?.notificationPreferences?.newPaths} onCheckedChange={(checked) => handleSwitchChange('newPaths', checked)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Label htmlFor="new-jobs" className="flex flex-col space-y-1">
                    <span>Novas vagas compatíveis</span>
                </Label>
                <Switch id="new-jobs" checked={user?.notificationPreferences?.newJobs} onCheckedChange={(checked) => handleSwitchChange('newJobs', checked)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Label htmlFor="community-updates" className="flex flex-col space-y-1">
                    <span>Atualizações na comunidade</span>
                </Label>
                <Switch id="community-updates" checked={user?.notificationPreferences?.communityUpdates} onCheckedChange={(checked) => handleSwitchChange('communityUpdates', checked)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Label htmlFor="mentorship-invites" className="flex flex-col space-y-1">
                    <span>Convites de mentorias</span>
                </Label>
                <Switch id="mentorship-invites" checked={user?.notificationPreferences?.mentorshipInvites} onCheckedChange={(checked) => handleSwitchChange('mentorshipInvites', checked)} />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-4">
                <Label htmlFor="challenges" className="flex flex-col space-y-1">
                    <span>Desafios e eventos</span>
                </Label>
                <Switch id="challenges" checked={user?.notificationPreferences?.challenges} onCheckedChange={(checked) => handleSwitchChange('challenges', checked)} />
              </div>
            </div>
        </div>

        <div className="space-y-4">
            <h4 className="font-medium">Preferência de canal</h4>
            <RadioGroup defaultValue={user?.notificationChannel} onValueChange={handleChannelChange} className="space-y-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="c1" />
                <Label htmlFor="c1">E-mail</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="push" id="c2" />
                <Label htmlFor="c2">Push (mobile)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="platform" id="c3" />
                <Label htmlFor="c3">Notificações na plataforma</Label>
              </div>
            </RadioGroup>
        </div>
      </CardContent>
    </Card>
  );
};

export default NotificationSettingsSection;
