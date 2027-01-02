
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUserSetting } from "@/hooks/useUpdateUserSetting";
import { useTheme } from "next-themes";

const AccessibilitySettingsSection = () => {
    const { user } = useAuth();
    const saveSetting = useUpdateUserSetting();
    const { theme, setTheme } = useTheme();

    const handleThemeChange = (value: 'light' | 'dark' | 'system') => {
        setTheme(value);
        if(!user) return;
        saveSetting({ accessibilityPreferences: { ...user?.accessibilityPreferences, theme: value }}, "Tema atualizado.");
    }

    const handleSwitchChange = (key: 'animations', value: boolean) => {
        if(!user) return;
        saveSetting(
            {
                accessibilityPreferences: {
                    ...user?.accessibilityPreferences,
                    [key]: value,
                },
            },
            "Preferência de acessibilidade atualizada.",
        );
    }

    const handleFontSizeChange = (value: 'small' | 'medium' | 'large') => {
        if(!user) return;
        saveSetting({ accessibilityPreferences: { ...user?.accessibilityPreferences, fontSize: value }}, "Tamanho da fonte atualizado.");
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Acessibilidade e Experiência</CardTitle>
                <CardDescription>Ajuste a plataforma para suas necessidades visuais e de interação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="space-y-4">
                    <h4 className="font-medium">Aparência</h4>
                     <RadioGroup defaultValue={theme} onValueChange={(v) => handleThemeChange(v as 'light' | 'dark' | 'system')} className="grid grid-cols-3 gap-4">
                        <div>
                            <RadioGroupItem value="light" id="light" className="peer sr-only" />
                            <Label htmlFor="light" className="flex flex-col items-center cursor-pointer justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Claro
                            </Label>
                        </div>
                        <div>
                            <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                            <Label htmlFor="dark" className="flex flex-col items-center cursor-pointer justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Escuro
                            </Label>
                        </div>
                        <div>
                            <RadioGroupItem value="system" id="system" className="peer sr-only" />
                            <Label htmlFor="system" className="flex flex-col items-center cursor-pointer justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                Sistema
                            </Label>
                        </div>
                    </RadioGroup>
                </div>

                <div className="flex items-center justify-between rounded-lg border p-4">
                    <Label htmlFor="animations">Mostrar animações</Label>
                    <Switch id="animations" checked={user?.accessibilityPreferences?.animations ?? true} onCheckedChange={(checked) => handleSwitchChange('animations', checked)} />
                </div>
                
                <div className="space-y-4">
                    <h4 className="font-medium">Tamanho da fonte</h4>
                    <RadioGroup value={user?.accessibilityPreferences?.fontSize ?? 'medium'} onValueChange={(v) => handleFontSizeChange(v as 'small' | 'medium' | 'large')} className="flex space-x-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="small" id="f1" />
                        <Label htmlFor="f1">Pequena</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="medium" id="f2" />
                        <Label htmlFor="f2">Média</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="large" id="f3" />
                        <Label htmlFor="f3">Grande</Label>
                      </div>
                    </RadioGroup>
                </div>
                
            </CardContent>
        </Card>
    );
};

export default AccessibilitySettingsSection;
