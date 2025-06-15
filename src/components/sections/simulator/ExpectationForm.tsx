
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Wand2 } from "lucide-react";
import { toast } from "sonner";

const formSchema = z.object({
  description: z.string().min(20, "Por favor, descreva com pelo menos 20 caracteres.").max(500, "A descrição não pode exceder 500 caracteres."),
});

const ExpectationForm = () => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Expectativas do usuário:", values);
    toast.success("Simulação personalizada em desenvolvimento!", {
      description: "Em breve, você poderá testar um dia de trabalho baseado nas suas expectativas.",
      duration: 5000,
    });
    form.reset();
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="text-primary" />
          Crie sua Simulação Ideal
        </CardTitle>
        <CardDescription>
          Não encontrou o que procurava? Descreva o que você imagina para uma profissão, e nossa IA poderá criar uma simulação sob medida.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descreva sua profissão dos sonhos</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ex: Eu gostaria de trabalhar em equipe, resolvendo problemas lógicos e criando soluções visuais para websites..."
                      className="resize-none"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Gerar Simulação Personalizada
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default ExpectationForm;
