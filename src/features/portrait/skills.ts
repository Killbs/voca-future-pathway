/** Habilidades em palavras do dia a dia, usadas para comparar o que a pessoa já faz com o que uma carreira pede. */
export const SKILLS = {
  escrever: 'Escrever com clareza',
  falar: 'Falar em público',
  ouvir: 'Ouvir e acolher pessoas',
  ensinar: 'Ensinar e explicar',
  liderar: 'Liderar pessoas',
  negociar: 'Vender e negociar',
  organizar: 'Organizar tarefas e prazos',
  numeros: 'Trabalhar com números',
  tecnologia: 'Usar tecnologia e sistemas',
  criar: 'Criar coisas visuais ou artísticas',
  pesquisar: 'Pesquisar e conferir informações',
  manual: 'Fazer trabalhos manuais ou práticos',
  pressao: 'Decidir sob pressão',
} as const;
export type SkillKey = keyof typeof SKILLS;
