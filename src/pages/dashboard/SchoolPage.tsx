import { FormEvent, useState } from 'react';
import { Check, Copy, Minus } from 'lucide-react';
import { toast } from 'sonner';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { classesOf, ClassRoom, createClass, deleteClass, exampleStudents, MIN_GROUP, SCHOOL_AVAILABLE, summarize } from '@/features/school/school';
import { useAuth } from '@/hooks/useAuth';

const Mark = ({ done, label }: { done: boolean; label: string }) => (done ? <Check className="mx-auto h-5 w-5 text-primary dark:text-violet-300" aria-label={`${label}: feito`} /> : <Minus className="mx-auto h-5 w-5 text-muted-foreground" aria-label={`${label}: ainda não`} />);

const Room = ({ room, onDelete }: { room: ClassRoom; onDelete: () => void }) => {
  const sum = summarize(room.students);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(room.code);
      toast.success('Código copiado.');
    } catch {
      toast.error('Não foi possível copiar. Anote o código.');
    }
  };
  return (
    <section aria-label={`Turma ${room.name}`} className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">{room.name}</h2>
          {room.example ? <p className="mt-1 font-medium">Turma fictícia, só para você conhecer a tela.</p> : <p className="mt-1">Código da turma: <strong className="text-lg tracking-widest">{room.code}</strong></p>}
        </div>
        <div className="flex gap-2">
          {!room.example && <Button variant="outline" className="min-h-11" onClick={copy}><Copy aria-hidden="true" /> Copiar código</Button>}
          <Button variant="ghost" className="min-h-11" onClick={onDelete}>Apagar turma</Button>
        </div>
      </div>
      {sum.total === 0 ? (
        <p className="text-muted-foreground">Ninguém entrou ainda. Cada aluno digita o código em Configurações, Minha escola, e autoriza o que será visto.</p>
      ) : (
        <>
          <p className="text-lg">De <strong>{sum.total}</strong> alunos, <strong>{sum.test}</strong> fizeram o teste, <strong>{sum.cases}</strong> viveram um dia de trabalho, <strong>{sum.riasec}</strong> responderam ao RIASEC e <strong>{sum.plans}</strong> começaram um plano.</p>
          <p><span className="font-semibold">Interesses da turma:</span> {sum.interests ? sum.interests.map(([name, total]) => `${name} (${total})`).join(', ') || 'ninguém marcou ainda' : `aparecem a partir de ${MIN_GROUP} alunos, para ninguém ser identificado`}.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Andamento de cada aluno</caption>
              <thead><tr className="border-b"><th className="py-2 pr-4">Aluno</th><th className="px-2 py-2 text-center">Teste</th><th className="px-2 py-2 text-center">RIASEC</th><th className="px-2 py-2 text-center">Dias vividos</th><th className="px-2 py-2 text-center">Plano</th></tr></thead>
              <tbody>{room.students.map(({ id, name, progress }) => (
                <tr key={id} className="border-b last:border-0"><th scope="row" className="py-3 pr-4 font-medium">{name}</th><td className="px-2"><Mark done={progress.test} label="Teste" /></td><td className="px-2"><Mark done={progress.riasec} label="RIASEC" /></td><td className="px-2 text-center">{progress.cases}</td><td className="px-2"><Mark done={progress.plans > 0} label="Plano" /></td></tr>
              ))}</tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};

/** Painel da coordenação: turmas, código e andamento. Não mostra persona, respostas nem conversas. */
const SchoolPage = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [, refresh] = useState(0);
  if (!user) return <DashboardLayout><p>Carregando...</p></DashboardLayout>;
  if (!SCHOOL_AVAILABLE) return <DashboardLayout><p>A área para escolas ainda não está disponível.</p></DashboardLayout>;
  const rooms = classesOf(user.id);
  const redraw = () => refresh((n) => n + 1);
  const create = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    createClass(user.id, name);
    setName('');
    redraw();
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold">Minha escola</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Acompanhe o andamento das turmas. Você vê o que cada aluno já fez, nunca a persona, as respostas ou as conversas dele.</p>
          <p role="note" className="mt-4 rounded-xl border border-amber-300 bg-amber-100 p-4 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">Demonstração: as turmas ficam só neste navegador. Para testar, entre aqui mesmo com a conta de um aluno e use o código.</p>
        </header>
        <form className="flex flex-col gap-3 sm:flex-row" onSubmit={create}>
          <Input aria-label="Nome da turma" placeholder="Ex.: 3º ano B" maxLength={60} className="h-11 sm:max-w-xs" value={name} onChange={(event) => setName(event.target.value)} />
          <Button type="submit" className="h-11">Criar turma</Button>
          {!rooms.some((room) => room.example) && <Button type="button" variant="outline" className="h-11" onClick={() => { createClass(user.id, 'Turma de exemplo', exampleStudents(), true); redraw(); }}>Ver turma de exemplo</Button>}
        </form>
        {rooms.map((room) => <Room key={room.code} room={room} onDelete={() => { deleteClass(room.code); redraw(); }} />)}
      </div>
    </DashboardLayout>
  );
};

export default SchoolPage;
