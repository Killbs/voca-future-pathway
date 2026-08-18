import { ProfessionStory } from './types';

/**
 * Formalização do arco que já existe hoje em prosa livre dentro de
 * `buildSonnetSystemPrompt` (../prompts.ts) — mesmo conteúdo, agora como
 * dado estruturado, pra ficar no mesmo formato das outras 4 profissões.
 * A troca de "instrução em prosa" para "beats" é o que muda o prompt
 * (fase de wiring, ainda não feita) — o arco em si não muda.
 */
export const DEV_SOFTWARE_STORY: ProfessionStory = {
  professionKey: 'dev_software',
  professionName: 'Dev de Software',
  title: 'Teste a vida de Dev de Software',
  actionText: 'Simular dia de Dev',
  beats: [
    {
      turn: 1,
      tipo: 'briefing',
      situacao: 'Segunda-feira, sprint de 2 semanas na metade. Daily standup às 9h, 3 tarefas no board.',
    },
    {
      turn: 2,
      tipo: 'decisao',
      situacao: 'Um teste automatizado que passava sexta-feira quebrou depois do deploy de outro time.',
      tensao: 'a causa não é óbvia à primeira vista, e o prazo da sprint não muda',
    },
    {
      turn: 3,
      tipo: 'decisao',
      situacao: 'Um colega júnior pede revisão de um pull request com uma escolha de arquitetura questionável.',
      tensao: 'dar feedback técnico honesto sem desanimar o colega',
    },
    {
      turn: 4,
      tipo: 'decisao',
      situacao:
        'Reunião de planejamento do próximo deploy; um stakeholder de negócio pressiona para antecipar a data.',
      tensao: 'qualidade e cobertura de testes vs. prazo comercial',
    },
    {
      turn: 5,
      tipo: 'fechamento',
      situacao: 'Fim do dia: revisão do board — o que foi resolvido, o que fica para amanhã.',
    },
  ],
};
