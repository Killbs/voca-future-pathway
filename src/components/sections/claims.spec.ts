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

describe('coerência da área pública', () => {
  const offendersFor = (pattern: RegExp) =>
    Object.entries(sources).filter(([, text]) => pattern.test(text)).map(([file]) => file);

  it.each([
    ['método que o teste não usa', /algoritmos de machine learning|Inteligências Múltiplas|Ikigai|Golden Circle|algoritmos de IA/i],
    ['duração sem medição', /\d+ a \d+ minutos/i],
    ['respostas anônimas', /são anônimas/i],
    ['cadastro antes do teste', /Cadastre-se e Faça o Teste/i],
    ['depoimento sem pessoa real e autorização registrada', /testimonials|galera que já tá no game/i],
    ['formas de pagamento inexistentes', /MasterCard|via Pix/i],
  ])('não afirma: %s', (_nome, pattern) => {
    expect(offendersFor(pattern)).toEqual([]);
  });
});
