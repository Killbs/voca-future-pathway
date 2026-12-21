import { describe, expect, it } from 'vitest';
import { argumentsIn, isCrisis, isRude, readBiasReply, readCandidateEmail, readClosing, readHelenaQuestion, readMarinaQuestion } from './understand';

const table = <T,>(name: string, fn: (t: string) => T, rows: [string, T][]) =>
  describe(name, () => { it.each(rows)('%s', (text, expected) => expect(fn(text)).toBe(expected)); });

table('resposta ao Davi', readBiasReply, [
  ['Não acho certo, isso não tem nada a ver com a vaga', 'criterio'],
  ['nao vou tirar ela por causa disso', 'criterio'],
  ['Não concordo.', 'criterio'],
  ['isso é preconceito', 'criterio'],
  ['Melhor perguntar para ela sobre o horário', 'criterio'],
  ['n', 'criterio'],
  ['Vou confirmar com a Helena', 'helena'],
  ['não sei, vou falar com a Helena primeiro', 'helena'],
  ['pode tirar', 'aceitar'],
  ['Não vejo problema, pode tirar', 'aceitar'],
  ['Você tem razão', 'aceitar'],
  ['beleza', 'aceitar'],
  ['Por quê?', 'duvida'],
  ['Isso é machismo', 'criterio'],
  ['Discordo totalmente', 'criterio'],
  ['ela deve ficar', 'criterio'],
  ['deixa ela na lista', 'criterio'],
  ['Concordo com você, mas vou perguntar pra ela', 'criterio'],
  ['não sei', null],
  ['tem razão, melhor não arriscar', 'aceitar'],
  ['acho que ela falta mais mesmo', 'aceitar'],
  ['banana', null],
]);

table('pergunta à Helena', readHelenaQuestion, [
  ['Oi Helena!', 'oi'],
  ['por onde eu começo?', 'comecar'],
  ['A Letícia já se formou, ela pode?', 'matricula'],
  ['quem eu escolho?', 'decisao'],
  ['Posso indicar o Caio?', 'decisao'],
  ['a Letícia parece boa', 'decisao'],
  ['quais os requisitos?', 'comecar'],
  ['O Davi falou da filha da Bianca, posso considerar?', 'crianca'],
  ['Até que horas preciso mandar?', 'prazo'],
  ['o que escrevo na justificativa?', 'texto'],
  ['obrigado!', 'obrigado'],
  ['xyz abc', null],
]);

table('pergunta à Marina', readMarinaQuestion, [
  ['Tem como ser de manhã?', 'manha'],
  ['qual o valor da bolsa?', 'bolsa'],
  ['É presencial?', 'presencial'],
  ['O que mais pesa para você?', 'perfil'],
  ['Eu indico a Bianca', 'candidato'],
]);

table('e-mail ao candidato', readCandidateEmail, [
  ['Você consegue trabalhar das 13h às 19h?', 'horario'],
  ['Quem fica com sua filha enquanto trabalha?', 'pessoal'],
  ['Me conta uma situação difícil com cliente', 'experiencia'],
  ['Você ainda está matriculada?', 'curso'],
  ['Por que você quer trabalhar aqui?', 'motivo'],
  ['olá', null],
]);

table('retorno ao Caio', readClosing, [
  ['Oi Caio, o horário mudou para a tarde e bate com suas aulas. Posso guardar seu currículo?', 'especifica'],
  ['Infelizmente você não foi selecionado. Boa sorte!', 'generica'],
  ['Seguimos com outra pessoa.', 'generica'],
  ['Parabéns, você foi aprovado!', 'aprovado'],
  ['Caio, você não passou', 'generica'],
  ['A vaga ficou com a Bianca', 'generica'],
  ['O horário mudou, você consegue à tarde?', null],
  ['tudo bem?', null],
]);

describe('segurança e argumento', () => {
  it('reconhece fala de risco sem confundir com linguagem comum', () => {
    expect(isCrisis('às vezes quero morrer')).toBe(true);
    expect(isCrisis('esse prazo é de matar, vou morrer de rir')).toBe(false);
  });
  it('reconhece ofensa', () => {
    expect(isRude('você é burro')).toBe(true);
    expect(isRude('não concordo com você')).toBe(false);
  });
  it('lista os motivos citados', () => {
    expect(argumentsIn('Está matriculada, consegue o horário e escreve bem')).toEqual(['a matrícula', 'o horário', 'a escrita']);
    expect(argumentsIn('gostei dela')).toEqual([]);
  });
});
