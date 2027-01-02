import type { Moment } from '@/data/testVersions';

export const MOMENT_TEXT: Record<Moment, { title: string; lead: string; card: string; action: string }> = {
  escola: { title: 'Da escola para a próxima etapa', lead: 'Cursos, jeitos de entrar e uma conversa com a família.', card: 'Veja os cursos ligados às suas sugestões, os jeitos de entrar e um roteiro para falar com a família.', action: 'Planejar a próxima etapa' },
  faculdade: { title: 'Continuar, ajustar ou trocar?', lead: 'Entenda a dúvida antes de decidir e veja o que dá para aproveitar.', card: 'Descubra se o problema é o curso ou outra coisa, compare com as suas sugestões e veja o que dá para aproveitar.', action: 'Pensar sobre o meu curso' },
  mudanca: { title: 'Mudar sem começar do zero', lead: 'O que você já leva, o que falta e quanto custa.', card: 'Veja o que você já leva para cada carreira, o que falta desenvolver e quanto custa a mudança.', action: 'Planejar a mudança' },
};
