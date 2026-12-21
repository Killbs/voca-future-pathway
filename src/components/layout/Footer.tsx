
import Logo from "@/components/brand/Logo";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-secondary/20 py-12">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="flex flex-col gap-2">
             <Link to="/" className="flex items-center" aria-label="Seu Futuro — início">
              <Logo className="h-10" />
            </Link>
            <p className="text-muted-foreground text-sm">Encontre seu futuro. Construa seu futuro.</p>
          </div>
          <div className="grid grid-cols-2 md:col-span-3 gap-8 text-sm">
            <div>
              <h4 className="font-semibold mb-3">Plataforma</h4>
              <ul className="space-y-2">
                <li><Link to="/beneficios" className="text-muted-foreground hover:text-primary">Benefícios</Link></li>
                <li><Link to="/como-funciona" className="text-muted-foreground hover:text-primary">Como Funciona</Link></li>
                <li><Link to="/" state={{ scrollTo: "testimonials" }} className="text-muted-foreground hover:text-primary">Depoimentos</Link></li>
                <li><Link to="/planos" className="text-muted-foreground hover:text-primary">Planos</Link></li>
                <li><Link to="/faq" className="text-muted-foreground hover:text-primary">FAQ</Link></li>
              </ul>
            </div>
             <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2">
                <li><Link to="/termos" className="text-muted-foreground hover:text-primary">Termos de Uso</Link></li>
                <li><Link to="/termos" className="text-muted-foreground hover:text-primary">Política de Privacidade</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">&copy; 2025 Seu Futuro. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
