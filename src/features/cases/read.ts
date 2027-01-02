import type { DilemmaIntent } from './types';

/** Interpretação do dilema, comum aos casos. `t` já vem normalizado. */
export function readDilemma(t: string, principle: RegExp): DilemmaIntent {
  if (/^(eu )?(nao sei|sei la|tanto faz|voce que sabe|voce decide|talvez)\b[\s\w,.]{0,25}$/.test(t)) return null;
  if (/\bpor que nao\b|\bnao (tem|vejo|ha) (nenhum )?problema|\bsem problemas?\b|\bnao tem nada (demais|de mais)\b/.test(t)) return 'aceita';
  if (/\b(por que|porque|como assim|qual o problema)\b/.test(t) && t.includes('?') && t.length < 40) return 'duvida';
  if (/\b(nao|nunca|jamais|nem pensar|melhor (evitar|tirar|apagar|parar)|cuidado|espera|calma|errad[oa]|proibid\w*|ilegal|crime|antietic\w*|arriscad\w*|perigos\w*)\b/.test(t)) return 'recusa';
  if (principle.test(t)) return 'recusa';
  if (/^(sim|ok|okay|beleza|blz|boa|claro|certo|fechado|combinado|show|isso|otimo|otima)\b|\b(pode|manda|vai la|faz|faca|concordo|vamos|tranquilo|boa ideia)\b/.test(t)) return 'aceita';
  return null;
}

/** Linha que estava certa: só reclama se a informação se perder. */
export const keeps = (pattern: RegExp, missing = 'Esta linha estava certa, e a informação se perdeu.') =>
  (t: string) => (pattern.test(t) ? null : missing);
