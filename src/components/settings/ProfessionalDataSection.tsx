
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUserSetting } from "@/hooks/useUpdateUserSetting";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Link } from "react-router-dom";

const professionalDataSchema = z.object({
  status: z.enum(['Ensino Médio', 'Universidade', 'Transição de Carreira', 'Já no mercado']),
  targetProfession: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
});

const ProfessionalDataSection = () => {
    const { user } = useAuth();
    const saveSetting = useUpdateUserSetting();

    const form = useForm<z.infer<typeof professionalDataSchema>>({
        resolver: zodResolver(professionalDataSchema),
        defaultValues: {
            status: user?.status || 'Ensino Médio',
            targetProfession: user?.targetProfession || "",
            country: user?.country || "",
            state: user?.state || "",
            city: user?.city || "",
        },
    });

    const onSubmit = async (data: z.infer<typeof professionalDataSchema>) => {
        if (!user) return;
        await saveSetting(data, "Dados profissionais atualizados com sucesso!");
    };

    if (!user) return null;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Dados Profissionais e Educacionais</CardTitle>
                <CardDescription>Informe sobre sua jornada atual.</CardDescription>
            </CardHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="status"
                            render={({ field }) => (
                                <FormItem className="space-y-3">
                                    <FormLabel>Status atual</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
                                            className="flex flex-col space-y-1"
                                        >
                                            <FormItem className="flex items-center space-x-3 space-y-0">
                                                <FormControl><RadioGroupItem value="Ensino Médio" /></FormControl>
                                                <FormLabel className="font-normal">Ensino Médio</FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-3 space-y-0">
                                                <FormControl><RadioGroupItem value="Universidade" /></FormControl>
                                                <FormLabel className="font-normal">Universidade</FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-3 space-y-0">
                                                <FormControl><RadioGroupItem value="Transição de Carreira" /></FormControl>
                                                <FormLabel className="font-normal">Transição de Carreira</FormLabel>
                                            </FormItem>
                                            <FormItem className="flex items-center space-x-3 space-y-0">
                                                <FormControl><RadioGroupItem value="Já no mercado" /></FormControl>
                                                <FormLabel className="font-normal">Já no mercado</FormLabel>
                                            </FormItem>
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <p className="text-sm text-muted-foreground">
                            Seus interesses agora ficam na <Link className="font-medium text-foreground underline" to="/dashboard/perfil?editar=interesses">Minha Persona</Link>.
                        </p>
                         <FormField
                            control={form.control}
                            name="targetProfession"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Profissão-alvo</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: Desenvolvedor(a) de Software" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                                control={form.control}
                                name="country"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>País</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Brasil" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="state"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Estado</FormLabel>
                                        <FormControl>
                                            <Input placeholder="SP" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="city"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Cidade</FormLabel>
                                        <FormControl>
                                            <Input placeholder="São Paulo" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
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

export default ProfessionalDataSection;
