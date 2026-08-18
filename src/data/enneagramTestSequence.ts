
import { enneagramQuestions, Question } from "./enneagramQuestions";
import { enneagramReverseItems, ReverseItem } from "./enneagramReverseItems";

/**
 * Ordem de exibição do teste endurecido (v2): as 12 perguntas de escolha
 * forçada (Bloco 1) intercaladas com os 9 itens reversos (Bloco 2), seguindo
 * a orientação da seção 4 do documento: itens reversos espalhados ao longo
 * do questionário, **nunca imediatamente após** a pergunta de escolha
 * forçada que já contém aquele mesmo tipo como opção.
 *
 * Verificado item a item (tipos de cada pergunta, ver enneagramQuestions.ts):
 * R5 segue Q1{1,2,3} · R7 segue Q2{4,5,6} · R2 segue Q4{1,4,7} ·
 * R1 segue Q6{3,6,9} · R4 segue Q7{1,5,9} · R9 segue Q8{2,6,7} ·
 * R6 segue Q9{3,4,8} · R3 segue Q10{1,6,8} · R8 segue Q11{2,4,9} —
 * em nenhum caso o tipo do item reverso está entre os tipos da pergunta
 * imediatamente anterior. (R5 não pode ficar depois de Q12{3,5,7}, que
 * inclui o próprio tipo 5 — por isso vai logo após Q1 em vez do fim.)
 */
export type EnneagramSequenceItem =
  | { kind: "forced-choice"; question: Question }
  | { kind: "reverse"; item: ReverseItem };

const byId = <T extends { id: number | string }>(list: T[], id: number | string): T => {
  const found = list.find((entry) => entry.id === id);
  if (!found) throw new Error(`Item ${id} não encontrado na lista.`);
  return found;
};

const q = (id: number) => byId(enneagramQuestions, id);
const r = (id: string) => byId(enneagramReverseItems, id);

export const enneagramTestSequence: EnneagramSequenceItem[] = [
  { kind: "forced-choice", question: q(1) },
  { kind: "reverse", item: r("R5") },
  { kind: "forced-choice", question: q(2) },
  { kind: "reverse", item: r("R7") },
  { kind: "forced-choice", question: q(3) },
  { kind: "forced-choice", question: q(4) },
  { kind: "reverse", item: r("R2") },
  { kind: "forced-choice", question: q(5) },
  { kind: "forced-choice", question: q(6) },
  { kind: "reverse", item: r("R1") },
  { kind: "forced-choice", question: q(7) },
  { kind: "reverse", item: r("R4") },
  { kind: "forced-choice", question: q(8) },
  { kind: "reverse", item: r("R9") },
  { kind: "forced-choice", question: q(9) },
  { kind: "reverse", item: r("R6") },
  { kind: "forced-choice", question: q(10) },
  { kind: "reverse", item: r("R3") },
  { kind: "forced-choice", question: q(11) },
  { kind: "reverse", item: r("R8") },
  { kind: "forced-choice", question: q(12) },
];
