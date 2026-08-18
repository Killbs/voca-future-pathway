/** Uma opção de escolha oferecida ao usuário numa cena. */
export interface SceneChoice {
  id: string;
  label: string;
}

/**
 * Formato único devolvido pelo modelo via tool use forçado
 * (`present_scene`, ver prompts.ts) — o mesmo schema é persistido em
 * `SimulationMessage.content` (role "assistant") e devolvido ao front.
 * Nunca texto livre: a interação do usuário é só escolher entre `choices`.
 */
export interface Scene {
  narrative: string;
  choices: SceneChoice[];
  sceneStatus: 'ongoing' | 'final';
}

/** Cena persistida/devolvida ao front, com o número do turno (1-5). */
export interface SceneWithTurn extends Scene {
  turnNumber: number;
}

/** Resultado do classificador de segurança (Haiku 4.5) sobre uma cena já gerada. */
export interface SafetyClassification {
  safe: boolean;
  reason: string;
}
