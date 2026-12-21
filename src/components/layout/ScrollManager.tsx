import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { scrollToSection } from '@/lib/scrollToSection';

/**
 * Toda página abre no topo, exceto ao usar voltar/avançar (POP), em que o
 * navegador restaura a posição. `instant` ignora o scroll-behavior: smooth global. Para abrir em uma seção:
 * `<Link to="/" state={{ scrollTo: 'testimonials' }}>`.
 */
const ScrollManager = () => {
  const { pathname, key, state } = useLocation();
  const navigationType = useNavigationType();
  const target = (state as { scrollTo?: string } | null)?.scrollTo;

  useEffect(() => {
    if (navigationType !== 'POP' && !target) window.scrollTo({ top: 0, behavior: 'instant' });
    // Só a troca de página importa: mudar apenas a query (?profession=) não rola.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (navigationType !== 'POP' && target) scrollToSection(target);
    // `key` muda a cada clique, então clicar de novo no mesmo link rola de novo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
};

export default ScrollManager;
