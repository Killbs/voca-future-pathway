import { describe, expect, it } from 'vitest';
import { enneagramTestSequence } from './enneagramTestSequence';
import { Moment, MOMENTS, stepsFor, suggestMoment, TEST_VERSIONS } from './testVersions';

const moments = Object.keys(MOMENTS) as Moment[];

describe('versões do teste', () => {
  it.each(moments)('%s: mesmas perguntas, mesmos tipos e mesma ordem do instrumento', (moment) => {
    const steps = stepsFor(moment);
    expect(steps).toHaveLength(21);
    steps.forEach((step, i) => {
      const entry = enneagramTestSequence[i];
      expect(step.kind).toBe(entry.kind);
      expect(step.text.length).toBeGreaterThan(10);
      if (step.kind === 'forced-choice' && entry.kind === 'forced-choice') {
        expect(step.options.map((o) => o.value)).toEqual(entry.question.options.map((o) => o.typeId));
        expect(Object.keys(TEST_VERSIONS[moment].questions[entry.question.id].options)).toHaveLength(3);
        step.options.forEach((o) => expect(o.label).toBeTruthy());
      }
    });
  });

  it.each(moments)('%s: nenhuma opção entrega a resposta pelo tamanho', (moment) => {
    stepsFor(moment).forEach((step) => {
      if (step.kind !== 'forced-choice') return;
      const sizes = step.options.map((o) => o.label.length);
      expect(Math.max(...sizes) / Math.min(...sizes), step.text).toBeLessThan(2.6);
    });
  });

  it('a versão da escola não fala de empresa, liderança nem carreira', () => {
    expect(JSON.stringify(TEST_VERSIONS.escola)).not.toMatch(/empresa|lideran|equipe|carreira|estágio|ambiente de trabalho|profissional/i);
  });

  it('sugere o momento pela idade', () => {
    expect([12, 17, 18, 24, 25, 60].map(suggestMoment)).toEqual(['escola', 'escola', 'faculdade', 'faculdade', 'mudanca', 'mudanca']);
  });
});

describe('área logada', () => {
  const source = import.meta.glob(['/src/pages/dashboard/*.tsx', '/src/components/{layout/Dashboard*,profile/*,reports/*,dashboard/*,settings/*}.tsx', '/src/components/sections/simulator/PersonaSimulator.tsx', '!/src/**/*.spec.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  // `/planos` é exceção: a comparação de planos ainda só existe na área pública.
  it('não leva para páginas públicas', () => {
    expect(Object.keys(source).length).toBeGreaterThan(10);
    const leaving = Object.entries(source).filter(([, text]) => /(?:to|href)="\/(?!dashboard|termos|planos)[^"]*"|navigate\('\/(?!dashboard)[^']*'/.test(text)).map(([file]) => file);
    expect(leaving).toEqual([]);
  });
});
