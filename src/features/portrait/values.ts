/**
 * "O que importa no trabalho": seis escolhas entre duas coisas boas. Sem
 * pontuação nem perfil: o resultado é exatamente o que a pessoa escolheu, e
 * cada escolha vira uma pergunta para investigar em qualquer carreira.
 */
export interface ValuePair {
  id: string;
  question: string;
  a: { label: string; ask: string };
  b: { label: string; ask: string };
}

export const VALUE_PAIRS: ValuePair[] = [
  { id: 'ritmo', question: 'Como você prefere os seus dias?', a: { label: 'Parecidos, sabendo o que esperar', ask: 'A rotina muda muito de um dia para o outro?' }, b: { label: 'Diferentes, com surpresas', ask: 'O que se repete todos os dias neste trabalho?' } },
  { id: 'pessoas', question: 'Onde você rende mais?', a: { label: 'Com gente por perto, trocando ideias', ask: 'Quanto do dia se passa sozinho?' }, b: { label: 'No meu canto, concentrado(a)', ask: 'Quantas reuniões e interrupções há por dia?' } },
  { id: 'retorno', question: 'O que pesa mais na escolha?', a: { label: 'Ver que ajudei alguém', ask: 'Quem é ajudado por este trabalho, e dá para ver isso?' }, b: { label: 'Ganhar bem e ter segurança', ask: 'Quanto se ganha no começo, e quanto tempo leva para crescer?' } },
  { id: 'liberdade', question: 'Como você gosta de trabalhar?', a: { label: 'Com liberdade para fazer do meu jeito', ask: 'Quem decide como o trabalho é feito?' }, b: { label: 'Com um caminho claro para seguir', ask: 'Alguém orienta quem está começando?' } },
  { id: 'lugar', question: 'Qual lugar combina mais com você?', a: { label: 'Em movimento, na rua ou com as mãos', ask: 'Quanto tempo se passa sentado?' }, b: { label: 'Em um lugar fixo, com computador', ask: 'É preciso viajar ou trabalhar em pé?' } },
  { id: 'tempo', question: 'O que é mais difícil abrir mão?', a: { label: 'Noites e fins de semana livres', ask: 'Trabalha-se à noite, em feriados ou de plantão?' }, b: { label: 'Um trabalho que me desafie sempre', ask: 'O que você aprendeu de novo neste ano?' } },
];

export type Values = Record<string, 'a' | 'b'>;
export const chosenValues = (values: Values | undefined) => VALUE_PAIRS.flatMap((pair) => (values?.[pair.id] ? [{ id: pair.id, ...pair[values[pair.id]] }] : []));
