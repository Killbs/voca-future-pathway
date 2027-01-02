import { useState } from 'react';
import { FileText, MessageSquareText, Pencil, Send, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { isCrisis } from '@/features/workday/understand';
import { SupportPanel } from './Composer';
import Criteria from './Criteria';

export type Edits = Partial<Record<string, string>>;

interface ReviewViewProps {
  title: string;
  intro: string;
  /** Mostra as linhas em fonte de código. */
  code?: boolean;
  sourceLabel: string;
  onOpenSource: () => void;
  reviewer: string;
  criteria: string[];
  lines: { id: string; text: string }[];
  edits: Edits;
  onEdits: (edits: Edits) => void;
  /** Último envio, se houver. */
  last?: Edits;
  comments: Edits;
  done: boolean;
  blocker: string | null;
  onSubmit: () => void;
  approved: string;
  finishedByReviewer: string;
  /** "frase" ou "linha". */
  unit?: string;
}

/** Revisão de um texto feito por IA: a pessoa corrige linha por linha e a gestora comenta. */
const ReviewView = ({ title, intro, code, sourceLabel, onOpenSource, reviewer, criteria, lines, edits, onEdits, last, comments, done, blocker, onSubmit, approved, finishedByReviewer, unit = 'frase' }: ReviewViewProps) => {
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const [support, setSupport] = useState(false);
  const pending = Object.keys(comments).length;

  const save = (id: string, value: string) => {
    if (isCrisis(value)) { setEditing(null); setSupport(true); return; }
    const { [id]: _previous, ...rest } = edits;
    const original = lines.find((l) => l.id === id)!.text;
    onEdits(value === original ? rest : { ...rest, [id]: value });
    setEditing(null);
    setTried(false);
  };
  const submit = () => {
    setTried(true);
    if (blocker || editing) return;
    onSubmit();
    setTried(false);
  };

  if (support) return <SupportPanel onClose={() => setSupport(false)} />;

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
      <div>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{intro}</p>
        <Button variant="outline" className="mt-3 h-auto min-h-11 whitespace-normal" onClick={onOpenSource}><FileText aria-hidden="true" /> {sourceLabel}</Button>
      </div>

      {!done && <Criteria title={`O que ${reviewer} vai conferir`} items={criteria.map((label) => ({ label }))} />}

      <ol className="space-y-2">
        {lines.map((line) => {
          const value = edits[line.id];
          const changed = value !== undefined;
          const comment = done ? undefined : comments[line.id];
          const answered = !!comment && (value ?? null) !== (last?.[line.id] ?? null);
          return (
            <li key={line.id} className={cn('rounded-md border bg-background p-3 text-sm', comment && !answered && 'border-amber-600 dark:border-amber-400')}>
              {editing === line.id ? (
                <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); save(line.id, text.trim()); }}>
                  <label htmlFor={`ad-${line.id}`} className="sr-only">Nova versão da {unit}</label>
                  <Textarea id={`ad-${line.id}`} autoFocus rows={3} maxLength={240} className={cn('text-base md:text-sm', code && 'font-mono')} value={text} onChange={(e) => setText(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="sm" className="min-h-11" disabled={!text.trim()}>Salvar {unit}</Button>
                    <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => save(line.id, '')}>Retirar do texto</Button>
                    <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setEditing(null)}>Cancelar</Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start gap-2">
                  <div className={cn('min-w-0 flex-1 space-y-1 break-words', code && 'font-mono text-[13px]')}>
                    {changed && <p className="text-muted-foreground"><del>{line.text}</del></p>}
                    {changed ? (value ? <p><ins className="font-medium no-underline">{value}</ins></p> : <p className="font-medium">{unit[0].toUpperCase() + unit.slice(1)} retirada.</p>) : <p>{line.text}</p>}
                  </div>
                  {!done && (
                    <div className="flex shrink-0">
                      {changed && <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => save(line.id, line.text)} aria-label={`Desfazer alteração em: ${line.text}`}><Undo2 /></Button>}
                      <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => { setText(value || line.text); setEditing(line.id); }} aria-label={`Corrigir: ${line.text}`}><Pencil /></Button>
                    </div>
                  )}
                </div>
              )}
              {comment && (
                <p className="mt-2 flex gap-2 rounded bg-amber-100 p-2 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span><strong>{reviewer.replace(/^[ao] /, '')}:</strong> {comment}{answered && ' (você já mexeu aqui)'}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {done ? (
        <p className="rounded-md bg-emerald-100 p-3 text-sm text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">{pending ? finishedByReviewer : approved}</p>
      ) : (
        <div className="space-y-2">
          <Button className="min-h-11" onClick={submit}><Send aria-hidden="true" /> {last ? `Enviar de novo para ${reviewer}` : `Enviar para ${reviewer}`}</Button>
          <p role="status" className="min-h-5 text-sm text-destructive dark:text-red-300">{tried && (editing ? `Salve ou cancele a ${unit} que está aberta.` : blocker)}</p>
          {!!last && !tried && <p className="text-sm text-muted-foreground">{reviewer[0].toUpperCase() + reviewer.slice(1)} comentou {pending} {unit}{pending > 1 && 's'}.</p>}
        </div>
      )}
    </div>
  );
};

export default ReviewView;
