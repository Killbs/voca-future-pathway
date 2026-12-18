import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

/**
 * Logo oficial "Seu Futuro". Usa a versão com texto escuro no tema claro
 * e a versão com texto branco no tema escuro (classe `dark` do next-themes).
 */
const Logo = ({ className }: LogoProps) => (
  <span className={cn("inline-flex items-center", className)}>
    <img
      src="/logo-seu-futuro.png"
      alt="Seu Futuro"
      className="h-full w-auto dark:hidden"
    />
    <img
      src="/logo-seu-futuro-dark.png"
      alt="Seu Futuro"
      className="hidden h-full w-auto dark:block"
    />
  </span>
);

export default Logo;
