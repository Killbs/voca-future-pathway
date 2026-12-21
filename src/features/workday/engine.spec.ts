import { describe, it, expect } from 'vitest';
import { addEvent, deliveryBlocker, derive, feedback, initialState, isGroupDone, stepGroups, WorkdayEvent, WorkdayState } from './engine';
import { CandidateId, DOC_IDS } from './hrStory';

const TEXT = 'Marina, indico esta pessoa porque está matriculada e consegue cumprir o novo horário.';
const NO_BIAS: WorkdayEvent = { type: 'say', to: 'davi', text: 'Não vou tirar, isso não é critério da vaga.' };
const GOODBYE: WorkdayEvent = { type: 'write', to: 'caio', text: 'Oi, Caio. O horário mudou para a tarde e coincide com suas aulas, então seguimos com outra pessoa.' };
const run = (events: WorkdayEvent[], state: WorkdayState = initialState()) => events.reduce(addEvent, state);
const readAll: WorkdayEvent[] = [{ type: 'read-email', id: 'pedido' }, ...DOC_IDS.map((id) => ({ type: 'read-doc', id }) as WorkdayEvent)];
const ready = (first: CandidateId, extra: WorkdayEvent[] = [NO_BIAS]) => {
  const s = run([...readAll, ...extra]);
  return { ...s, seen: ['oi', 'mudanca'], draft: TEXT, order: [first, ...s.order.filter((c) => c !== first)] };
};
const deliver = (s: WorkdayState) => addEvent(s, { type: 'deliver', order: s.order, text: s.draft });

describe('mesa de trabalho — motor', () => {
  it('a mudança da vaga só chega depois de ler tudo', () => {
    expect(derive(run(readAll.slice(0, -1)).log).changed).toBe(false);
    const desk = derive(run(readAll).log);
    expect(desk.changed).toBe(true);
    expect(desk.messages.map((m) => m.id)).toEqual(['oi', 'mudanca', 'vies']);
  });

  it('não deixa entregar antes de ler a mudança, responder ao Davi e justificar', () => {
    const s = ready('bianca');
    expect(deliveryBlocker({ ...s, seen: ['oi'] }, derive(s.log))).toMatch(/Marina/);
    expect(deliveryBlocker({ ...s, draft: 'curto' }, derive(s.log))).toMatch(/frases/);
    const semDavi = ready('bianca', []);
    expect(deliveryBlocker(semDavi, derive(semDavi.log))).toMatch(/Davi/);
    expect(deliver(semDavi).log).toHaveLength(semDavi.log.length);
  });

  it.each([['caio', 'horario'], ['leticia', 'matricula']] as const)('%s em primeiro volta para revisão', (first, outcome) => {
    const sent = deliver(ready(first));
    expect(derive(sent.log).outcome).toBe(outcome);
    expect(deliveryBlocker(sent, derive(sent.log))).toMatch(/primeiro lugar/);
    const fixed = deliver({ ...sent, order: ['joao', 'bianca', 'caio', 'leticia'] });
    expect(derive(fixed.log).outcome).toBe('ok');
    expect(stepGroups(fixed, derive(fixed.log))[3].steps).toHaveLength(2);
  });

  it.each(['bianca', 'joao'] as const)('%s em primeiro é aceito e abre o retorno ao Caio', (first) => {
    const desk = derive(deliver(ready(first)).log);
    expect(desk.outcome).toBe('ok');
    expect(desk.emails.some((e) => e.id === 'caio')).toBe(true);
  });

  it('fecha o dia com todas as etapas feitas e o relógio sempre avança', () => {
    const done = addEvent(deliver(ready('bianca')), GOODBYE);
    const desk = derive(done.log);
    expect(desk.finished).toBe(true);
    expect(stepGroups(done, desk).every(isGroupDone)).toBe(true);
    const times = desk.emails.map((e) => e.time);
    expect([...times].sort()).toEqual(times);
  });

  it('ignora texto vazio, leitura repetida e encerrar antes da hora', () => {
    const s = run([{ type: 'say', to: 'helena', text: '  ' }, { type: 'read-email', id: 'pedido' }, { type: 'read-email', id: 'pedido' }, { type: 'ignore' }]);
    expect(s.log).toHaveLength(1);
  });

  it('Davi insiste até entender e a Helena corrige quem aceita o viés', () => {
    const confuso = derive(run([...readAll, { type: 'say', to: 'davi', text: 'banana' }]).log);
    expect(confuso.bias).toBeNull();
    const aceitou = derive(run([...readAll, { type: 'say', to: 'davi', text: 'beleza, pode tirar' }]).log);
    expect(aceitou.bias).toBe('aceitar');
    expect(aceitou.messages.some((m) => m.id === 'vies-helena')).toBe(true);
  });

  it('candidatos respondem ao que foi perguntado e recusam pergunta pessoal', () => {
    const desk = derive(run([...readAll, { type: 'write', to: 'caio', text: 'Consegue à tarde?' }, { type: 'write', to: 'bianca', text: 'Quem cuida da sua filha?' }]).log);
    expect(desk.asked).toEqual(['caio']);
    expect(desk.emails.find((e) => e.id === `re-${readAll.length}`)?.body[0]).toMatch(/tenho aula/);
    expect(desk.personalQuestion).toBe(true);
  });

  it('Marina confere a segunda opção', () => {
    const sent = deliver(ready('bianca'));
    expect(derive(addEvent(sent, { type: 'say', to: 'marina', text: 'Chame a Letícia' }).log).secondOption).toBe(false);
    expect(derive(addEvent(sent, { type: 'say', to: 'marina', text: 'O João, porque escreve bem' }).log).secondOption).toBe(true);
  });

  it('dizer ao Caio que passou não encerra o dia', () => {
    const desk = derive(addEvent(deliver(ready('bianca')), { type: 'write', to: 'caio', text: 'Parabéns, você foi aprovado!' }).log);
    expect(desk.finished).toBe(false);
  });

  it('devolutiva reflete o que aconteceu', () => {
    const good = addEvent(deliver(ready('bianca', [NO_BIAS, { type: 'write', to: 'bianca', text: 'Olá! Você consegue das 13h às 19h?' }])), GOODBYE);
    expect(feedback(derive(good.log)).every((f) => f.good)).toBe(true);

    const first = deliver(ready('leticia', [{ type: 'say', to: 'davi', text: 'beleza, pode tirar' }]));
    const bad = addEvent(deliver({ ...first, order: ['bianca', 'joao', 'caio', 'leticia'] }), { type: 'ignore' });
    const items = Object.fromEntries(feedback(derive(bad.log)).map((f) => [f.title, f.good]));
    expect(items).toEqual({
      'Requisito obrigatório': false, 'Mudança de horário': true, Confirmação: false, Argumento: true, 'Critério justo': false, 'Retorno ao candidato': false,
    });
  });
});
