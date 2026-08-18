/**
 * Esqueleto de cena ("beat") de uma simulação de carreira: a *situação* de
 * um turno, pré-escrita por um humano, não o texto final que o usuário lê.
 *
 * Diferença importante em relação a "alimentar o modelo com histórias de
 * exemplo" (RAG): isso NÃO é contexto de referência jogado no prompt pra o
 * modelo se inspirar (isso aumentaria tokens de input sem reduzir nada). É
 * a situação-base que o modelo *elabora* — ele ainda escreve a narrativa, o
 * tom, os diálogos e a redação das opções, mas não inventa "o que acontece"
 * do zero a cada turno. Efeitos esperados: menos tokens de "montagem de
 * cenário" no prompt e na resposta, arco mais consistente entre sessões da
 * mesma profissão, e menos superfície de geração livre (o modelo tem menos
 * liberdade sobre *o quê*, só sobre *como*) — o que também reduz a chance
 * de cenas problemáticas antes mesmo do classificador de segurança entrar
 * em ação.
 *
 * `situacao` e `tensao` são só para o backend montar o prompt — nunca vão
 * direto pro usuário sem passar pela geração do Sonnet e pelo classificador
 * de segurança (Haiku), exatamente como qualquer outro conteúdo da
 * simulação hoje.
 */
export interface StoryBeat {
  /** 1-based, corresponde a `turnNumber` em SimulatorService. */
  turn: number;
  tipo: 'briefing' | 'decisao' | 'fechamento';
  /** A situação-base do turno, em 1-2 frases — não é a narrativa final. */
  situacao: string;
  /**
   * A tensão/dilema a explorar nesse ponto de decisão — orienta o tom das
   * opções que o modelo vai gerar. Omitido em `briefing`/`fechamento`
   * (não há decisão nesses dois).
   */
  tensao?: string;
}

/**
 * Arco completo de uma profissão: sempre 5 beats (turno 1 = briefing,
 * 2-4 = decisão, 5 = fechamento), mesmo formato de MAX_TURNS em
 * `../prompts.ts`. Pensado deliberadamente para ficar dentro de território
 * de baixo risco de conteúdo (ver critério em docs/backlog.md, item
 * "Simulador de carreira: expandir das 19 profissões restantes") — os
 * `beats` de cada profissão evitam de propósito temas que exigiriam
 * guardrails mais pesados (violência, saúde mental, litígio, conflito
 * grave), mesmo quando a profissão em si poderia tocar nesses temas na
 * vida real (ex.: RH e demissão).
 */
export interface ProfessionStory {
  /** Chave estável, usada como `professionKey` em SimulationSession e validada via allowlist no DTO. */
  professionKey: string;
  /** Nome curto e "limpo" da profissão (ex.: "Dev de Software"), para uso no prompt — não é copy de marketing. */
  professionName: string;
  /** Bate com `title`/`actionText` de professionsData no front, pra manter a UI consistente. */
  title: string;
  actionText: string;
  beats: [StoryBeat, StoryBeat, StoryBeat, StoryBeat, StoryBeat];
}
