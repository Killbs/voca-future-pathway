import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import Composer from './Composer';
import { rowClass } from './rowClass';
import { Avatar, BackButton, Contact, Empty, Split, UnreadDot } from './ui';

const TYPING_MS = 900;

interface ChatViewProps<Id extends string> {
  contacts: Record<Id, Contact>;
  contact: Id | null;
  onSelect: (id: Id | null) => void;
  messages: { id: string; contact: Id; mine: boolean; text: string[]; time: string }[];
  seen: string[];
  hint: string;
  finished: boolean;
  onSend: (to: Id, text: string) => void;
}

const ChatView = <Id extends string>({ contacts, contact, onSelect, messages, seen, hint, finished, onSend }: ChatViewProps<Id>) => {
  const [typing, setTyping] = useState<Id | null>(null);
  const isTyping = !!contact && typing === contact;
  const all = messages.filter((m) => m.contact === contact);
  // A resposta já existe no histórico; enquanto "digita", só não aparece.
  const thread = isTyping ? all.slice(0, all.map((m) => m.mine).lastIndexOf(true) + 1) : all;
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [thread.length, contact, isTyping]);

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyping(null), TYPING_MS);
    return () => clearTimeout(timer);
  }, [typing]);

  return (
    <Split
      showDetail={!!contact}
      list={(Object.keys(contacts) as Id[]).map((id) => (
        <button key={id} type="button" className={rowClass(id === contact)} onClick={() => onSelect(id)}>
          <Avatar contact={contacts[id]} />
          <span className="min-w-0">{contacts[id].name}</span>
          {messages.some((m) => m.contact === id && !m.mine && !seen.includes(m.id)) && <UnreadDot />}
        </button>
      ))}
      detail={
        contact ? (
          <>
            <div className="flex items-center gap-2 border-b px-4 py-2">
              <BackButton onClick={() => onSelect(null)} label="Voltar às conversas" />
              <div>
                <p className="text-sm font-semibold">{contacts[contact].name}</p>
                <p className="text-xs text-muted-foreground">{contacts[contact].role}</p>
              </div>
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" role="log" aria-label={`Conversa com ${contacts[contact].name}`}>
              {thread.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda.</p>}
              {thread.map((m) => (
                <div key={m.id} className={cn('flex gap-2', m.mine && 'flex-row-reverse')}>
                  {!m.mine && <Avatar contact={contacts[m.contact]} className="h-7 w-7 text-[10px]" />}
                  <div className={cn('max-w-[85%] space-y-2 rounded-lg px-3 py-2 text-sm', m.mine ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                    {m.text.map((t) => <p key={t}>{t}</p>)}
                    <p className="text-[11px] opacity-80">{m.mine ? 'Você, ' : ''}{m.time}</p>
                  </div>
                </div>
              ))}
              {isTyping && <p className="text-xs text-muted-foreground">{contacts[contact].name.split(' ')[0]} está digitando…</p>}
              <div ref={end} />
            </div>
            {!finished && (
              <Composer
                key={contact} id={`chat-${contact}`} label={`Mensagem para ${contacts[contact].name}`} placeholder={`Escreva para ${contacts[contact].name.split(' ')[0]}…`}
                hint={hint} disabled={isTyping} onSend={(text) => { setTyping(contact); onSend(contact, text); }}
              />
            )}
          </>
        ) : <Empty>Escolha uma conversa para ler.</Empty>
      }
    />
  );
};

export default ChatView;
