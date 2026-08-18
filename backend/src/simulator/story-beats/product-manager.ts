import { ProfessionStory } from './types';

export const PRODUCT_MANAGER_STORY: ProfessionStory = {
  professionKey: 'product_manager',
  professionName: 'Gerente de Produto',
  title: 'Inove como Gerente de Produto',
  actionText: 'Simular dia de PM',
  beats: [
    {
      turn: 1,
      tipo: 'briefing',
      situacao:
        'Quarta-feira. Reunião de priorização do próximo trimestre — há 3 vezes mais pedidos de feature do que capacidade de entrega do time.',
    },
    {
      turn: 2,
      tipo: 'decisao',
      situacao:
        'Dados de uso mostram que uma feature muito pedida por um cliente grande é usada por pouquíssimos usuários no geral.',
      tensao: 'receita de um cliente importante vs. impacto no produto como um todo',
    },
    {
      turn: 3,
      tipo: 'decisao',
      situacao: 'O time de engenharia estima o dobro do tempo que você já havia comunicado no roadmap.',
      tensao: 'expectativa já prometida a stakeholders vs. realidade técnica',
    },
    {
      turn: 4,
      tipo: 'decisao',
      situacao:
        'Reunião com o time de vendas: eles querem prometer a um cliente uma feature nova, ainda não validada com usuários, para fechar um contrato.',
      tensao: 'oportunidade comercial imediata vs. processo de descoberta de produto',
    },
    {
      turn: 5,
      tipo: 'fechamento',
      situacao: 'Fim do dia: atualização do roadmap para compartilhar com o time amanhã.',
    },
  ],
};
