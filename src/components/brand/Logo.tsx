import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

/**
 * Logo oficial "Seu Futuro": chapéu e traço em laranja (scripts/recolor_logo.py).
 * O nome é escuro no tema claro e branco no escuro (classe `dark` do next-themes).
 * Caminho via BASE_URL para funcionar também no build demo (base relativa).
 */
const Logo = ({ className }: LogoProps) => (
  <span className={cn("inline-flex items-center", className)}>
    <img
      src={`${import.meta.env.BASE_URL}logo-seu-futuro.png`}
      alt="Seu Futuro"
      className="h-full w-auto dark:hidden"
    />
    <img
      src={`${import.meta.env.BASE_URL}logo-seu-futuro-dark.png`}
      alt="Seu Futuro"
      className="hidden h-full w-auto dark:block"
    />
  </span>
);

export default Logo;
