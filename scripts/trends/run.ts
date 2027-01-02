/**
 * Motor de tendências. Roda toda semana em .github/workflows/tendencias.yml.
 *   node scripts/trends/run.ts          coleta, escreve, revisa e grava
 *   node scripts/trends/run.ts --coleta só testa as fontes, sem IA e sem gravar
 * Publica sem revisão humana (decisão do produto, jan/2027). Por isso falha
 * fechado: se algo der errado, a edição anterior continua no ar.
 */
import { writeFileSync } from 'node:fs';
import type { TrendsFile } from '../../src/features/trends/types.ts';
import { review, write } from './ai.ts';
import { collect, log, STUDIES } from './collect.ts';
import { check, LIMITS, select } from './validate.ts';

const OUTPUT = new URL('../../src/data/trends.json', import.meta.url);
const MINIMUM_NEWS = 15;

async function main() {
  const news = await collect();
  if (process.argv.includes('--coleta')) {
    news.slice(0, 40).forEach((item) => console.log(`${item.date} | ${item.outlet} | ${item.title}`));
  }
  if (news.length < MINIMUM_NEWS) throw new Error(`notícias de menos: ${news.length} de ${MINIMUM_NEWS}`);
  if (process.argv.includes('--coleta')) return;

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('falta o segredo ANTHROPIC_API_KEY');
  const items = [...news, ...STUDIES];
  const checked = (await write(key, items)).flatMap((draft) => {
    const result = check(draft, items);
    if ('trend' in result) return [result.trend];
    log('info', 'descartada pelas regras', { title: draft.title, reason: result.rejected });
    return [];
  });
  const trends = select(checked.length > 0 ? await review(key, checked, items) : []);
  if (trends.length < LIMITS.minimum) throw new Error(`só ${trends.length} passaram; mínimo de ${LIMITS.minimum}`);

  const file: TrendsFile = { updatedAt: new Date().toISOString().slice(0, 10), trends };
  writeFileSync(OUTPUT, `${JSON.stringify(file, null, 2)}\n`);
  log('info', 'edição gravada', { total: trends.length, tendencias: trends.filter((trend) => trend.kind === 'tendencia').length });
}

main().catch((error) => {
  log('error', 'edição não publicada; a anterior continua no ar', { error: String(error) });
  process.exitCode = 1;
});
