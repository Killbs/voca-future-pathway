
/**
 * Nível qualitativo a partir do score numérico (0-100) de uma soft skill.
 * Usado para sempre parear o radar de soft skills com leitura textual (ver
 * `SoftSkillsPanel.tsx`) — decisão de engenharia: os limiares abaixo não
 * vêm do mockup (que só pede os 4 rótulos), escolhidos para dividir a escala
 * de forma razoável e nunca rotular nada abaixo de "Oportunidade de
 * evolução" como puramente negativo.
 */
export type SoftSkillLevel = "Muito forte" | "Forte" | "Em desenvolvimento" | "Oportunidade de evolução";

export function getSoftSkillLevel(score: number): SoftSkillLevel {
  if (score >= 85) return "Muito forte";
  if (score >= 70) return "Forte";
  if (score >= 50) return "Em desenvolvimento";
  return "Oportunidade de evolução";
}
