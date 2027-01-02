import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { rowClass } from './rowClass';

/** Peças visuais comuns às mesas de trabalho. */
export interface Contact { name: string; role: string; initials: string; color: string }

export const Avatar = ({ contact, className }: { contact: Contact; className?: string }) => (
  <span aria-hidden="true" className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white', contact.color, className)}>{contact.initials}</span>
);

export const UnreadDot = () => (
  <span className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-orange-500"><span className="sr-only">não lida</span></span>
);

/** Lista + detalhe: lado a lado em tela larga, um por vez no celular. */
export const Split = ({ list, detail, showDetail }: { list: React.ReactNode; detail: React.ReactNode; showDetail: boolean }) => (
  <div className="flex min-h-0 flex-1">
    <div className={cn('w-full shrink-0 overflow-y-auto border-r bg-muted/40 md:block md:w-52', showDetail && 'hidden')}>{list}</div>
    <div className={cn('min-w-0 flex-1 flex-col md:flex', showDetail ? 'flex' : 'hidden')}>{detail}</div>
  </div>
);

export const BackButton = ({ onClick, label }: { onClick: () => void; label: string }) => (
  <Button variant="ghost" size="icon" className="-ml-2 h-11 w-11 md:hidden" onClick={onClick} aria-label={label}><ArrowLeft /></Button>
);

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="m-auto max-w-xs p-6 text-center text-sm text-muted-foreground">{children}</p>
);

export const Sections = ({ sections }: { sections: { title: string; items: string[] }[] }) => (
  <div className="mt-4 space-y-4 text-sm">
    {sections.map((s) => (
      <section key={s.title}>
        <h4 className="mb-1 text-xs font-semibold text-primary dark:text-violet-300">{s.title}</h4>
        <ul className="space-y-1">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </section>
    ))}
  </div>
);

/** E-mails, do mais novo para o mais antigo. */
export const MailList = ({ emails, current, seen, onOpen }: {
  emails: { id: string; sent: boolean; person: string; subject: string; time: string }[]; current?: string; seen: string[]; onOpen: (id: string) => void;
}) => (
  <>
    {[...emails].reverse().map((e) => {
      const unread = !e.sent && !seen.includes(e.id);
      return (
        <button key={e.id} type="button" className={rowClass(e.id === current)} onClick={() => onOpen(e.id)}>
          <span className="min-w-0 flex-1">
            <span className="flex justify-between gap-2 text-xs text-muted-foreground"><span className="truncate">{e.sent ? `Para: ${e.person}` : e.person}</span>{e.time}</span>
            <span className={cn('line-clamp-2', unread && 'font-semibold')}>{e.subject}</span>
          </span>
          {unread && <UnreadDot />}
        </button>
      );
    })}
  </>
);
