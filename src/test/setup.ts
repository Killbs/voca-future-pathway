import '@testing-library/jest-dom/vitest';

// jsdom não implementa ResizeObserver — necessário pra componentes Radix
// (ex.: Checkbox usado em SignupPage) que o usam internamente.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

// jsdom não implementa Pointer Capture nem scrollIntoView — necessário pro
// Radix Select (usado no seletor de carreira do relatório, `CareerSelect`)
// abrir/selecionar item em teste sem lançar `TypeError`.
if (typeof Element !== 'undefined') {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
}
