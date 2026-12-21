import { describe, it, expect } from 'vitest';
import { addEvent, deliveryBlocker, derive, feedback, initialState, isGroupDone, stepGroups, WorkdayEvent, WorkdayState } from './engine';
import { CandidateId, DOC_IDS } from './hrStory';

const TEXT = 'Marina, indico esta pessoa porque está matriculada e consegue cumprir o novo horário.';
const run = (events: WorkdayEvent[], state: WorkdayState = initialState()) => events.reduce(addEvent, state);
const readAll: WorkdayEvent[] = [{ type: 'read-email', id: 'pedido' }, ...DOC_IDS.map((id) => ({ type: 'read-doc', id }) as WorkdayEvent)];
const ready = (first: CandidateId, extra: WorkdayEvent[] = [{ type: 'bias', id: 'criterio' }]) => {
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
    const done = addEvent(deliver(ready('bianca')), { type: 'close', id: 'especifica' });
    const desk = derive(done.log);
    expect(desk.finished).toBe(true);
    expect(stepGroups(done, desk).every(isGroupDone)).toBe(true);
    const times = desk.emails.map((e) => e.time);
    expect([...times].sort()).toEqual(times);
  });

  it('ignora evento repetido', () => {
    const s = run([{ type: 'help', id: 'comecar' }, { type: 'help', id: 'comecar' }, { type: 'bias', id: 'criterio' }, { type: 'bias', id: 'aceitar' }]);
    expect(s.log).toHaveLength(2);
  });

  it('devolutiva reflete o que aconteceu', () => {
    const good = addEvent(deliver(ready('bianca', [{ type: 'bias', id: 'criterio' }, { type: 'ask', id: 'bianca' }])), { type: 'close', id: 'especifica' });
    expect(feedback(derive(good.log), good.log).every((f) => f.good)).toBe(true);

    const first = deliver(ready('leticia', [{ type: 'bias', id: 'aceitar' }]));
    const bad = addEvent(deliver({ ...first, order: ['bianca', 'joao', 'caio', 'leticia'] }), { type: 'close', id: 'nada' });
    const items = Object.fromEntries(feedback(derive(bad.log), bad.log).map((f) => [f.title, f.good]));
    expect(items).toEqual({
      'Requisito obrigatório': false, 'Mudança de horário': true, Confirmação: false, 'Critério justo': false, 'Retorno ao candidato': false,
    });
  });
});
