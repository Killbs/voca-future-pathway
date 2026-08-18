import { ProfessionStory } from './types';

export const PROJECT_MANAGER_STORY: ProfessionStory = {
  professionKey: 'project_manager',
  professionName: 'Gerente de Projetos',
  title: 'Lidere projetos como Gerente de Projetos',
  actionText: 'Simular dia de Gerente de Projetos',
  beats: [
    {
      turn: 1,
      tipo: 'briefing',
      situacao: 'Sexta-feira. Reunião de status semanal de um projeto com 3 times diferentes envolvidos.',
    },
    {
      turn: 2,
      tipo: 'decisao',
      situacao: 'Um dos times reporta um atraso que pode empurrar a data de entrega geral do projeto.',
      tensao: 'comunicar o risco cedo para o cliente vs. tentar resolver internamente antes de alarmar todo mundo',
    },
    {
      turn: 3,
      tipo: 'decisao',
      situacao:
        'Dois times discordam sobre quem é responsável por uma parte do escopo que não ficou clara no planejamento inicial.',
      tensao: 'mediar sem tomar partido vs. não perder tempo decidindo rápido',
    },
    {
      turn: 4,
      tipo: 'decisao',
      situacao: 'O patrocinador do projeto pede uma mudança de escopo no meio do caminho.',
      tensao: 'atender o pedido do patrocinador vs. proteger o prazo e o orçamento já combinados',
    },
    {
      turn: 5,
      tipo: 'fechamento',
      situacao: 'Fim do dia: atualização do cronograma e comunicado para o time sobre os próximos passos.',
    },
  ],
};
