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
