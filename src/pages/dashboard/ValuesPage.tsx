import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { chosenValues, VALUE_PAIRS, Values } from '@/features/portrait/values';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

/** Seis escolhas sobre o que importa no trabalho. O resultado é o que a pessoa escolheu, sem interpretação. */
const ValuesPage = () => {
  const { user, updateUser } = useAuth();
  const [values, setValues] = useState<Values>(user?.values ?? {});
  const [editing, setEditing] = useState(chosenValues(user?.values).length < VALUE_PAIRS.length);
  const [saving, setSaving] = useState(false);
  const complete = VALUE_PAIRS.every((pair) => values[pair.id]);

  const save = async () => {
    setSaving(true);
    try {
      await updateUser({ values });
      setEditing(false);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (error) {
      console.error(JSON.stringify({ level: 'error', scope: 'values', message: 'falha ao salvar', error: String(error) }));
      toast.error('Não foi possível salvar agora. Tente de novo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold">O que importa para você no trabalho</h1>
          <p className="mt-2 text-muted-foreground">{editing ? 'São seis escolhas entre duas coisas boas. Marque a que pesa mais hoje.' : 'Foi isto que você escolheu. Leve as perguntas para qualquer conversa sobre uma carreira.'}</p>
        </header>
        {editing ? (
          <>
            {VALUE_PAIRS.map((pair) => (
              <fieldset key={pair.id}>
                <legend className="mb-3 text-lg font-semibold">{pair.question}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {(['a', 'b'] as const).map((side) => (
                    <button key={side} type="button" aria-pressed={values[pair.id] === side} onClick={() => setValues({ ...values, [pair.id]: side })}
                      className={cn('min-h-16 rounded-2xl border-2 p-4 text-left font-medium transition-colors', values[pair.id] === side ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:border-primary')}>{pair[side].label}</button>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="flex flex-wrap items-center gap-4">
              <Button className="min-h-11" disabled={!complete || saving} onClick={save}>{saving ? 'Salvando…' : 'Ver meu resumo'}</Button>
              {!complete && <p className="text-sm text-muted-foreground">Faltam {VALUE_PAIRS.filter((pair) => !values[pair.id]).length} escolhas.</p>}
            </div>
          </>
        ) : (
          <>
            <ul className="divide-y rounded-2xl border bg-card">
              {chosenValues(values).map((item) => (
                <li key={item.id} className="p-5"><p className="text-lg font-semibold">{item.label}</p><p className="mt-1 text-muted-foreground">Pergunte a quem trabalha na área: “{item.ask}”</p></li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Button asChild className="min-h-11"><Link to="/dashboard/perfil">Voltar à Minha Persona</Link></Button>
              <Button variant="outline" className="min-h-11" onClick={() => setEditing(true)}>Mudar minhas escolhas</Button>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ValuesPage;
