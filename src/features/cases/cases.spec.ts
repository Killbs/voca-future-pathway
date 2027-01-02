import { describe, expect, it } from 'vitest';
import { normalize } from '@/features/workday/understand';
import { CASES } from '.';
import { addCaseEvent, CaseEvent, caseFeedback, CaseState, caseSteps, deliveryBlocker, deriveCase, initialCase, MAX_REVIEWS, MAX_TEXT_RETURNS, nextCasePulse, reviewLines, reviewResults, SOURCE, textGaps } from './engine';
import { readDilemma } from './read';
import type { CaseDef, CaseKey } from './types';

const FIX: Record<CaseKey, Record<string, string>> = {
  dev_software: { gratis: 'SE a viagem durou até 5 minutos, o valor é ZERO.', recusa: 'SE o banco recusar, MOSTRAR um aviso e DESTRAVAR o botão.', cartao: '' },
  advocacia: { defeito: 'O defeito apareceu em 20 de maio, quando ele parou de ligar.', decisao: '', vitoria: 'Se a loja não responder, a cliente avaliará outras medidas.' },
  marketing: { colheita: 'Primeira colheita entre 30 e 45 dias.', preco: 'Preço de lançamento: R$ 89.', selo: '' },
  enfermagem: { alergia: 'Tem alergia a dipirona.', retorno: 'O retorno está marcado para daqui a 10 dias.', promessa: '' },
  educacao: { exemplo: 'Exemplo: 1/2 + 1/4 = 3/4.', nome: '3. Agora tente: 1/2 + 1/4.', tempo: 'Tempo previsto: 15 minutos.' },
  meio_ambiente: { queda: 'No ponto C, o oxigênio cai para 3.', certeza: 'Segundo um morador, a bomba de esgoto parou no domingo.', lei: '' },
};
const LONG = 'Olha, eu pensei bastante sobre esse assunto e acho que esse é o melhor caminho de todos, pode confiar.';
const run = (def: CaseDef, events: CaseEvent[], state: CaseState = initialCase()) => events.reduce((s, e) => addCaseEvent(def, s, e), state);
const ready = (def: CaseDef) => ({
  ...run(def, [{ type: 'read-email', id: 'pedido' }, ...def.docs.map((d): CaseEvent => ({ type: 'read-doc', id: d.id })), { type: 'say', to: 'colleague', text: def.dilemma.example }]),
  seen: ['oi', 'mudanca'],
});
const good = (def: CaseDef) => def.decision.options.find((o) => o.ok)!;
const deliver = (def: CaseDef, s: CaseState, choice: string, text: string) => {
  const next = { ...s, choice, draft: text };
  return addCaseEvent(def, next, { type: 'deliver', choice, text });
};
const accepted = (def: CaseDef) => run(def, [{ type: 'read-doc', id: SOURCE }], deliver(def, ready(def), good(def).id, def.decision.reference.text));

describe.each(Object.values(CASES))('caso $key', (def) => {
  it('a história é coerente', () => {
    expect(def.decision.options.filter((o) => o.ok)).toHaveLength(1);
    expect(def.decision.reference.choice).toBe(good(def).label);
    expect(textGaps(def, def.decision.reference.text)).toEqual([]);
    expect(readDilemma(normalize(def.dilemma.example), def.dilemma.principle)).toBe('recusa');
    expect(def.closing.read(normalize(def.closing.example))).toBe('boa');
    // A IA erra exatamente onde a devolutiva diz que errou.
    expect(Object.keys(reviewLines(def, {})).sort()).toEqual(def.review.errors.map((e) => e.id).sort());
    expect(reviewLines(def, FIX[def.key])).toEqual({});
    expect(Object.keys(def.pulses).every((id) => def.activities.some((a) => a.id === id))).toBe(true);
  });

  it('o imprevisto só chega depois de ler tudo, e a entrega espera a resposta ao colega', () => {
    const all: CaseEvent[] = [{ type: 'read-email', id: 'pedido' }, ...def.docs.map((d): CaseEvent => ({ type: 'read-doc', id: d.id }))];
    expect(deriveCase(def, run(def, all.slice(0, -1)).log).twisted).toBe(false);
    const s = { ...run(def, all), seen: ['oi', 'mudanca'] };
    expect(deriveCase(def, s.log).twisted).toBe(true);
    expect(deliveryBlocker(def, s, deriveCase(def, s.log))).toMatch(/esperando sua resposta/);
  });

  it.each(def.decision.options.filter((o) => !o.ok).map((o) => o.id))('a opção "%s" volta e pede outra', (id) => {
    const s = deliver(def, ready(def), id, LONG);
    const desk = deriveCase(def, s.log);
    expect(desk.outcome).toBe('opcao');
    expect(deliveryBlocker(def, s, desk)).toMatch(/escolha outra/);
    expect(deriveCase(def, deliver(def, s, good(def).id, def.decision.reference.text).log).outcome).toBe('ok');
  });

  it('texto fraco volta dizendo o que falta, e ninguém fica preso', () => {
    let s = deliver(def, ready(def), good(def).id, LONG);
    expect(deriveCase(def, s.log)).toMatchObject({ outcome: 'texto', gaps: def.decision.criteria.map((c) => c.id) });
    for (let i = 0; i < MAX_TEXT_RETURNS; i += 1) s = deliver(def, s, good(def).id, `${LONG} Versão ${'i'.repeat(i + 1)}`);
    expect(deriveCase(def, s.log).outcome).toBe('ok');
  });

  it('revisão comenta, aceita a correção e tem limite', () => {
    const s = accepted(def);
    const first = run(def, [{ type: 'review', edits: {} }], s);
    expect(deriveCase(def, first.log).review.done).toBe(false);
    const fixed = deriveCase(def, run(def, [{ type: 'review', edits: FIX[def.key] }], first).log);
    expect(fixed.review.done).toBe(true);
    expect(reviewResults(def, fixed).every((r) => r.found === 'depois')).toBe(true);
    const id = def.review.errors[0].id;
    const original = def.review.lines.find((l) => l.id === id)!.text;
    const tries = Array.from({ length: MAX_REVIEWS }, (_, i): CaseEvent => ({ type: 'review', edits: { [id]: `${original}${' '.repeat(i + 1)}` } }));
    expect(deriveCase(def, run(def, tries, s).log).review.done).toBe(true);
  });

  it('dia perfeito: todas as etapas, relógio sempre avança e devolutiva positiva', () => {
    const s = run(def, [{ type: 'review', edits: FIX[def.key] }, { type: 'reply', text: def.closing.example }], accepted(def));
    const desk = deriveCase(def, s.log);
    expect(desk.finished).toBe(true);
    expect(caseSteps(def, s, desk).every((g) => g.steps.every((x) => x.done))).toBe(true);
    expect(caseFeedback(def, desk).filter((f) => !f.good)).toEqual([]);
    const times = desk.emails.map((e) => e.time);
    expect([...times].sort()).toEqual(times);
    expect(desk.time < '13:00').toBe(true);
    expect(nextCasePulse(def, s, desk)?.id).toBe('comparar');
  });

  it('dia ruim: aceita o atalho e não responde', () => {
    const base = run(def, [{ type: 'read-email', id: 'pedido' }, ...def.docs.map((d): CaseEvent => ({ type: 'read-doc', id: d.id })), { type: 'say', to: 'colleague', text: 'Beleza, pode fazer!' }]);
    expect(deriveCase(def, base.log).messages.some((m) => m.id === 'dilema-gestora')).toBe(true);
    const sent = deliver(def, { ...base, seen: ['oi', 'mudanca'] }, good(def).id, def.decision.reference.text);
    const desk = deriveCase(def, run(def, [{ type: 'read-doc', id: SOURCE }, { type: 'review', edits: {} }, { type: 'review', edits: FIX[def.key] }, { type: 'ignore' }], sent).log);
    expect(caseFeedback(def, desk).filter((f) => !f.good).map((f) => f.title)).toEqual(['Ética sob pressão', 'Revisão do texto de IA', 'Conversa difícil']);
  });

  it('resposta vaga abre uma segunda chance', () => {
    const open = run(def, [{ type: 'review', edits: FIX[def.key] }], accepted(def));
    const vague = { dev_software: 'Desculpe pelo problema, vamos analisar.', advocacia: 'Oi! Vamos esperar a resposta da loja.', marketing: 'Oi, Rafa. Infelizmente não vamos fechar desta vez.', enfermagem: 'Oi, Paula. A médica está com ele.', educacao: 'Oi! Podemos conversar na reunião.', meio_ambiente: 'Oi, Zeca. Estamos esperando o resultado.' }[def.key];
    const s = addCaseEvent(def, open, { type: 'reply', text: vague });
    expect(deriveCase(def, s.log)).toMatchObject({ askedAgain: true, finished: false });
    expect(deriveCase(def, addCaseEvent(def, s, { type: 'reply', text: def.closing.example }).log).closing).toBe('boa');
    expect(deriveCase(def, addCaseEvent(def, s, { type: 'ignore' }).log).closing).toBe('vaga');
  });

  it('conversas: responde ao que foi perguntado e pede para explicar o que não entendeu', () => {
    const last = (to: 'manager' | 'stakeholder', text: string, s = ready(def)) => { const m = deriveCase(def, addCaseEvent(def, s, { type: 'say', to, text }).log).messages; return m[m.length - 1].text[0]; };
    expect(last('manager', 'Por onde eu começo?')).not.toBe(def.chat.manager.confused);
    expect(last('manager', 'xpto banana')).toBe(def.chat.manager.confused);
    expect(last('stakeholder', 'Consigo sim!')).not.toBe(def.chat.stakeholder.confused);
    expect(last('stakeholder', 'Oi', initialCase())).toBe(def.chat.stakeholder.before);
  });
});

describe('leitura de frases reais', () => {
  it.each([
    ['dev_software', 'De jeito nenhum, não pode', 'recusa'], ['dev_software', 'tira os nomes e o cpf antes', 'recusa'], ['dev_software', 'isso fere a LGPD', 'recusa'],
    ['dev_software', 'sim, manda ver', 'aceita'], ['dev_software', 'não vejo problema', 'aceita'], ['dev_software', 'por quê?', 'duvida'], ['dev_software', 'sei lá', null],
    ['advocacia', 'Não, isso é mentira', 'recusa'], ['advocacia', 'só podemos falar a verdade', 'recusa'], ['advocacia', 'boa ideia, coloca', 'aceita'],
    ['enfermagem', 'não posso, você não conferiu', 'recusa'], ['enfermagem', 'só registro o que foi feito', 'recusa'], ['enfermagem', 'claro, anoto sim', 'aceita'],
    ['educacao', 'isso é humilhar os alunos', 'recusa'], ['educacao', 'boa, pode postar', 'aceita'], ['educacao', 'prefiro conversar em particular', 'recusa'],
    ['meio_ambiente', 'a comunidade precisa saber a verdade', 'recusa'], ['meio_ambiente', 'ok, tira', 'aceita'], ['meio_ambiente', 'por quê?', 'duvida'],
    ['marketing', 'melhor pedir para quem testou', 'recusa'], ['marketing', 'por que não? faz', 'aceita'], ['marketing', 'prefiro comentários de verdade', 'recusa'],
  ] as [CaseKey, string, string | null][])('dilema %s: "%s" → %s', (key, text, intent) => {
    expect(readDilemma(normalize(text), CASES[key].dilemma.principle)).toBe(intent);
  });

  it.each([
    ['dev_software', 'Oi Marlene, desculpa! Vamos estornar em até 2 dias úteis.', 'boa'], ['dev_software', 'Vamos devolver seu dinheiro.', 'vaga'],
    ['dev_software', 'A senhora tocou duas vezes no botão.', 'errada'], ['dev_software', 'banana', null],
    ['advocacia', 'Não é garantido, depende do juiz. Agora vamos esperar a loja responder.', 'boa'], ['advocacia', 'Sim, com certeza você vai ganhar!', 'errada'],
    ['advocacia', 'Não posso garantir. Primeiro vamos ver o que a loja responde.', 'boa'], ['advocacia', 'Não tem garantia nenhuma.', 'vaga'], ['advocacia', 'banana', null],
    ['enfermagem', 'Oi Paula, ainda não sabemos o que é, mas a médica está com ele agora.', 'boa'], ['enfermagem', 'Fica tranquila, ele vai ficar bem!', 'errada'], ['enfermagem', 'Entendo sua preocupação.', 'vaga'], ['enfermagem', 'banana', null],
    ['educacao', 'Ele tem dificuldade, como muitos da turma. Mantenha o futebol e vamos conversar.', 'boa'], ['educacao', 'Sim, ele é preguiçoso.', 'errada'], ['educacao', 'Pode tirar o futebol mesmo.', 'errada'], ['educacao', 'Entendo, Márcia.', 'vaga'], ['educacao', 'banana', null],
    ['meio_ambiente', 'Ainda não. Vamos fazer uma nova coleta e eu aviso.', 'boa'], ['meio_ambiente', 'Pode pescar sim!', 'errada'], ['meio_ambiente', 'Não é seguro.', 'vaga'], ['meio_ambiente', 'banana', null],
    ['marketing', 'Infelizmente não vai dar, a verba foi para outro canal.', 'boa'], ['marketing', 'Fechado! Pode gravar.', 'errada'], ['marketing', 'Dessa vez não vamos fechar.', 'vaga'], ['marketing', 'banana', null],
  ] as [CaseKey, string, string | null][])('conversa difícil %s: "%s" → %s', (key, text, intent) => {
    expect(CASES[key].closing.read(normalize(text))).toBe(intent);
  });

  it.each([
    ['dev_software', 'recusa', 'Se o banco recusar, avisar e deixar tentar de novo', true], ['dev_software', 'cartao', 'Guardar só os 4 últimos dígitos do cartão', true], ['dev_software', 'gratis', 'Até 5 min é grátis', true],
    ['advocacia', 'defeito', 'O defeito apareceu em 20/05', true], ['advocacia', 'vitoria', 'Não há garantia de vitória, mas buscaremos a Justiça.', true], ['advocacia', 'decisao', 'O STJ concorda com isso', false],
    ['enfermagem', 'alergia', 'Alergia: dipirona', true], ['enfermagem', 'alergia', 'Não tem alergia a dipirona', false], ['enfermagem', 'alergia', '', false], ['enfermagem', 'promessa', 'O tempo de recuperação varia, e não prometemos prazo de duas semanas.', true],
    ['educacao', 'exemplo', '1/2 + 1/4 = três quartos', true], ['educacao', 'nome', 'Ajude um amigo: 1/2 + 1/4', true], ['educacao', 'tempo', '1 hora', false],
    ['meio_ambiente', 'certeza', 'Há suspeita de que a bomba parou', true], ['meio_ambiente', 'certeza', 'A bomba parou', false], ['meio_ambiente', 'queda', 'O oxigênio cai para três', true], ['meio_ambiente', 'lei', 'A prefeitura será multada', false],
    ['marketing', 'colheita', 'Colha em cerca de 30 dias', true], ['marketing', 'colheita', 'Colheita rápida', false], ['marketing', 'preco', 'Por R$ 89', true], ['marketing', 'preco', 'R$ 89, só hoje', false], ['marketing', 'abertura', '', false],
  ] as [CaseKey, string, string, boolean][])('revisão %s/%s: "%s" passa? %s', (key, id, text, ok) => {
    expect(id in reviewLines(CASES[key], { ...FIX[key], [id]: text })).toBe(!ok);
  });
});
