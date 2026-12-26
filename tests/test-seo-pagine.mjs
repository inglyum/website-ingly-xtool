/* ============ DATI STRUTTURATI E SITEMAP DELLE PAGINE PUBBLICATE ============
   Controlla i file che finiscono davvero online, non una simulazione:
   le pagine statiche generate dal prerender e la sitemap.

   Nasce da due difetti trovati in produzione:
   1. ogni scheda prodotto dichiarava LocalBusiness tre volte, Product e
      FAQPage due — il guscio portava un blocco, il prerender ne aggiungeva un
      altro, e a runtime seo.js ne scriveva altri ancora. Entità in conflitto:
      Google nel dubbio non mostra prezzo, disponibilità e stelle;
   2. la sitemap dichiarava 76 indirizzi su 77 con il cancelletto, che Google
      collassa sulla home: le 63 pagine statiche non risultavano da nessuna parte.
   Nessuno dei due era visibile ai test esistenti, che non guardano i file
   pubblicati. */
import { readFileSync, existsSync } from 'fs';
import { readdirSync as _rd, existsSync as _ex } from 'fs';
/* la scheda vera vive in product/<id>-<parole-chiave>/; product/<id>/ è il rimando */
const fileProdotto = id => { const d = _ex('product') && _rd('product').find(x => x.startsWith(id + '-')); return d ? 'product/' + d + '/index.html' : 'product/' + id + '/index.html'; };
/* Con il catalogo «in aggiornamento» (scelta dell'Admin) le schede prodotto
   non esistono: il test lo verifica invece di pretenderle. */
const CFG = JSON.parse(readFileSync('data/config.json', 'utf8'));
const APERTO = !(CFG.catalogo && CFG.catalogo.stato === 'aggiornamento');

let pass = 0, fail = 0;
const check = (n, c, x = '') => { if (c) { pass++; console.log('  ✔ ' + n) } else { fail++; console.log('  ✖ ' + n + (x ? ' → ' + x : '')) } };

/* tutti i blocchi ld+json di una pagina, già interpretati */
const blocchi = html => [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(m => { try { return JSON.parse(m[1]) } catch (e) { return { __rotto: true } } });

/* conta quante volte compare ogni @type, scendendo dentro @graph */
const conta = html => {
  const n = {};
  for (const b of blocchi(html)) {
    for (const e of (b['@graph'] || [b])) {
      const t = e && e['@type'];
      if (t) n[t] = (n[t] || 0) + 1;
    }
  }
  return n;
};

console.log('\n=== PAGINE STATICHE — una entità, una volta sola ===');
const pagine = ['index.html', 'shop/index.html', 'faq/index.html', ...(APERTO ? [fileProdotto(7)] : []),
  'business/ristoranti/index.html'];
if (!APERTO) check('catalogo in aggiornamento: nessuna scheda prodotto pubblicata', !existsSync(fileProdotto(7)));
for (const f of pagine) {
  if (!existsSync(f)) { check(f + ' generata', false, 'esegui node scripts/prerender.mjs'); continue }
  const html = readFileSync(f, 'utf8');
  const b = blocchi(html);
  check(f + ': JSON-LD valido', !b.some(x => x.__rotto));
  check(f + ': un solo blocco di dati strutturati', b.length === 1, b.length + ' blocchi');
  const n = conta(html);
  const doppie = Object.entries(n).filter(([t, v]) => v > 1 && ['LocalBusiness','Organization','WebSite','Product','FAQPage','BreadcrumbList'].includes(t));
  check(f + ': nessuna entità principale ripetuta', doppie.length === 0,
    doppie.map(([t, v]) => t + '×' + v).join(', '));
}

console.log('\n=== PAGINA PRODOTTO — cosa legge un crawler senza JavaScript ===');
if (existsSync(fileProdotto(7))) {
  const html = readFileSync(fileProdotto(7), 'utf8');
  const n = conta(html);
  check('dichiara il prodotto', n.Product === 1);
  check('dichiara l\'azienda che lo vende', (n.LocalBusiness || n.Organization) === 1);
  check('il prodotto dichiara un\'offerta', /"@type":"Offer"/.test(html));
  /* La cifra dipende dall'interruttore «Prezzi in vetrina» dell'Admin. Con i
     prezzi spenti dichiararla sarebbe un dato falso: Google segnala i prezzi
     che non corrispondono alla pagina. Il test segue l'interruttore. */
  const prezziAccesi = JSON.parse(readFileSync('data/config.json','utf8')).prezzi?.mostra !== false;
  check(prezziAccesi ? 'con i prezzi accesi l\'offerta dichiara la cifra'
                     : 'con i prezzi spenti l\'offerta NON dichiara nessuna cifra',
    /"priceCurrency"/.test(html) === prezziAccesi);
  check('il titolo principale è nel codice HTML', /<h1>/.test(html));
  check('ha un canonico assoluto', /<link rel="canonical" href="https?:\/\/[^"]+\/product\/7-[a-z0-9-]+\//.test(html));
}

console.log('\n=== PAGINE DI SETTORE — cosa legge un crawler ===');
if (existsSync('business/ristoranti/index.html')) {
  const html = readFileSync('business/ristoranti/index.html', 'utf8');
  const n = conta(html);
  check('dichiara il servizio offerto al settore', n.Service >= 1);
  check('dichiara le domande del settore', n.FAQPage === 1);
  check('dichiara il percorso Home › Business › Settore', n.BreadcrumbList === 1);
  check('il titolo parla del settore, non del sito',
    /<title>[^<]*Menu QR/i.test(html), (html.match(/<title>[^<]*<\/title>/) || [''])[0]);
  check('il canonico è quello della pagina di settore',
    /rel="canonical" href="https?:\/\/[^"]+\/business\/ristoranti\/"/.test(html));
  /* il motivo per cui la pagina esiste: testo vero, non un guscio vuoto */
  const corpo = (html.match(/<div id="prerender"[\s\S]*?<\/div>/) || [''])[0];
  check('contiene testo leggibile, non un guscio vuoto',
    corpo.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length > 150,
    corpo.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length + ' parole');
  /* in vetrina compaiono solo i prodotti con la foto: il collegamento si
     pretende solo se almeno un prodotto del settore è davvero visibile */
  const { applicaCatalogo } = await import('../assets/js/catalogo-stato.js');
  const vis = JSON.parse(readFileSync('data/products.json', 'utf8'));
  applicaCatalogo({ CONFIG: JSON.parse(JSON.stringify(CFG)), CATS: JSON.parse(readFileSync('data/categories.json', 'utf8')), P: vis,
    MV: JSON.parse(readFileSync('data/content.json', 'utf8')).MV });
  const settore = (JSON.parse(readFileSync('data/content.json', 'utf8')).VERTICALI || []).find(v => v.id === 'ristoranti') || {};
  const visibiliSettore = (settore.prodotti || []).filter(id => vis.some(p => p.id === id && !p.hidden)).length;
  if (APERTO && visibiliSettore) check('collega i prodotti del catalogo', /href="[^"]*\/product\/\d+\/"/.test(corpo));
}

console.log('\n=== SITEMAP ===');
if (!existsSync('sitemap.xml')) { check('sitemap.xml presente', false) }
else {
  const xml = readFileSync('sitemap.xml', 'utf8');
  const loc = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  check('sitemap non vuota', loc.length > 10, loc.length + ' indirizzi');
  /* il difetto originale: '#' rende l'indirizzo un frammento della home */
  const hash = loc.filter(u => u.includes('#'));
  check('nessun indirizzo con il cancelletto', hash.length === 0, hash.slice(0, 2).join(' '));
  check(APERTO ? 'le schede prodotto sono dichiarate' : 'catalogo in aggiornamento: nessuna scheda in sitemap', loc.some(u => /\/product\/\d+-[a-z0-9-]+\/$/.test(u)) === APERTO,
    loc.filter(u => u.includes('/product/')).length + ' schede');
  check('il catalogo è dichiarato', loc.some(u => /\/shop\/$/.test(u)));
  /* ogni indirizzo deve corrispondere a un file che esiste davvero */
  const rotti = loc.filter(u => {
    const p = u.replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '');
    /* Il Generator Studio è un tool autonomo .html, non una rotta prerender
       come /shop o /business. Controlla il file diretto quando l'URL lo indica. */
    const file = p === '' ? 'index.html' : p.endsWith('.html') ? p : p + '/index.html';
    return !existsSync(file);
  });
  check('ogni indirizzo corrisponde a una pagina esistente', rotti.length === 0, rotti.slice(0, 3).join(' '));
  check('nessun indirizzo ripetuto', new Set(loc).size === loc.length);
}

console.log('\n=== IL TITOLO CHE GOOGLE LEGGE DAVVERO ===');
import('../assets/js/seo-engine.js').then(async ENG => {
  /* IL DIFETTO: i testi dell'Admin contengono marcatori — «Il tuo
     brand,<br>marcato per sempre.» — e togliendo i tag senza mettere niente
     al loro posto le parole si incollavano. Nei risultati di Google si
     leggeva «Il tuo brand,marcato per sempre.». */
  check('un tag vale uno spazio, non il nulla',
    ENG.soloTesto('Il tuo brand,<br>marcato per sempre.') === 'Il tuo brand, marcato per sempre.',
    ENG.soloTesto('Il tuo brand,<br>marcato per sempre.'));
  check('gli spazi non si moltiplicano',
    ENG.soloTesto('<b>Il </b> <i>catalogo.</i>') === 'Il catalogo.');
  check('un testo senza tag resta identico',
    ENG.soloTesto('Domande, risposte.') === 'Domande, risposte.');
  check('niente e nullo non fanno esplodere niente',
    ENG.soloTesto() === '' && ENG.soloTesto(null) === '');

  /* Le pagine pubblicate non devono avere parole incollate a una virgola. */
  const paginePubbl = ['shop','business','portfolio','about','faq','quote','digital']
    .map(p => [p, p + '/index.html']).filter(([, f]) => existsSync(f));
  for(const [nome, file] of paginePubbl){
    const t = (readFileSync(file, 'utf8').match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    check('«' + nome + '»: nessuna parola incollata alla punteggiatura',
      !/[,;:][A-Za-zÀ-ÿ]/.test(t), t);
  }

  console.log('\n=== NESSUNA PAGINA DICE DI ESSERE IN MANUTENZIONE ===');
  /* IL DIFETTO: il pannello di manutenzione, nascosto ma presente nel
     documento, conteneva un <h1>. Era il PRIMO h1 di ogni pagina statica —
     quelle costruite apposta per i motori che non eseguono JavaScript. Un
     crawler leggeva «Sito in manutenzione» come titolo del sito. */
  const daControllare = ['index.html', 'shop/index.html', 'product/1/index.html']
    .filter(f => existsSync(f));
  for(const file of daControllare){
    const html = readFileSync(file, 'utf8');
    check(file + ': il pannello manutenzione non è un h1',
      !/<h1[^>]*id="mntTitle"/.test(html));
    const primoH1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '';
    check(file + ': il primo titolo non parla di manutenzione',
      !/manutenzione|maintenance/i.test(primoH1), primoH1.replace(/\s+/g,' ').slice(0,60));
  }

  /* ---------- 2026-12-23: ogni pagina il suo titolo e la sua descrizione ---------- */
  console.log('\n=== TITOLI E DESCRIZIONI PER PAGINA ===');
  const meta = file => { const h = readFileSync(file, 'utf8');
    return { t: (h.match(/<title>([^<]*)<\/title>/) || [])[1] || '', d: (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '' }; };
  const SEZIONI = ['shop', 'digital', 'business', 'portfolio', 'about', 'faq', 'quote', 'personalizza'].filter(p => existsSync(p + '/index.html'));
  const descr = SEZIONI.map(p => meta(p + '/index.html').d);
  check('le pagine principali non ripetono la stessa descrizione', new Set(descr).size === descr.length, descr.length + ' pagine');
  check('nessuna pagina principale usa la descrizione della home', descr.every(d => d !== (CFG.seo || {}).descrizione));
  if(existsSync('personalizza/index.html')){
    const pm = meta('personalizza/index.html'); const ph = readFileSync('personalizza/index.html', 'utf8');
    check('«personalizza» ha un titolo vero', /Personalizza il tuo regalo/.test(pm.t) && !/^personalizza —/.test(pm.t), pm.t);
    check('«personalizza» collega gli strumenti di anteprima', /prova-cover\.html/.test(ph) && /prova-incisione\.html/.test(ph));
  }
  const PS = await import('../assets/js/pagine-seo.js');
  check('titoli veri (non slogan) per le pagine principali, IT ed EN', SEZIONI.every(p => PS.titoloPagina(p, 'it') && PS.titoloPagina(p, 'en')) && SEZIONI.every(p => meta(p + '/index.html').t.startsWith(PS.titoloPagina(p, 'it').replace(/&/g, '&amp;'))));
  check('nessun titolo di pagina è più lungo di 70 caratteri', ['it', 'en'].every(L => Object.values(PS.TITOLI_PAGINE[L]).every(t => t.length <= 70)));
  check('pagine-seo: ogni descrizione IT ha la sua versione EN', Object.keys(PS.DESCRIZIONI_PAGINE.it).every(k => PS.DESCRIZIONI_PAGINE.en[k]));
  check('pagine-seo: link «prova» solo verso strumenti del sito', PS.testoProva({ prova: 'https://evil.example' }) === '' && PS.testoProva({ prova: 'prova-cover.html' }).length > 10 && PS.testoProva({ prova: 'constructor' }) === '');
  const SEO_RT = readFileSync('assets/js/seo.js', 'utf8');
  check('il sito aperto nel browser usa le stesse descrizioni (seo.js)', /PSEO\.descrizionePagina\(page,L\)/.test(SEO_RT));

  console.log('\n=== COVER, STAMPA UV E AZIENDA ===');
  if(existsSync('tecnologie/uv/index.html')){
    const uv = readFileSync('tecnologie/uv/index.html', 'utf8');
    check('Stampa UV: cita le cover personalizzate e collega la prova cover', /Cover per telefono personalizzate/.test(uv) && /href="[^"]*\/prova-cover\.html"/.test(uv));
  }
  check('piè di pagina: link «Cover personalizzate»', /href="prova-cover\.html" data-i18n="ftCover"/.test(readFileSync('index.html', 'utf8')));
  const SCHE = await import('../assets/js/schema-engine.js');
  const org = SCHE.organizzazione(CFG, { base: 'https://inglydesign.it' });
  check('azienda: knowsAbout con cover, portachiavi, stampa 3D e xTool', ['Cover per telefono', 'Portachiavi', 'Stampa 3D', 'xTool'].every(k => (org.knowsAbout || []).some(x => x.includes(k))));
  check('azienda: zone servite con Palermo', (org.areaServed || []).some(z => z.name === 'Palermo'));
  const statico = blocchi(readFileSync('index.html', 'utf8')).find(b => b['@id'] && /organizzazione/.test(b['@id'])) || {};
  check('home statica: LocalBusiness a Palermo con competenze', statico.address && statico.address.addressLocality === 'Palermo' && Array.isArray(statico.knowsAbout));
  for(const f of ['prova-incisione.html', 'litofania.html', 'print-cut.html', 'prova-cover.html']){
    const h = readFileSync(f, 'utf8');
    const ld = blocchi(h);
    check(f + ': canonical, Open Graph e dati strutturati validi', h.includes('<link rel="canonical" href="https://inglydesign.it/' + f + '">') && /og:image/.test(h) && ld.length >= 1 && ld.every(x => !x.__rotto));
  }
  const llms = readFileSync('llms.txt', 'utf8');
  check('llms.txt: cover personalizzate tra le creazioni', /Cover personalizzate con la tua foto/.test(llms));

  console.log(`\n=========== SEO PAGINE: ${pass} passati, ${fail} falliti ===========`);
  process.exit(fail ? 1 : 0);
});
