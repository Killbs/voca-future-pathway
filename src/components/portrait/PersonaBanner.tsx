import type { ReactNode } from 'react';
import { User as UserIcon } from 'lucide-react';
import type { Mascot } from '@/data/mascots';

/** Faixa do topo, igual no Dashboard e na Minha Persona. O símbolo é sempre o da persona. */
const PersonaBanner = ({ mascot, eyebrow, title, children }: { mascot: Mascot | null; eyebrow?: string; title: string; children: ReactNode }) => {
  const Icon = mascot?.icon ?? UserIcon;
  const color = mascot ? mascot.hsl : 'var(--primary)';
  return (
    <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:p-8" style={{ backgroundImage: `linear-gradient(120deg, hsl(${color} / 0.16), transparent 65%)` }}>
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl sm:h-24 sm:w-24" style={{ backgroundColor: `hsl(${color})` }}>
        <Icon className="h-9 w-9 text-white sm:h-14 sm:w-14" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 space-y-4">
        <div>
          {eyebrow && <p className="text-muted-foreground">{eyebrow}</p>}
          <h1 className="break-words text-2xl font-bold sm:text-3xl">{title}</h1>
        </div>
        {children}
      </div>
    </section>
  );
};

export default PersonaBanner;
