import { useState } from 'react';
import { FileText, MessageSquareText, Pencil, Send, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { AD_CRITERIA, AD_LINES, AdLineId } from '@/features/workday/adReview';
import { reviewBlocker } from '@/features/workday/engine';
import { isCrisis } from '@/features/workday/understand';
import type { AppProps } from './apps';
import { SupportPanel } from './Composer';
import Criteria from './Criteria';

/** Revisão do anúncio feito por IA: a pessoa corrige frase por frase e a Helena comenta. */
const ReviewApp = ({ state, desk, send, update, open }: AppProps) => {
  const [editing, setEditing] = useState<AdLineId | null>(null);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const [support, setSupport] = useState(false);
  const { ad } = desk;
  const edits = state.adEdits;
  const last = ad.submissions[ad.submissions.length - 1];
  const blocker = reviewBlocker(desk, edits);
  const pending = Object.keys(ad.comments).length;

  const save = (id: AdLineId, value: string) => {
    if (isCrisis(value)) { setEditing(null); setSupport(true); return; }
    const { [id]: _previous, ...rest } = edits;
    const original = AD_LINES.find((l) => l.id === id)!.text;
    update({ adEdits: value === original ? rest : { ...rest, [id]: value } });
    setEditing(null);
    setTried(false);
  };
  const submit = () => {
    setTried(true);
    if (blocker || editing) return;
    send({ type: 'review', edits });
    setTried(false);
  };

  if (support) return <SupportPanel onClose={() => setSupport(false)} />;
  if (!ad.available) return <p className="m-auto max-w-xs p-6 text-center text-sm text-muted-foreground">Nenhum texto para revisar agora.</p>;

  return (
    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
      <div>
        <h3 className="font-semibold">Anúncio: Auxiliar de Atendimento</h3>
        <p className="text-sm text-muted-foreground">Escrito por uma IA a pedido do Davi. Corrija o que estiver errado e envie para a Helena.</p>
        <Button variant="outline" className="mt-3 h-auto min-h-11 whitespace-normal" onClick={() => open('docs', { doc: 'ficha' })}><FileText aria-hidden="true" /> Abrir a ficha da vaga</Button>
      </div>

      {!ad.done && <Criteria title="O que a Helena vai conferir" items={AD_CRITERIA.map((label) => ({ label }))} />}

      <ol className="space-y-2">
        {AD_LINES.map((line) => {
          const value = edits[line.id];
          const changed = value !== undefined;
          const comment = ad.done ? undefined : ad.comments[line.id];
          const answered = !!comment && (value ?? null) !== (last?.[line.id] ?? null);
          return (
            <li key={line.id} className={cn('rounded-md border bg-background p-3 text-sm', comment && !answered && 'border-amber-600 dark:border-amber-400')}>
              {editing === line.id ? (
                <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); save(line.id, text.trim()); }}>
                  <label htmlFor={`ad-${line.id}`} className="sr-only">Nova versão da frase</label>
                  <Textarea id={`ad-${line.id}`} autoFocus rows={3} maxLength={240} className="text-base md:text-sm" value={text} onChange={(e) => setText(e.target.value)} />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="sm" className="min-h-11" disabled={!text.trim()}>Salvar frase</Button>
                    <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => save(line.id, '')}>Retirar do anúncio</Button>
                    <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => setEditing(null)}>Cancelar</Button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1 space-y-1 break-words">
                    {changed && <p className="text-muted-foreground"><del>{line.text}</del></p>}
                    {changed ? (value ? <p><ins className="font-medium no-underline">{value}</ins></p> : <p className="font-medium">Frase retirada.</p>) : <p>{line.text}</p>}
                  </div>
                  {!ad.done && (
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
                  <span><strong>Helena:</strong> {comment}{answered && ' (você já mexeu nesta frase)'}</span>
                </p>
              )}
            </li>
          );
        })}
      </ol>

      {ad.done ? (
        <p className="rounded-md bg-emerald-100 p-3 text-sm text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100">{pending ? 'Anúncio publicado, com os últimos ajustes feitos pela Helena.' : 'Anúncio aprovado pela Helena e publicado.'}</p>
      ) : (
        <div className="space-y-2">
          <Button className="min-h-11" onClick={submit}><Send aria-hidden="true" /> {last ? 'Enviar de novo para a Helena' : 'Enviar para a Helena'}</Button>
          <p role="status" className="min-h-5 text-sm text-destructive dark:text-red-300">{tried && (editing ? 'Salve ou cancele a frase que está aberta.' : blocker)}</p>
          {!!last && !tried && <p className="text-sm text-muted-foreground">A Helena comentou {pending === 1 ? '1 frase' : `${pending} frases`}.</p>}
        </div>
      )}
    </div>
  );
};

export default ReviewApp;
