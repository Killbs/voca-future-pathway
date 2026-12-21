import { describe, it, expect } from 'vitest';

const sources = import.meta.glob('./**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Só reintroduzir estas afirmações se houver comprovação documentada. */
describe('afirmações sobre o teste', () => {
  it('não diz que o teste foi validado por psicólogos ou especialistas, nem promete precisão', () => {
    expect(Object.keys(sources).length).toBeGreaterThan(0);
    const offenders = Object.entries(sources)
      .filter(([, text]) => /validad[oa]s? por (psicólogos|especialistas)|psicólogos e especialistas|alta taxa de precisão/i.test(text))
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });
});
