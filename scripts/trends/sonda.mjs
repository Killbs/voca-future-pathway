const urls = `https://jornal.usp.br/feed/
https://jornal.usp.br/?s=mercado+de+trabalho&feed=rss2
https://porvir.org/feed/
https://agenciasebrae.com.br/feed/
https://g1.globo.com/rss/g1/trabalho-e-carreira/
https://g1.globo.com/rss/g1/concursos-e-emprego/
https://exame.com/carreira/feed/
https://exame.com/feed/
https://www.infomoney.com.br/carreira/feed/
https://forbes.com.br/carreira/feed/
https://forbes.com.br/feed/
https://fastcompanybrasil.com/worklife/feed/
https://fastcompanybrasil.com/feed/
https://www.cnnbrasil.com.br/tudo-sobre/mercado-de-trabalho/feed/
https://www.cnnbrasil.com.br/feed/
https://theconversation.com/br/articles.atom
https://agenciagov.ebc.com.br/noticias/RSS
https://www12.senado.leg.br/noticias/feed/todasnoticias/RSS
https://agencia.fapesp.br/rss/
https://noticias.portaldaindustria.com.br/rss/
https://noticias.portaldaindustria.com.br/feed/
https://www.ipea.gov.br/portal/?format=feed&type=rss
https://portal.fgv.br/rss.xml
https://www.gov.br/trabalho-e-emprego/pt-br/noticias-e-conteudo/RSS
https://agenciadenoticias.ibge.gov.br/agencia-rss
https://vocerh.abril.com.br/feed
https://vocesa.abril.com.br/feed
https://guiadoestudante.abril.com.br/feed
https://www.mundorh.com.br/feed/
https://rhpravoce.com.br/feed/
https://canaltech.com.br/rss/
https://olhardigital.com.br/carreira/feed/
https://diariodocomercio.com.br/feed/
https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml`.split('\n');
await Promise.all(urls.map(async (u) => {
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(25000), headers: { 'user-agent': 'SeuFuturoTendencias/1.0 (+https://www.seufuturo.com.br)' } });
    const t = await r.text(); const items = t.match(/<(item|entry)\b[\s\S]*?<\/\1>/g) ?? [];
    const d = items.map((i) => new Date(i.match(/<(?:pubDate|published|dc:date)>([^<]*)/)?.[1] ?? NaN)).filter((x) => !isNaN(x)).sort((a, b) => a - b);
    const work = items.filter((i) => /profiss|emprego|vaga|mercado de trabalho|carreira|contrata|habilidade/i.test(i));
    console.log(`SONDA ${r.status} ${u} itens=${items.length} trabalho=${work.length} de=${d[0]?.toISOString().slice(0, 10)} a=${d.at(-1)?.toISOString().slice(0, 10)} :: ${work.slice(0, 3).map((i) => (i.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? '').replace(/<!\[CDATA\[|\]\]>/g, '').trim().slice(0, 70)).join(' | ')}`);
  } catch (e) { console.log(`SONDA ERRO ${u} ${e.cause?.code ?? e}`); }
}));
