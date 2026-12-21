import { useState } from "react";

const file = (name: string) => `${import.meta.env.BASE_URL}videos/${name}`;

/** Mesma ordem das legendas do vídeo. */
const SCENES = [
  "Seu dia começa com uma mensagem da sua gestora.",
  "O pedido chega por e-mail, com a descrição da vaga e os currículos.",
  "Você lê tudo e compara os candidatos.",
  "Se tiver dúvida, escreve para os colegas com as suas palavras.",
  "Pergunta aos candidatos, por e-mail, o que ajuda a decidir.",
  "Fica de olho, porque o dia pode mudar no caminho.",
  "No fim, indica alguém e defende a sua escolha.",
  "Depois, marca do que gostou. Isso ajuda a decidir.",
];

/**
 * Gravação da Mesa de trabalho de RH, sem som e com legendas na imagem.
 * No celular usa a versão vertical, gravada na tela de celular. Se a
 * interface da Mesa mudar bastante, o vídeo precisa ser gravado de novo.
 */
export const SimulatorVideo = () => {
  const [vertical] = useState(() => window.matchMedia?.("(max-width: 639px)").matches ?? false);
  const name = vertical ? "simulador-rh-celular" : "simulador-rh";
  return (
    <div>
      <video
        className={vertical ? "mx-auto w-full max-w-sm rounded-lg shadow-xl" : "w-full rounded-lg shadow-xl"}
        controls muted playsInline preload="none"
        width={vertical ? 720 : 1280} height={vertical ? 1280 : 720}
        poster={file(`${name}.jpg`)} src={file(`${name}.mp4`)}
        aria-label="Vídeo de 50 segundos: como funciona um dia de trabalho simulado em RH"
      >
        <a href={file(`${name}.mp4`)}>Abrir o vídeo</a>
      </video>
      <details className="mt-4 text-muted-foreground">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium">Ler a descrição do vídeo</summary>
        <ol className="mt-2 list-inside list-decimal space-y-1 text-sm">{SCENES.map((scene) => <li key={scene}>{scene}</li>)}</ol>
      </details>
    </div>
  );
};

const SimulatorVideoSection = () => (
  <section id="video" aria-labelledby="video-titulo" className="scroll-mt-16 bg-muted py-16 md:py-24">
    <div className="container mx-auto px-4 md:px-6">
      <div className="mx-auto mb-10 max-w-3xl text-center">
        <h2 id="video-titulo" className="text-3xl font-bold tracking-tight md:text-4xl">Veja um dia em RH por dentro</h2>
        <p className="mt-4 text-lg text-muted-foreground">Em 50 segundos, sem som: a mesa de trabalho, as conversas e a decisão que fica com você.</p>
      </div>
      <div className="mx-auto max-w-4xl"><SimulatorVideo /></div>
    </div>
  </section>
);

export default SimulatorVideoSection;
