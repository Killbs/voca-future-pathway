
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PurposeHero = () => {
  return (
    <section className="relative h-[80vh] min-h-[500px] flex items-center justify-center text-center text-white">
      <div className="absolute inset-0 bg-black/60 z-10"></div>
      <img
        src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?q=80&w=2074&auto=format&fit=crop"
        alt="Pessoa no topo de uma montanha olhando o horizonte"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="container relative z-20 px-4 md:px-6 animate-fade-in">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-blue-300 via-green-300 to-blue-300 bg-clip-text text-transparent">
          Descubra Seu Propósito.
          <br />
          Desbloqueie Seu Futuro.
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-200">
          Nossa inteligência artificial vai te ajudar a entender seus valores, paixões e objetivos, para que sua carreira e sua vida façam sentido.
        </p>
        <Button asChild size="lg" className="mt-8 glowing-btn">
          <Link to="/teste">
            <span className="glowing-btn-inner"></span>
            <span>Iniciar Jornada de Propósito</span>
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default PurposeHero;
