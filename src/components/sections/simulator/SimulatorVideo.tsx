import { useState } from "react";

const file = (name: string) => `${import.meta.env.BASE_URL}videos/${name}`;

/** Mesma ordem das legendas do vídeo. */
const SCENES = [
  "Escolha uma profissão e viva um dia de trabalho nela.",
  "Você chega como alguém novo no time, com um pedido para resolver.",
  "Tudo acontece em uma mesa de trabalho: mensagens, e-mails e arquivos.",
  "Você analisa informações, como faria quem trabalha na área.",
  "Conversa com colegas escrevendo, e eles respondem.",
  "Imprevistos mudam o plano, como no trabalho de verdade.",
  "No fim, você entrega o resultado e explica sua decisão.",
  "Depois, compara o seu jeito com o de quem é da área.",
  "E descobre do que gostou, para decidir com mais clareza.",
];

/**
 * Explica como o simulador funciona, com telas da Mesa de trabalho de RH,
 * música de fundo original (gerada por código) e legendas na imagem.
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
        controls playsInline preload="none"
        width={vertical ? 720 : 1280} height={vertical ? 1280 : 720}
        poster={file(`${name}.jpg`)} src={file(`${name}.mp4`)}
        aria-label="Vídeo de 47 segundos, com música: como funciona o simulador"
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
