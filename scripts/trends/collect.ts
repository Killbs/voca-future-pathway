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

/** Agência Brasil: reprodução livre com crédito. */
const FEEDS = ['economia', 'educacao', 'geral'].map((name) => `https://agenciabrasil.ebc.com.br/rss/${name}/feed.xml`);

/** GDELT: índice aberto de notícias, uso livre com citação. Busca em inglês sobre a tradução das matérias. */
const QUERIES = [
  '("labor market" OR "job market")',
  '("future of work" OR "professions of the future")',
  '("shortage of professionals" OR "qualified labor" OR "skilled labor")',
  '("artificial intelligence" AND (jobs OR professionals))',
  '("nursing professionals" OR "health professionals") (hiring OR vacancies)',
  '(engineers OR programmers OR developers) (hiring OR vacancies)',
  '("creative economy" OR "audiovisual sector" OR "fashion industry")',
  '("tourism jobs" OR "green jobs" OR "teacher shortage")',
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

export function parseFeed(xml: string, outlet: string): Raw[] {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].flatMap(([, body]) => {
    const tag = (name: string) => body.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? '';
    const url = safeUrl(clean(tag('link'), 500));
    const date = new Date(clean(tag('pubDate'), 60));
    const title = clean(tag('title'), 200);
    return url && title && !Number.isNaN(date.getTime()) ? [{ title, summary: clean(tag('description'), 400), outlet, url, date: date.toISOString().slice(0, 10) }] : [];
  });
}

interface GdeltArticle { url?: string; title?: string; seendate?: string; domain?: string }
export function parseGdelt(json: { articles?: GdeltArticle[] }): Raw[] {
  return (json.articles ?? []).flatMap(({ url, title, seendate, domain }) => {
    const link = safeUrl(url ?? '');
    const date = seendate?.match(/^(\d{4})(\d{2})(\d{2})/);
    // O GDELT separa a pontuação dos títulos com espaços.
    const text = clean(title ?? '', 200).replace(/ ([,.:;!?%])/g, '$1');
    return link && date && text && domain ? [{ title: text, summary: '', outlet: domain.replace(/^www\./, ''), url: link, date: date.slice(1).join('-') }] : [];
  });
}

const WORK = /\b(profiss\w+|emprego\w*|vagas?|mercado de trabalho|carreiras?|contrata\w+|mao de obra|qualifica\w+|habilidades?|competencias?|estagi\w+|salari\w+|trabalhador\w*|futuro do trabalho)\b/;
/** Notícia de trabalho que não diz nada sobre para onde o mercado vai, ou que não cabe a menores. */
const NOISE = /\b(morr\w+|mort[eo]s?|acidente\w*|pres[oa]s?|policia\w*|crime\w*|assassin\w*|estupr\w*|assedi\w*|suicid\w*|apostas?|bets?|loteria|eleic\w+|candidat[oa] a (prefeit\w+|governador\w*|president\w+)|futebol|gabarito)\b/;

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
    if (item.date < oldest || item.date > today || !WORK.test(text) || NOISE.test(text)) continue;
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
  for (const url of FEEDS) {
    const response = await get(url);
    if (response) raw.push(...parseFeed(await response.text(), 'Agência Brasil'));
  }
  for (const query of QUERIES) {
    const params = new URLSearchParams({ query: `${query} sourcelang:portuguese sourcecountry:brazil`, mode: 'artlist', format: 'json', timespan: '30d', maxrecords: '75', sort: 'hybridrel' });
    const response = await get(`https://api.gdeltproject.org/api/v2/doc/doc?${params}`);
    if (response) {
      const text = await response.text();
      try {
        raw.push(...parseGdelt(JSON.parse(text)));
      } catch {
        log('warn', 'GDELT não devolveu JSON', { query, text: text.slice(0, 120) });
      }
    }
    // O GDELT pede intervalo entre consultas.
    await new Promise((resolve) => setTimeout(resolve, 6_000));
  }
  const items = prepare(raw);
  log('info', 'coleta concluída', { brutas: raw.length, aproveitadas: items.length, veiculos: new Set(items.map((item) => item.outlet)).size });
  return items;
}
