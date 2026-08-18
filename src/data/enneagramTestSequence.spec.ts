import { describe, it, expect } from "vitest";
import { enneagramTestSequence } from "./enneagramTestSequence";
import { enneagramQuestions } from "./enneagramQuestions";
import { enneagramReverseItems } from "./enneagramReverseItems";

describe("enneagramTestSequence", () => {
  it("tem as 12 perguntas de escolha forçada e os 9 itens reversos, cada um exatamente uma vez", () => {
    const forcedChoiceIds = enneagramTestSequence
      .filter((entry) => entry.kind === "forced-choice")
      .map((entry) => entry.kind === "forced-choice" && entry.question.id);
    const reverseIds = enneagramTestSequence
      .filter((entry) => entry.kind === "reverse")
      .map((entry) => entry.kind === "reverse" && entry.item.id);

    expect(forcedChoiceIds.sort((a, b) => Number(a) - Number(b))).toEqual(
      enneagramQuestions.map((q) => q.id).sort((a, b) => a - b),
    );
    expect(reverseIds.sort()).toEqual(enneagramReverseItems.map((r) => r.id).sort());
  });

  it("nenhum item reverso aparece imediatamente após uma pergunta que já contém o mesmo tipo como opção (seção 4 do doc)", () => {
    for (let i = 1; i < enneagramTestSequence.length; i++) {
      const current = enneagramTestSequence[i];
      const previous = enneagramTestSequence[i - 1];
      if (current.kind !== "reverse" || previous.kind !== "forced-choice") continue;

      const previousTypeIds = previous.question.options.map((option) => option.typeId);
      expect(previousTypeIds).not.toContain(current.item.typeId);
    }
  });
});
