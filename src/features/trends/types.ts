// Sem imports com `@/`: `scripts/trends` roda este arquivo direto no Node.
import type { CareerKey } from '../portrait/careers.ts';

export interface TrendSource {
  title: string;
  outlet: string;
  url: string;
  /** AAAA-MM-DD */
  date: string;
}

export interface Trend {
  /** `tendencia`: três veículos diferentes, ou um estudo e mais uma fonte. Abaixo disso é `sinal`. Quem decide é o código, não a IA. */
  kind: 'tendencia' | 'sinal';
  title: string;
  summary: string;
  /** Algo que a pessoa pode fazer com isso. */
  tip: string;
  careers: CareerKey[];
  sources: TrendSource[];
}

export interface TrendsFile {
  /** AAAA-MM-DD, ou `null` enquanto o motor não rodou. */
  updatedAt: string | null;
  trends: Trend[];
}
