/**
 * Rola até uma seção da página atual. Usar no lugar de `<a href="#id">`: a
 * vitrine publicada usa HashRouter, onde "#id" vira troca de rota (e 404).
 */
export function scrollToSection(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
