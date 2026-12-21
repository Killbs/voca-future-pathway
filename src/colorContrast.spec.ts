import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Contraste mínimo (WCAG AA) dos tokens da área pública, nos dois temas. */
const css = readFileSync('src/index.css', 'utf8');
const block = (selector: string) => {
  const start = css.indexOf(`  ${selector} {`);
  const body = css.slice(start, css.indexOf('\n  }', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([\d.]+) ([\d.]+)% ([\d.]+)%/g)].map((m) => [m[1], [+m[2], +m[3], +m[4]]]));
};
const luminance = ([h, s, l]: number[]) => {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const root = block(':root');
const themes = { claro: root, escuro: { ...root, ...block('.dark') } };

describe.each(Object.entries(themes))('contraste no tema %s', (_name, t) => {
  it.each([
    ['foreground', 'background', 4.5],
    ['muted-foreground', 'background', 4.5],
    ['muted-foreground', 'muted', 4.5],
    ['muted-foreground', 'card', 4.5],
    ['primary-text', 'background', 4.5],
    ['primary-foreground', 'primary', 4.5],
    ['primary', 'background', 3],
    ['brand-text-from', 'background', 3],
    ['brand-text-to', 'background', 3],
  ])('%s sobre %s', (front, back, min) => {
    expect(contrast(t[front], t[back])).toBeGreaterThanOrEqual(min);
  });
});
