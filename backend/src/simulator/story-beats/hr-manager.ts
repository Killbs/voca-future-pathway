import { ProfessionStory } from './types';

/**
 * Os `beats` desta profissão foram escolhidos de propósito dentro de
 * território seguro (recrutamento, clima de equipe, pesquisa interna) —
 * RH na vida real também lida com demissão, conflito grave e assédio, mas
 * esses temas exigiriam guardrails de conteúdo mais pesados do que o
 * corte atual do simulador oferece. Pré-escrever a situação de cada turno
 * é exatamente o que permite excluir esses temas de forma estrutural, sem
 * depender só do system prompt/classificador para barrar.
 */
export const HR_MANAGER_STORY: ProfessionStory = {
  professionKey: 'hr_manager',
  professionName: 'Gestor(a) de RH',
  title: 'Transforme equipes como Gestor(a) de RH',
  actionText: 'Simular dia de Gestor(a) de RH',
  beats: [
    {
      turn: 1,
      tipo: 'briefing',
      situacao: 'Quinta-feira. Dia de entrevistas para uma vaga de estágio muito concorrida — 4 candidatos hoje.',
    },
    {
      turn: 2,
      tipo: 'decisao',
      situacao:
        'Dois candidatos finalistas têm perfis bem diferentes: um mais técnico, outro com mais potencial de crescimento.',
      tensao: 'critério técnico objetivo vs. aposta em potencial de longo prazo',
    },
    {
      turn: 3,
      tipo: 'decisao',
      situacao:
        'Um funcionário do time de vendas pede para conversar sobre estar se sentindo sobrecarregado com as metas do trimestre.',
      tensao: 'acolher a queixa com cuidado vs. reconhecer os limites do que RH consegue resolver sozinho',
    },
    {
      turn: 4,
      tipo: 'decisao',
      situacao:
        'Você está organizando a pesquisa de clima do trimestre e precisa decidir como perguntar sobre um tema sensível: carga de trabalho.',
      tensao: 'coletar dado honesto e útil vs. não gerar ansiedade desnecessária no time',
    },
    {
      turn: 5,
      tipo: 'fechamento',
      situacao: 'Fim do dia: resumo das entrevistas e combinação dos próximos passos com o gestor da vaga.',
    },
  ],
};
