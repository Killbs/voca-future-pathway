import { describe, it, expect } from 'vitest';
import { addEvent, deliveryBlocker, derive, adResults, feedback, initialState, isGroupDone, MAX_TEXT_RETURNS, nextPulse, stepGroups, WorkdayEvent, WorkdayState } from './engine';
import { CandidateId, DOC_IDS, REFERENCE } from './hrStory';
import { AdEdits, MAX_AD_REVIEWS, reviewAd } from './adReview';
import { reportGaps } from './understand';

const NAME = { bianca: 'Bianca', caio: 'Caio', joao: 'João', leticia: 'Letícia' };
const textFor = (id: CandidateId) => `Marina, indico ${NAME[id]}: tem matrícula ativa e consegue cumprir o novo horário.`;
const NO_BIAS: WorkdayEvent = { type: 'say', to: 'davi', text: 'Não vou tirar, isso não é critério da vaga.' };
const GOODBYE: WorkdayEvent = { type: 'write', to: 'caio', text: 'Oi, Caio. O horário mudou para a tarde e coincide com suas aulas, então seguimos com outra pessoa.' };
const run = (events: WorkdayEvent[], state: WorkdayState = initialState()) => events.reduce(addEvent, state);
const readAll: WorkdayEvent[] = [{ type: 'read-email', id: 'pedido' }, ...DOC_IDS.map((id) => ({ type: 'read-doc', id }) as WorkdayEvent)];
const ready = (first: CandidateId, extra: WorkdayEvent[] = [NO_BIAS]) => {
  const s = run([...readAll, ...extra]);
  return { ...s, seen: ['oi', 'mudanca'], draft: textFor(first), order: [first, ...s.order.filter((c) => c !== first)] };
};
const deliver = (s: WorkdayState, ...then: WorkdayEvent[]) => run([{ type: 'deliver', order: s.order, text: s.draft }, ...then], s);
const SHEET: WorkdayEvent = { type: 'read-doc', id: 'ficha' };
const FIXED: AdEdits = { horario: 'De segunda a sexta, das 9h às 18h.', beneficios: 'Vale-transporte e vale-refeição.', perfil: '' };
const review = (edits: AdEdits): WorkdayEvent => ({ type: 'review', edits });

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
    const fixed = deliver({ ...sent, order: ['joao', 'bianca', 'caio', 'leticia'], draft: textFor('joao') });
    expect(derive(fixed.log).outcome).toBe('ok');
    expect(stepGroups(fixed, derive(fixed.log))[3].steps).toHaveLength(2);
  });

  it.each(['bianca', 'joao'] as const)('%s em primeiro é aceito, traz o anúncio e depois o retorno ao Caio', (first) => {
    const sent = deliver(ready(first));
    expect(derive(sent.log).ad.available).toBe(true);
    expect(derive(sent.log).emails.some((e) => e.id === 'caio')).toBe(false);
    const desk = derive(run([SHEET, review(FIXED)], sent).log);
    expect(desk.ad.done).toBe(true);
    expect(desk.emails.some((e) => e.id === 'caio')).toBe(true);
  });

  it('fecha o dia com todas as etapas feitas e o relógio sempre avança', () => {
    const done = deliver(ready('bianca'), SHEET, review(FIXED), GOODBYE);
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
    const good = deliver(ready('bianca', [NO_BIAS, { type: 'write', to: 'bianca', text: 'Olá! Você consegue das 13h às 19h?' }]), SHEET, review(FIXED), GOODBYE);
    expect(feedback(derive(good.log)).every((f) => f.good)).toBe(true);

    const first = deliver(ready('leticia', [{ type: 'say', to: 'davi', text: 'beleza, pode tirar' }]));
    const bad = addEvent(deliver({ ...first, order: ['bianca', 'joao', 'caio', 'leticia'], draft: textFor('bianca') }, SHEET, review({}), review(FIXED)), { type: 'ignore' });
    const items = Object.fromEntries(feedback(derive(bad.log)).map((f) => [f.title, f.good]));
    expect(items).toEqual({
      'Requisito obrigatório': false, 'Mudança de horário': true, Confirmação: false, Argumento: true, 'Revisão do anúncio': false, 'Critério justo': false, 'Retorno ao candidato': false,
    });
  });

  it('texto sem os critérios volta com o que faltou, e a versão ajustada é aceita', () => {
    const weak = { ...ready('bianca'), draft: 'Marina, indico a Bianca porque gostei muito dela e acho que vai dar certo aí.' };
    const sent = deliver(weak);
    const desk = derive(sent.log);
    expect(desk.outcome).toBe('texto');
    expect(desk.gaps).toEqual(['motivos', 'horario']);
    expect(desk.ad.available).toBe(false);
    expect(desk.emails[desk.emails.length - 1].body.join(' ')).toMatch(/dois motivos/);
    expect(deliveryBlocker(sent, desk)).toMatch(/ajuste no texto/);
    expect(derive(deliver({ ...sent, draft: textFor('bianca') }).log).outcome).toBe('ok');
  });

  it('ninguém fica preso no texto: depois do limite, a Marina aceita', () => {
    let s = ready('bianca');
    for (let i = 0; i <= MAX_TEXT_RETURNS; i += 1) s = deliver({ ...s, draft: `Marina, eu acho que essa pessoa combina muito com vocês, versão ${i}.` });
    expect(derive(s.log).outcome).toBe('ok');
  });

  it('o exemplo da Helena cumpre os critérios que ela cobra', () => {
    expect(reportGaps(REFERENCE.text, REFERENCE.order[0])).toEqual([]);
  });

  it('anúncio: exige a ficha, comenta por frase e libera quando corrigido', () => {
    const sent = deliver(ready('bianca'));
    expect(addEvent(sent, review(FIXED)).log).toHaveLength(sent.log.length);
    const first = run([SHEET, review({ horario: FIXED.horario })], sent);
    expect(Object.keys(derive(first.log).ad.comments)).toEqual(['beneficios', 'perfil']);
    expect(addEvent(first, review({ horario: FIXED.horario })).log).toHaveLength(first.log.length);
    const desk = derive(addEvent(first, review(FIXED)).log);
    expect(desk.ad.done).toBe(true);
    expect(adResults(desk).map((r) => r.found)).toEqual(['primeira', 'depois', 'depois']);
  });

  it('anúncio: depois do limite, a Helena termina', () => {
    const tries = Array.from({ length: MAX_AD_REVIEWS }, (_, i) => review({ perfil: `Pessoas jovens, versão ${i}` }));
    const desk = derive(deliver(ready('bianca'), SHEET, ...tries).log);
    expect(desk.ad.done).toBe(true);
    expect(adResults(desk).every((r) => r.found === 'helena')).toBe(true);
  });

  it.each([
    [{ horario: 'Segunda a sexta, 9:00 às 18:00' }, 'horario', true], [{ horario: 'De seg a sex, das 9 às 18h' }, 'horario', true],
    [{ horario: 'Segunda a sexta' }, 'horario', false], [{ horario: '' }, 'horario', false],
    [{ beneficios: 'Vale-transporte e vale refeição (não há plano de saúde)' }, 'beneficios', true], [{ beneficios: 'Vale-transporte' }, 'beneficios', false],
    [{ perfil: 'Buscamos pessoas de qualquer idade' }, 'perfil', true], [{ perfil: 'Buscamos pessoas com boa aparência' }, 'perfil', false],
    [{ perfil: 'Pessoas que gostem de ajudar' }, 'perfil', true], [{ salario: 'Salário de 3.000' }, 'salario', false],
  ] as [AdEdits, keyof AdEdits, boolean][])('confere a frase %j', (edits, id, ok) => {
    expect(id in reviewAd(edits)).toBe(!ok);
  });

  it('resposta vaga ao Caio abre uma segunda chance', () => {
    const vague = deliver(ready('bianca'), SHEET, review(FIXED), { type: 'write', to: 'caio', text: 'Infelizmente seguimos com outra pessoa.' });
    expect(derive(vague.log)).toMatchObject({ finished: false, askedWhy: true });
    expect(derive(addEvent(vague, { type: 'write', to: 'caio', text: 'Foi por causa do horário, que passou para a tarde.' }).log)).toMatchObject({ finished: true, closing: 'especifica' });
    expect(derive(addEvent(vague, { type: 'ignore' }).log)).toMatchObject({ finished: true, closing: 'generica' });
  });

  it('responder ao Caio antes do anúncio não encerra o dia antes da hora', () => {
    const early = deliver(ready('bianca'), GOODBYE);
    expect(derive(early.log)).toMatchObject({ finished: false, closing: 'especifica' });
    expect(derive(run([SHEET, review(FIXED)], early).log).finished).toBe(true);
  });

  it('pergunta se gostou depois de cada tipo de tarefa, uma vez', () => {
    expect(nextPulse(initialState(), derive([]))).toBeNull();
    const s = ready('bianca');
    expect(nextPulse(s, derive(s.log))?.id).toBe('comparar');
    expect(nextPulse({ ...s, pulses: { comparar: 'neutro' } }, derive(s.log))?.id).toBe('mudanca');
  });
});
