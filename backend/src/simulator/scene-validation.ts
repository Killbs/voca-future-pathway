import { Scene, SceneChoice } from './scene.types';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidChoice(value: unknown): value is SceneChoice {
  if (typeof value !== 'object' || value === null) return false;
  const choice = value as Record<string, unknown>;
  return isNonEmptyString(choice.id) && isNonEmptyString(choice.label);
}

/**
 * Valida em runtime o `input` que a tool `present_scene` devolveu — o SDK
 * tipa `toolUse.input` como `unknown` (é JSON gerado pelo modelo, não algo
 * que o TypeScript garante em compile time; um cast cego tipo `input as
 * Scene` só verifica o shape na cabeça de quem escreveu o código, não em
 * runtime).
 *
 * Isso não é hipotético: numa sessão adversarial real o Sonnet devolveu
 * `choices` como string em vez de array e `sceneStatus` ausente (resposta
 * truncada) — sem essa validação, isso persistia como está, o front não
 * batia com nenhum branch de `sceneStatus` válido (tela morta) e o próximo
 * turno estourava `TypeError: choices.find is not a function` no backend
 * (500, sessão permanentemente inutilizável).
 *
 * Devolve `null` (nunca lança) quando o input é inválido — quem chama
 * (`SimulatorService.generateScene`) trata `null` como "geração falhou" e
 * cai no mesmo caminho de fallback seguro usado quando o classificador de
 * segurança marca a cena como insegura.
 */
/**
 * Em ~10% das cenas reais o Sonnet devolveu `sceneStatus` embrulhado em
 * aspas literais (ex: `"\"ongoing\""` em vez de `"ongoing"`) — um artefato
 * de serialização do próprio modelo, não um valor semanticamente diferente.
 * Sem normalizar, uma cena boa (narrativa e opções corretas) era descartada
 * e trocada pelo fallback genérico só por causa desse valor — desperdício
 * de conteúdo pago e degradação real do produto, mesmo com a falha sendo
 * segura (fail-closed). Só `sceneStatus` é normalizado; `narrative`/`choices`
 * são conteúdo visível ao usuário e não devem ser mutados silenciosamente.
 */
function normalizeSceneStatus(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value.trim().replace(/^"+|"+$/g, '');
}

export function parseSceneToolInput(input: unknown): Scene | null {
  if (typeof input !== 'object' || input === null) return null;

  const candidate = input as Record<string, unknown>;
  const sceneStatusRaw = normalizeSceneStatus(candidate.sceneStatus);

  if (!isNonEmptyString(candidate.narrative)) return null;
  if (sceneStatusRaw !== 'ongoing' && sceneStatusRaw !== 'final') return null;
  if (!Array.isArray(candidate.choices) || !candidate.choices.every(isValidChoice)) return null;

  const sceneStatus = sceneStatusRaw;
  const choices = candidate.choices as SceneChoice[];

  // "ongoing" sem pelo menos 2 opções reais deixaria o usuário sem como
  // continuar a simulação — trata como inválido, não como caso degenerado
  // que o front precisa aprender a lidar.
  if (sceneStatus === 'ongoing' && choices.length < 2) return null;

  return { narrative: candidate.narrative, choices, sceneStatus };
}
