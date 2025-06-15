
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative h-screen flex items-center justify-center text-center text-white">
      <div className="absolute inset-0 -z-20">
        <img 
          src="https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=2070&auto=format&fit=crop"
          alt="Pessoa usando um laptop em um ambiente de trabalho criativo" 
          className="w-full h-full object-cover" 
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/70 -z-10"></div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tighter mb-4 animate-[fade-in-up_0.5s] drop-shadow-lg">
          Sua jornada, suas regras.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">Descubra seu futuro.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-200 mb-8 animate-[fade-in-up_0.7s] drop-shadow-md">
          A gente te ajuda a encontrar a carreira que é a sua cara. Sem complicação, direto ao ponto. Do seu jeito.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-[fade-in-up_0.9s]">
          <Link to="/teste" className="glowing-btn">
            <span>Começar meu teste</span>
            <div className="glowing-btn-inner"></div>
          </Link>
          <Button asChild size="lg" variant="outline" className="text-lg py-6 px-8 bg-transparent border-white text-white hover:bg-white hover:text-black">
            <Link to="/como-funciona">Ver como funciona</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
