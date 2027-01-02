import { useState } from 'react';
import { LifeBuoy, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { isCrisis } from '@/features/workday/understand';

/** Ajuda real quando a pessoa escreve algo de risco. O texto não é enviado à história nem salvo. */
export const SupportPanel = ({ onClose, title = 'Vamos parar a simulação um pouco', back = 'Voltar à simulação' }: { onClose: () => void; title?: string; back?: string }) => (
  <div role="alert" className="space-y-3 border-t bg-card p-4 text-sm">
    <p className="flex items-center gap-2 font-semibold"><LifeBuoy className="h-5 w-5 shrink-0" aria-hidden="true" /> {title}</p>
    <p>O que você escreveu parece sério e importa mais do que esta atividade. Se você está pensando em se machucar, fale agora com alguém de confiança ou com o CVV: ligue 188, de graça, a qualquer hora, ou use o chat em <a className="font-medium underline" href="https://cvv.org.br" target="_blank" rel="noopener noreferrer">cvv.org.br</a>.</p>
    <p>Se houver perigo imediato, ligue 192 (SAMU).</p>
    <Button variant="outline" className="min-h-11" onClick={onClose}>{back}</Button>
  </div>
);

interface ComposerProps {
  id: string;
  label: string;
  placeholder: string;
  hint?: string;
  submitLabel?: string;
  /** `chat`: uma linha, Enter envia. `email`: texto longo, só o botão envia. */
  kind?: 'chat' | 'email';
  disabled?: boolean;
  onSend: (text: string) => void;
}

const Composer = ({ id, label, placeholder, hint, submitLabel = 'Enviar', kind = 'chat', disabled, onSend }: ComposerProps) => {
  const [text, setText] = useState('');
  const [support, setSupport] = useState(false);
  const chat = kind === 'chat';

  const submit = () => {
    const value = text.trim();
    if (!value || disabled) return;
    setText('');
    if (isCrisis(value)) setSupport(true);
    else onSend(value);
  };

  if (support) return <SupportPanel onClose={() => setSupport(false)} />;
  return (
    <form className={chat ? 'border-t p-3' : 'space-y-3'} onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <label htmlFor={id} className={chat ? 'sr-only' : 'block text-sm font-medium'}>{label}</label>
      <div className={chat ? 'flex items-end gap-2' : 'space-y-3'}>
        <Textarea
          id={id} value={text} rows={chat ? 2 : 6} maxLength={600} placeholder={placeholder} aria-describedby={hint ? `${id}-hint` : undefined}
          className={chat ? 'min-h-11 resize-none text-base md:text-sm' : 'text-base md:text-sm'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (chat && e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
          }}
        />
        <Button type="submit" className="min-h-11 shrink-0" size={chat ? 'icon' : 'default'} disabled={!text.trim() || disabled} aria-label={submitLabel}>
          <Send aria-hidden="true" />{!chat && ` ${submitLabel}`}
        </Button>
      </div>
      {hint && <p id={`${id}-hint`} className={chat ? 'mt-2 text-xs text-muted-foreground' : 'text-xs text-muted-foreground'}>{hint}</p>}
    </form>
  );
};

export default Composer;
