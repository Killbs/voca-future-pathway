
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { UserNav } from "@/components/auth/UserNav";

const NAV_LINKS = [
  { to: "/como-funciona", label: "Como Funciona" },
  { to: "/beneficios", label: "Benefícios" },
  { to: "/planos", label: "Planos" },
  { to: "/proposito", label: "Propósito" },
  { to: "/simulador", label: "Simulador" },
  { to: "/faq", label: "FAQ" },
];

const Header = () => {
  const { isAuthenticated } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link to="/" className="flex items-center shrink-0" aria-label="Seu Futuro — início">
          <Logo className="h-9" />
        </Link>
        <nav className="hidden md:flex items-center gap-4 lg:gap-6 mx-4 text-sm font-medium whitespace-nowrap">
          <Link to="/como-funciona" className="transition-colors hover:text-primary">Como Funciona</Link>
          <Link to="/beneficios" className="transition-colors hover:text-primary">Benefícios</Link>
          <Link to="/planos" className="transition-colors hover:text-primary">Planos</Link>
          <Link to="/proposito" className="transition-colors hover:text-primary">Propósito</Link>
          <Link to="/simulador" className="transition-colors hover:text-primary font-semibold text-primary">Simulador</Link>
          <Link to="/faq" className="transition-colors hover:text-primary">FAQ</Link>
        </nav>
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <UserNav />
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden md:inline-flex">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="hidden md:inline-flex border-primary text-primary hover:bg-primary/10 hover:text-primary"
              >
                <Link to="/cadastro">Cadastrar</Link>
              </Button>
              <Button asChild className="hidden xl:inline-flex bg-primary hover:bg-primary/90">
                <Link to="/teste">Fazer meu teste gratuito</Link>
              </Button>
            </>
          )}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-6">
              <Link to="/" className="flex items-center" aria-label="Seu Futuro — início">
                <Logo className="h-9" />
              </Link>
              <nav className="flex flex-col gap-4 text-base font-medium">
                {NAV_LINKS.map((link) => (
                  <SheetClose asChild key={link.to}>
                    <Link to={link.to} className="transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
              {!isAuthenticated && (
                <div className="flex flex-col gap-3 pt-2 border-t">
                  <SheetClose asChild>
                    <Button asChild variant="outline">
                      <Link to="/login">Entrar</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      asChild
                      variant="outline"
                      className="border-primary text-primary hover:bg-primary/10 hover:text-primary"
                    >
                      <Link to="/cadastro">Cadastrar</Link>
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button asChild className="bg-primary hover:bg-primary/90">
                      <Link to="/teste">Fazer meu teste gratuito</Link>
                    </Button>
                  </SheetClose>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
