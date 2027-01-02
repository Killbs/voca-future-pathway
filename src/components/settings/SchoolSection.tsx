import { FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePortrait } from '@/features/portrait/usePortrait';
import { classOfStudent, JoinError, joinClass, leaveClass } from '@/features/school/school';

const ERRORS: Record<JoinError, string> = {
  codigo: 'Não encontramos essa turma. Confira o código com a escola.',
  responsavel: 'Seu responsável precisa autorizar a conta antes de você entrar em uma turma.',
  'ja-esta': 'Você já está em outra turma. Saia dela primeiro.',
};

/** O aluno entra na turma, vê exatamente o que será mostrado e pode sair quando quiser. */
const SchoolSection = () => {
  const portrait = usePortrait();
  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [, refresh] = useState(0);
  if (!portrait) return null;
  const { user, steps, lived } = portrait;
  const room = classOfStudent(user.id);
  const progress = { test: steps.some((step) => step.id === 'persona' && step.done), riasec: steps.some((step) => step.id === 'riasec' && step.done), cases: lived, plans: Object.keys(user.plans ?? {}).length };
  const send = (target: string, message: string) => {
    const result = joinClass(target, user, progress);
    setError('error' in result ? ERRORS[result.error] : '');
    if ('room' in result) { toast.success(message); refresh((n) => n + 1); }
  };
  const join = (event: FormEvent) => { event.preventDefault(); if (agreed) send(code, 'Você entrou na turma.'); };

  return (
    <Card>
      <CardHeader><CardTitle>Minha escola</CardTitle><CardDescription>Entre na turma para a escola acompanhar o seu andamento.</CardDescription></CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <p><strong>A escola vê:</strong> seu nome, se você fez os testes, quantos dias de trabalho viveu e se começou um plano. Seus interesses entram só na soma da turma.</p>
          <p><strong>A escola não vê:</strong> sua persona, suas respostas, o que você escreveu nos casos nem suas carreiras.</p>
        </div>
        {room ? (
          <div className="space-y-3">
            <p>Você está na turma <strong>{room.name}</strong>.</p>
            <div className="flex flex-wrap gap-3">
              <Button className="min-h-11" onClick={() => send(room.code, 'Andamento atualizado.')}>Atualizar o que a escola vê</Button>
              <Button variant="outline" className="min-h-11" onClick={() => { leaveClass(user.id); toast.success('Você saiu, e seus dados foram retirados da turma.'); refresh((n) => n + 1); }}>Sair da turma</Button>
            </div>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={join}>
            <div className="space-y-2"><Label htmlFor="codigo-turma">Código da turma</Label><Input id="codigo-turma" className="h-11 max-w-xs uppercase tracking-widest" maxLength={6} autoComplete="off" value={code} onChange={(event) => { setCode(event.target.value); setError(''); }} /></div>
            <div className="flex items-start gap-3"><Checkbox id="aceite-escola" checked={agreed} onCheckedChange={(value) => setAgreed(value === true)} /><Label htmlFor="aceite-escola" className="font-normal leading-snug">Autorizo a escola a ver o que está listado acima. Posso sair quando quiser.</Label></div>
            {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
            <Button type="submit" className="min-h-11" disabled={!agreed || code.trim().length < 6}>Entrar na turma</Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
};

export default SchoolSection;
