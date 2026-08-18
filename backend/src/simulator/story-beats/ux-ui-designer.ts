import { ProfessionStory } from './types';

export const UX_UI_DESIGNER_STORY: ProfessionStory = {
  professionKey: 'ux_ui_designer',
  professionName: 'Designer UX/UI',
  title: 'Viva como um Designer UX/UI',
  actionText: 'Simular dia de UX/UI',
  beats: [
    {
      turn: 1,
      tipo: 'briefing',
      situacao:
        'Terça-feira. Reunião de kickoff de um novo fluxo de cadastro que está gerando muitas reclamações de usuários.',
    },
    {
      turn: 2,
      tipo: 'decisao',
      situacao: 'Testes de usabilidade com 5 usuários mostram que quase ninguém encontra o botão principal da tela.',
      tensao: 'amostra pequena de teste vs. convicção pessoal sobre o design',
    },
    {
      turn: 3,
      tipo: 'decisao',
      situacao: 'Um dev do time avisa que uma das telas do protótipo é tecnicamente difícil de implementar no prazo.',
      tensao: 'fidelidade visual ao protótipo vs. viabilidade técnica e prazo',
    },
    {
      turn: 4,
      tipo: 'decisao',
      situacao:
        'Apresentação do novo fluxo para a liderança; um executivo sugere uma mudança que contraria a pesquisa com usuários.',
      tensao: 'defender a decisão baseada em dado vs. navegar a hierarquia da empresa',
    },
    {
      turn: 5,
      tipo: 'fechamento',
      situacao: 'Fim do dia: ajustes finais no protótipo antes do handoff para o time de desenvolvimento.',
    },
  ],
};
