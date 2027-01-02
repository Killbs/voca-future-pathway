import { FormEvent, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SupportPanel } from '@/components/workday/Composer';
import { checkInterest, findInterest, INTEREST_GROUPS, MAX_INTERESTS, MAX_LENGTH } from '@/features/portrait/interests';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const chip = 'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const on = 'border-primary bg-primary text-primary-foreground';

const Form = ({ initial, onClose }: { initial: string[]; onClose: () => void }) => {
  const { updateUser } = useAuth();
  const [chosen, setChosen] = useState(initial);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [crisis, setCrisis] = useState(false);
  const [saving, setSaving] = useState(false);
  const full = chosen.length >= MAX_INTERESTS;
  const own = chosen.filter((item) => !findInterest(item));

  const remove = (label: string) => setChosen((items) => items.filter((item) => item !== label));
  const toggle = (label: string) => {
    setError(null);
    if (chosen.includes(label)) remove(label);
    else if (!full) setChosen((items) => [...items, label]);
  };
  const add = (event: FormEvent) => {
    event.preventDefault();
    const result = checkInterest(text, chosen);
    setCrisis(!!result.crisis);
    setError(result.error ?? null);
    if (result.label) setChosen((items) => [...items, result.label]);
    // O texto de risco não fica na tela nem é salvo.
    if (!result.error) setText('');
  };
  const save = async () => {
    setSaving(true);
    try {
      await updateUser({ interests: chosen });
      toast.success('Interesses salvos.');
      onClose();
    } catch (failure) {
      console.error(JSON.stringify({ level: 'error', scope: 'portrait', message: 'falha ao salvar interesses', error: String(failure) }));
      setError('Não foi possível salvar agora. Tente de novo.');
      setSaving(false);
    }
  };

  return (
    <>
      <div className="-mx-1 min-h-0 flex-1 space-y-5 overflow-y-auto px-1 pb-2">
        {INTEREST_GROUPS.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h3 className="mb-2 font-semibold">{group.title}</h3>
            <div className="flex flex-wrap gap-2">
              {group.items.map(({ label }) => {
                const active = chosen.includes(label);
                return (
                  <button key={label} type="button" aria-pressed={active} disabled={!active && full} className={cn(chip, active ? on : 'hover:border-primary')} onClick={() => toggle(label)}>
                    {active && <Check className="h-4 w-4" aria-hidden="true" />} {label}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
        <section aria-label="Não achou o seu?">
          <h3 className="mb-2 font-semibold">Não achou o seu?</h3>
          {own.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {own.map((label) => (
                <button key={label} type="button" aria-label={`Retirar ${label}`} className={cn(chip, on)} onClick={() => remove(label)}>{label} <X className="h-4 w-4" aria-hidden="true" /></button>
              ))}
            </div>
          )}
          <form className="flex gap-2" onSubmit={add}>
            <Input aria-label="Outro interesse" placeholder="Ex.: astronomia" maxLength={MAX_LENGTH} className="h-11" value={text} onChange={(event) => setText(event.target.value)} />
            <Button type="submit" variant="outline" className="h-11"><Plus aria-hidden="true" /> Incluir</Button>
          </form>
          <p className="mt-2 text-sm text-muted-foreground">O que você escrever aparece no seu perfil, mas ainda não muda as sugestões.</p>
          {crisis && <div className="mt-3"><SupportPanel title="Vamos parar um pouco" back="Voltar aos interesses" onClose={() => setCrisis(false)} /></div>}
        </section>
      </div>
      <div className="border-t pt-4">
        {error && <p role="alert" className="mb-3 text-sm font-medium text-destructive">{error}</p>}
        <div className="flex items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm text-muted-foreground">{chosen.length} de {MAX_INTERESTS}</p>
          <div className="flex gap-2">
            <Button variant="ghost" className="h-11" onClick={onClose}>Cancelar</Button>
            <Button className="h-11" disabled={saving} onClick={save}>{saving ? 'Salvando…' : 'Salvar'}</Button>
          </div>
        </div>
      </div>
    </>
  );
};

const InterestsDialog = ({ open, interests, onClose }: { open: boolean; interests: string[]; onClose: () => void }) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="flex max-h-[calc(100dvh-6rem)] max-w-2xl flex-col">
      <DialogHeader>
        <DialogTitle>Do que você gosta?</DialogTitle>
        <DialogDescription>Escolha até {MAX_INTERESTS}. A gente usa isso para sugerir casos e carreiras.</DialogDescription>
      </DialogHeader>
      {open && <Form initial={interests} onClose={onClose} />}
    </DialogContent>
  </Dialog>
);

export default InterestsDialog;
