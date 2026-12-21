import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** Todas as páginas de apresentação abrem com o mesmo fundo escuro da inicial. */
const HEROES = ['Hero', 'benefits/BenefitsHero', 'how-it-works/HowItWorksHero', 'pricing/PricingHero', 'faq/FAQHero', 'purpose/PurposeHero', 'simulator/SimulatorHero'];

describe('abertura das páginas públicas', () => {
  it.each(HEROES)('%s usa a superfície escura da marca', (name) => {
    expect(readFileSync(`src/components/sections/${name}.tsx`, 'utf8')).toMatch(/<section className="dark hero-surface/);
  });
});
