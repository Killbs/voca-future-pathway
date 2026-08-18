
/**
 * Bloco 2 do Eneagrama endurecido (v2) — 9 itens reversos de consistência,
 * um por tipo. Ver docs/eneagrama-teste-completo.md, seção 4.
 *
 * Escala Likert 1-5 para todas as afirmações: 1 = Discordo totalmente,
 * 2 = Discordo, 3 = Neutro, 4 = Concordo, 5 = Concordo totalmente.
 *
 * Cada afirmação é o oposto do que uma pessoa daquele tipo tipicamente
 * endossaria — concordância alta (4 ou 5) é sinal *contra* aquele tipo.
 * Nunca somam/subtraem do score do tipo (ver enneagramCalculator.ts); servem
 * só como sinal de inconsistência.
 */

export interface ReverseItem {
  /** "R1".."R9" — mesmo id usado como chave em `reverseAnswers` no cálculo. */
  id: string;
  typeId: number;
  statement: string;
}

export const ENNEAGRAM_LIKERT_LABELS = [
  "Discordo totalmente",
  "Discordo",
  "Neutro",
  "Concordo",
  "Concordo totalmente",
] as const;

export const enneagramReverseItems: ReverseItem[] = [
  {
    id: "R1",
    typeId: 1,
    statement: "Prefiro entregar algo rápido e imperfeito a atrasar buscando a versão perfeita.",
  },
  {
    id: "R2",
    typeId: 2,
    statement:
      "Prefiro manter uma distância emocional confortável das pessoas no trabalho, mesmo que isso pareça frio.",
  },
  {
    id: "R3",
    typeId: 3,
    statement:
      "Julgo meu trabalho pelo que eu mesmo(a) penso dele, independente de quem mais percebe ou reconhece isso.",
  },
  {
    id: "R4",
    typeId: 4,
    statement: "Prefiro me encaixar no padrão do grupo a me destacar como alguém diferente.",
  },
  {
    id: "R5",
    typeId: 5,
    statement: "Prefiro agir rápido com informação incompleta a esperar entender tudo antes de decidir.",
  },
  {
    id: "R6",
    typeId: 6,
    statement: "Me sinto totalmente à vontade decidindo sozinho(a), sem buscar a opinião de ninguém de confiança antes.",
  },
  {
    id: "R7",
    typeId: 7,
    statement: "Prefiro rotinas previsíveis e estáveis a experimentar coisas novas com frequência.",
  },
  {
    id: "R8",
    typeId: 8,
    statement: "Prefiro deixar que outras pessoas assumam a liderança e tomem as decisões mais difíceis.",
  },
  {
    id: "R9",
    typeId: 9,
    statement: "Não hesito em criar um conflito aberto se isso for necessário para deixar minha posição clara.",
  },
];
