
import ComingSoonButton from "@/components/common/ComingSoonButton";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUserSetting } from "@/hooks/useUpdateUserSetting";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";

const personalDataSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
});

const PersonalDataSection = () => {
    const { user } = useAuth();
    const saveSetting = useUpdateUserSetting();

    const form = useForm<z.infer<typeof personalDataSchema>>({
        resolver: zodResolver(personalDataSchema),
        defaultValues: {
            name: user?.name || "",
        },
    });

    const onSubmit = async (data: z.infer<typeof personalDataSchema>) => {
        if (!user) return;
        await saveSetting(data, "Dados pessoais atualizados com sucesso!");
    };

    if (!user) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Dados Pessoais</CardTitle>
                <CardDescription>Atualize suas informações pessoais e de perfil.</CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={user.avatarUrl} alt={user.name} />
                                <AvatarFallback>{user.name?.split(' ').map(n => n[0]).join('').toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                                <ComingSoonButton>Alterar Foto</ComingSoonButton>
                                <p className="text-xs text-muted-foreground mt-2">JPG, GIF ou PNG. Máximo de 800K.</p>
                            </div>
                        </div>

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome Completo</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Seu nome completo" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="space-y-2">
                          <Label>E-mail</Label>
                          <Input type="email" value={user.email} disabled />
                          {/* TODO(auth real, corte seguinte): troca de e-mail é operação de auth
                              (exige reverificação via Supabase), não um PATCH /me comum. Endpoint
                              e fluxo de reverificação ficaram fora deste corte — ver backend/README.md. */}
                        </div>

                        <div className="space-y-2">
                          <Label>Senha</Label>
                          <ComingSoonButton>Alterar senha</ComingSoonButton>
                        </div>
                    </CardContent>
                    <CardFooter className="border-t px-6 py-4">
                        <Button type="submit">Salvar Alterações</Button>
                    </CardFooter>
                </form>
            </Form>
        </Card>
    );
};

export default PersonalDataSection;
