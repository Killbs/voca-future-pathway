/**
 * Rate limit + teto de sessões diário do simulador — decisão de arquiteto
 * com números concretos (ver docs/architecture.md, seção "Rate limit + teto
 * de sessões diário no simulador"). Constantes centralizadas aqui porque são
 * usadas tanto por `app.module.ts` (throttler global/nomeados) quanto pelos
 * guards/controllers que fazem override por rota (`@Throttle`).
 */

/** Mensagem única do 429 em PT-BR — front (`src/lib/api.ts`) já exibe `err.message` de `ApiError` direto na tela, sem tradução adicional. */
export const RATE_LIMIT_ERROR_MESSAGE =
  'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.';

/** Default global — tudo que não tiver um limite nomeado mais específico abaixo. */
export const DEFAULT_THROTTLE = { name: 'default', ttl: 60_000, limit: 60 } as const;

/** `POST /auth/signup` — passa pela Admin API do Supabase, não pelo endpoint público do GoTrue (rate limit nativo do Supabase não cobre isso hoje). Rastreio por IP (ThrottlerGuard padrão). */
export const SIGNUP_THROTTLE = { limit: 5, ttl: 10 * 60_000 } as const;

/** `POST /guardian-consent/confirm` — defesa complementar (a proteção principal é a entropia do token, 256 bits). Rastreio por IP (ThrottlerGuard padrão). */
export const GUARDIAN_CONSENT_CONFIRM_THROTTLE = { limit: 10, ttl: 10 * 60_000 } as const;

/**
 * `POST /simulator/sessions` e `POST /simulator/sessions/:id/messages` —
 * cada chamada dispara 2 chamadas pagas à Anthropic (Sonnet + Haiku).
 * Rastreado por usuário (`request.user.sub`), NUNCA por IP — ver
 * `SimulatorUserThrottlerGuard`, que existe justamente pra não punir vários
 * alunos atrás do mesmo NAT escolar com o comportamento default (IP) do
 * `ThrottlerGuard`.
 */
export const SIMULATOR_USER_THROTTLE_NAME = 'simulator-user';
export const SIMULATOR_USER_THROTTLE = { limit: 6, ttl: 60_000 } as const;

/** Teto de sessões NOVAS por usuário/dia — regra de negócio persistida (SimulatorService), não throttler. */
export const DEFAULT_SIMULATOR_MAX_SESSIONS_PER_DAY = 10;
