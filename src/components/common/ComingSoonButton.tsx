import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/button';

/**
 * Ação prevista mas ainda sem funcionalidade: aparece desabilitada e diz
 * "Em breve", em vez de parecer ativa e não responder ao clique.
 */
const ComingSoonButton = ({ children, className, ...props }: Omit<ButtonProps, 'asChild' | 'onClick' | 'disabled'>) => (
  <Button
    type="button"
    variant="outline"
    // Rótulo longo quebra linha em vez de alargar o cartão no celular.
    className={cn('h-auto min-h-10 whitespace-normal', className)}
    {...props}
    disabled
  >
    {children} · Em breve
  </Button>
);

export default ComingSoonButton;
