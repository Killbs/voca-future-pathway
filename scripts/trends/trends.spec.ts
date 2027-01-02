import { describe, expect, it, vi } from 'vitest';
import { CAREERS } from '../../src/features/portrait/careers';
import { review, write } from './ai';
import { clean, type NewsItem, parseFeed, prepare, STUDIES } from './collect';
import { check, type Draft, select } from './validate';

const now = new Date('2027-01-04T12:00:00Z');
const item = (id: string, outlet: string, title = 'Hospitais buscam enfermeiros e vagas crescem 12%'): NewsItem => ({ id, title, summary: '', outlet, url: `https://${outlet}/${id}`, date: '2027-01-02' });
const items = [item('n1', 'a.com.br'), item('n2', 'b.com.br'), item('n3', 'c.com.br'), ...STUDIES];
const draft = (extra: Partial<Draft> = {}): Draft => ({ title: 'Cresce a busca por enfermagem', summary: 'Hospitais abriram mais vagas: alta de 12%.', tip: 'Converse com quem trabalha na área.', careers: ['enfermagem'], sourceIds: ['n1', 'n2', 'n3'], ...extra });
const kind = (extra: Partial<Draft>) => { const result = check(draft(extra), items); return 'trend' in result ? result.trend.kind : result.rejected; };

describe('coleta', () => {
  it('lê o RSS da Agência Brasil e limpa o HTML', () => {
    const xml = '<rss><channel><item><title>Falta mão de obra</title><link>https://agenciabrasil.ebc.com.br/x</link><description>&lt;p&gt;Sobram &lt;b&gt;vagas&lt;/b&gt; &amp;amp; cursos&lt;/p&gt;</description><pubDate>Mon, 26 Oct 2026 15:22:00 -0300</pubDate></item><item><title>Link ruim</title><link>javascript:alert(1)</link><pubDate>Mon, 26 Oct 2026 15:22:00 -0300</pubDate></item></channel></rss>';
    expect(parseFeed(xml, 'Agência Brasil')).toEqual([{ title: 'Falta mão de obra', summary: 'Sobram vagas & cursos', outlet: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/x', date: '2026-10-26' }]);
  });
  it('lê Atom, com o link no atributo', () => {
    const xml = '<feed><entry><title type="html">O futuro do trabalho</title><link rel="alternate" type="text/html" href="https://theconversation.com/x"/><published>2026-12-30T10:00:00Z</published><summary>Resumo</summary></entry></feed>';
    expect(parseFeed(xml, 'The Conversation')).toEqual([{ title: 'O futuro do trabalho', summary: 'Resumo', outlet: 'The Conversation', url: 'https://theconversation.com/x', date: '2026-12-30' }]);
  });
  it('deixa de fora concurso, benefício e citação solta a trabalho', () => {
    const raw = (title: string, summary = '') => ({ title, summary, outlet: 'a', url: `https://a/${title.length}`, date: '2027-01-02' });
    expect(prepare([raw('Profissionais largam emprego por conteúdo erótico'), raw('Concurso tem 300 vagas'), raw('Salário mínimo passa a valer'), raw('10 séries do ano', 'Um profissional em apuros')], now)).toEqual([]);
    expect(prepare([raw('O que muda em 2027', 'Novas habilidades e profissões ganham espaço')], now)).toHaveLength(1);
  });
  it('não quebra com código de caractere inválido', () => expect(clean('a &#x110000; b', 20)).toBe('a b'));
  it('fica com trabalho, tira ruído, matéria velha e a mesma matéria em outro site', () => {
    const raw = (title: string, outlet: string, date = '2027-01-02') => ({ title, summary: '', outlet, url: `https://${outlet}/${title.length}`, date });
    const kept = prepare([
      raw('Empresas de tecnologia ampliam contratação de programadores', 'a.com'),
      raw('Empresas de tecnologia ampliam a contratação de programadores no país', 'b.com'),
      raw('Chuva forte atinge o litoral', 'c.com'),
      raw('Trabalhador morre em acidente', 'd.com'),
      raw('Mercado de trabalho para arquitetos muda', 'e.com', '2026-08-01'),
    ], now);
    expect(kept.map((news) => news.title)).toEqual(['Empresas de tecnologia ampliam contratação de programadores']);
  });
});

describe('regras antes de publicar', () => {
  it('três veículos, ou estudo com notícia, viram tendência; menos que isso é sinal', () => {
    expect(kind({})).toBe('tendencia');
    expect(kind({ sourceIds: ['n1', 'estudo-wef-2025'] })).toBe('tendencia');
    expect(kind({ sourceIds: ['n1', 'n2'] })).toBe('sinal');
  });
  it('link, veículo e data vêm da coleta, nunca da IA', () => {
    const result = check(draft(), items);
    expect('trend' in result && result.trend.sources[0]).toEqual({ title: items[0].title, outlet: 'a.com.br', url: 'https://a.com.br/n1', date: '2027-01-02' });
  });
  it.each([
    ['número inventado', { summary: 'As vagas subiram 45%.' }, /número sem fonte: 45/],
    ['fonte inexistente', { sourceIds: ['n1', 'n99'] }, /fontes inválidas/],
    ['só estudo', { summary: 'Muda tudo.', sourceIds: ['estudo-wef-2025'] }, /sem notícia/],
    ['promessa', { tip: 'Faça o curso: emprego garantido.' }, /promessa/],
    ['alarme', { title: 'Essa profissão vai acabar' }, /promessa ou alarme/],
    ['link no texto', { tip: 'Veja www.curso.com' }, /link/],
    ['HTML no texto', { title: '<img src=x>' }, /marcação/],
    ['carreira fora do catálogo', { careers: ['astronauta'] }, /carreiras/],
    ['texto longo', { title: 'a'.repeat(120) }, /longo/],
  ])('recusa %s', (_, extra, reason) => expect(kind(extra)).toMatch(reason));
  it('limita sinais e põe tendências primeiro', () => {
    const trend = (title: string, k: 'tendencia' | 'sinal') => ({ kind: k, title, summary: '', tip: '', careers: [], sources: [] });
    const result = select([...Array.from({ length: 6 }, (_, i) => trend(`s${i}`, 'sinal')), trend('t', 'tendencia'), trend('T', 'tendencia')]);
    expect(result.map((entry) => entry.title)).toEqual(['t', 's0', 's1', 's2', 's3']);
  });
});

describe('IA', () => {
  const answer = (value: unknown, stop_reason = 'end_turn') => new Response(JSON.stringify({ stop_reason, content: [{ type: 'thinking' }, { type: 'text', text: JSON.stringify(value) }] }));
  it('pede JSON, limita as carreiras ao catálogo e não usa parâmetros recusados pelo modelo', async () => {
    const request = vi.fn().mockResolvedValue(answer({ trends: [draft()] }));
    expect(await write('k', items, request)).toEqual([draft()]);
    const body = JSON.parse(request.mock.calls[0][1].body);
    expect(body.output_config.format.schema.properties.trends.items.properties.careers.items.enum).toHaveLength(CAREERS.length);
    ['temperature', 'tool_choice', 'thinking'].forEach((name) => expect(body).not.toHaveProperty(name));
  });
  it('descarta resposta cortada e tenta mais uma vez', async () => {
    const request = vi.fn().mockResolvedValueOnce(answer({}, 'max_tokens')).mockResolvedValueOnce(answer({ trends: [] }));
    expect(await write('k', items, request)).toEqual([]);
  });
  it('chave inválida para na hora', async () => {
    const request = vi.fn().mockResolvedValue(new Response('{}', { status: 401 }));
    await expect(write('k', items, request)).rejects.toThrow('HTTP 401');
    expect(request).toHaveBeenCalledTimes(1);
  });
  it('sem veredito, ou com veredito dividido, não publica', async () => {
    const result = check(draft(), items);
    const trend = 'trend' in result ? result.trend : null!;
    const results = [{ index: 0, approved: true, reason: '' }, { index: 1, approved: true, reason: '' }, { index: 1, approved: false, reason: 'dúvida' }];
    expect(await review('k', [trend, trend, trend], items, vi.fn().mockResolvedValue(answer({ results })))).toHaveLength(1);
  });
});
