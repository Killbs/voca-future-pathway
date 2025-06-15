
import { Button } from "@/components/ui/button";
import { GraduationCap, Menu } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { UserNav } from "@/components/auth/UserNav";

const Header = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span>Seu Futuro</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/beneficios" className="transition-colors hover:text-primary">Benefícios</Link>
          <Link to="/como-funciona" className="transition-colors hover:text-primary">Como Funciona</Link>
          <Link to="/planos" className="transition-colors hover:text-primary">Planos</Link>
          <Link to="/proposito" className="transition-colors hover:text-primary">Propósito</Link>
          <Link to="/simulador" className="transition-colors hover:text-primary font-semibold text-primary">Simulador</Link>
          <Link to="/faq" className="transition-colors hover:text-primary">FAQ</Link>
        </nav>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <UserNav />
          ) : (
            <>
              <Button asChild variant="outline" className="hidden md:inline-flex">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild className="hidden md:inline-flex bg-primary hover:bg-primary/90">
                <Link to="/teste">Fazer meu teste gratuito</Link>
              </Button>
            </>
          )}
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
