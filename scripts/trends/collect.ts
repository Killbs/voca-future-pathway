/** Busca e limpa notícias sobre trabalho. Só título, resumo curto, veículo, data e link; nunca o texto completo. */

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  outlet: string;
  url: string;
  /** AAAA-MM-DD */
  date: string;
  study?: boolean;
}
type Raw = Omit<NewsItem, 'id'>;

export const log = (level: 'info' | 'warn' | 'error', message: string, extra: object = {}) =>
  console[level](JSON.stringify({ level, scope: 'trends', message, ...extra }));

/**
 * RSS abertos, testados a partir do GitHub em jan/2027. O site mostra só título
 * (ao passar o mouse), veículo, data e link; o resumo do feed serve de base
 * para a IA e não é republicado. O GDELT foi testado e descartado: recusa ou
 * estoura o tempo na maioria das consultas feitas pelo GitHub.
 */
const FEEDS: [outlet: string, url: string][] = [
  ['Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/economia/feed.xml'],
  ['Agência Brasil', 'https://agenciabrasil.ebc.com.br/rss/educacao/feed.xml'],
  ['G1', 'https://g1.globo.com/rss/g1/trabalho-e-carreira/'],
  ['Forbes Brasil', 'https://forbes.com.br/carreira/feed/'],
  ['Fast Company Brasil', 'https://fastcompanybrasil.com/worklife/feed/'],
  ['Você RH', 'https://vocerh.abril.com.br/feed'],
  ['The Conversation', 'https://theconversation.com/br/articles.atom'],
  ['Agência Sebrae', 'https://agenciasebrae.com.br/feed/'],
  ['Porvir', 'https://porvir.org/feed/'],
  ['Jornal da USP', 'https://jornal.usp.br/feed/'],
  ['Agência IBGE', 'https://agenciadenoticias.ibge.gov.br/agencia-rss'],
  ['Canaltech', 'https://canaltech.com.br/rss/'],
];

/** Estudos conferidos à mão. Dão peso a uma tendência, junto com pelo menos uma notícia. */
export const STUDIES: NewsItem[] = [
  {
    id: 'estudo-wef-2025',
    study: true,
    title: 'Relatório Futuro do Trabalho 2025',
    summary: 'Projeta saldo de 78 milhões de empregos no mundo até 2030 e mudança em 39% das habilidades atuais. Crescem dados, inteligência artificial e desenvolvimento de software, e também cuidados, educação e construção.',
    outlet: 'Fórum Econômico Mundial',
    url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/',
    date: '2025-01-08',
  },
];

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (text: string) =>
  text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (all, name: string) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? all;
    const code = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
  });
export const clean = (html: string, max: number) =>
  decode(decode(html.replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, ''))).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const safeUrl = (text: string) => {
  try {
    const url = new URL(text.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

/** RSS (`item`) ou Atom (`entry`). */
export function parseFeed(xml: string, outlet: string): Raw[] {
  return [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/g)].flatMap(([, , body]) => {
    const tag = (...names: string[]) => names.map((name) => body.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`))?.[1]).find(Boolean) ?? '';
    const url = safeUrl(clean(tag('link'), 500) || clean(body.match(/<link\b[^>]*\bhref="([^"]+)"/)?.[1] ?? '', 500));
    const date = new Date(clean(tag('pubDate', 'published'), 60));
    const title = clean(tag('title'), 200);
    return url && title && !Number.isNaN(date.getTime()) ? [{ title, summary: clean(tag('description', 'summary'), 400), outlet, url, date: date.toISOString().slice(0, 10) }] : [];
  });
}

const WORK = /\b(profiss\w+|emprego\w*|vagas?|mercado de trabalho|carreiras?|contrata\w+|mao de obra|qualifica\w+|habilidades?|competencias?|estagi\w+|salari\w+|trabalhador\w*|futuro do trabalho)\b/g;
/** Notícia de trabalho que não diz nada sobre para onde o mercado vai, ou que não cabe a menores. */
const NOISE = /\b(morr\w+|mort[eo]s?|acidente\w*|pres[oa]s?|policia\w*|crime\w*|assassin\w*|estupr\w*|assedi\w*|suicid\w*|erotic\w*|porno\w*|onlyfans|prostitu\w*|sexual\w*|drogas?|apostas?|bets?|loteria|eleic\w+|candidat[oa] a (prefeit\w+|governador\w*|president\w+)|futebol|gabarito|concursos?|seletivos?|processo seletivo|edital|editais|sisu|encceja|enem|vestibular\w*|abono|pis|fgts|inss|bolsa familia|salario[ -](minimo|maternidade|paternidade)|licenca[ -](maternidade|paternidade)|decimo terceiro|mei|horoscopo)\b/;

const hits = (text: string) => new Set(plain(text).match(WORK) ?? []);
/** Palavra de trabalho no título, ou duas diferentes no conjunto: uma só no resumo costuma ser acaso. */
const aboutWork = (title: string, summary: string) => hits(title).size > 0 || hits(`${title} ${summary}`).size > 1;

const words = (text: string) => new Set(plain(text).match(/[a-z0-9]{4,}/g) ?? []);
/** A mesma matéria republicada por vários sites conta uma vez só, senão uma agência viraria "três fontes". */
export function sameStory(a: string, b: string) {
  const [x, y] = [words(a), words(b)];
  const shared = [...x].filter((word) => y.has(word)).length;
  return shared / Math.max(1, Math.min(x.size, y.size)) >= 0.6;
}

export function prepare(raw: Raw[], now = new Date(), maxDays = 60, limit = 120): NewsItem[] {
  const oldest = new Date(now.getTime() - maxDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const today = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const kept: Raw[] = [];
  for (const item of [...raw].sort((a, b) => b.date.localeCompare(a.date))) {
    const text = plain(`${item.title} ${item.summary}`);
    if (item.date < oldest || item.date > today || !aboutWork(item.title, item.summary) || NOISE.test(text)) continue;
    if (kept.length < limit && !kept.some((other) => other.url === item.url || sameStory(other.title, item.title))) kept.push(item);
  }
  return kept.map((item, i) => ({ id: `n${i + 1}`, ...item }));
}

async function get(url: string): Promise<Response | null> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'user-agent': 'SeuFuturoTendencias/1.0 (+https://www.seufuturo.com.br)' } });
    if (response.ok) return response;
    log('warn', 'fonte respondeu com erro', { url, status: response.status });
  } catch (error) {
    log('warn', 'fonte fora do ar', { url, error: String(error) });
  }
  return null;
}

export async function collect(): Promise<NewsItem[]> {
  const raw: Raw[] = [];
  for (const [outlet, url] of FEEDS) {
    const response = await get(url);
    const found = response ? parseFeed(await response.text(), outlet) : [];
    if (response && found.length === 0) log('warn', 'fonte sem itens', { url });
    raw.push(...found);
  }
  const items = prepare(raw);
  log('info', 'coleta concluída', { brutas: raw.length, aproveitadas: items.length, veiculos: new Set(items.map((item) => item.outlet)).size });
  return items;
}
