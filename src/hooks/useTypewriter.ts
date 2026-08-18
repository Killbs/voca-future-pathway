import { useEffect, useState } from 'react';

interface UseTypewriterResult {
  displayedText: string;
  isTyping: boolean;
  /** Revela o texto inteiro de uma vez — acessibilidade / usuário que não quer esperar a animação. */
  skip: () => void;
}

/**
 * Efeito de "digitação" client-side sobre um texto que JÁ passou pelo
 * classificador de segurança no backend (Haiku 4.5) antes de chegar aqui —
 * não é streaming de verdade (ver docs/backlog.md: sem streaming
 * token-a-token neste corte, a cena inteira é gerada e moderada no backend
 * antes de ser devolvida). Essa animação só simula a sensação de streaming
 * sem nunca expor conteúdo não moderado.
 */
export function useTypewriter(text: string, msPerTick = 18): UseTypewriterResult {
  const [displayedLength, setDisplayedLength] = useState(0);

  useEffect(() => {
    setDisplayedLength(0);
    if (!text) return;

    // Duração total ~1.4s independente do tamanho do texto, revelando em
    // pedaços proporcionais em vez de caractere a caractere.
    const chunkSize = Math.max(1, Math.round(text.length / 80));
    const id = setInterval(() => {
      setDisplayedLength((current) => {
        const next = Math.min(text.length, current + chunkSize);
        if (next >= text.length) clearInterval(id);
        return next;
      });
    }, msPerTick);

    return () => clearInterval(id);
  }, [text, msPerTick]);

  return {
    displayedText: text.slice(0, displayedLength),
    isTyping: displayedLength < text.length,
    skip: () => setDisplayedLength(text.length),
  };
}
