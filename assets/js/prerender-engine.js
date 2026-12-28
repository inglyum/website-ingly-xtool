/* ============ PRERENDER ENGINE ============
   Genera pagine HTML STATICHE con il contenuto già scritto dentro.

   Il problema che risolve: il sito costruisce tutto con JavaScript. Google
   esegue JavaScript, ma i crawler dei motori AI — GPTBot, PerplexityBot,
   ClaudeBot, Google-Extended — nella quasi totalità dei casi NO: scaricano
   l'HTML e leggono quello. Oggi trovano una pagina vuota. Nessun dato
   strutturato e nessun titolo possono rimediare a una pagina senza testo.

   Cosa produce: per ogni prodotto e per ogni pagina un file vero
   (/product/7/index.html) che contiene titolo, descrizione, prezzo, materiale,
   misure e JSON-LD già scritti, PIÙ l'avvio normale del sito. Chi arriva con un
   browser vede il sito di sempre — l'HTML statico viene sostituito appena
   l'applicazione parte. Chi arriva senza JavaScript legge comunque tutto.

   Perché l'indirizzo è cambiato in /product/7/ invece di /product?id=7:
   una query string non può essere un file su disco. Su un hosting statico è
   l'unico modo di avere davvero una pagina per prodotto.

   Funzioni pure: nessun DOM, nessun filesystem. Testabili da riga di comando. */
import { daPartner, testoPartner } from './vendita-diretta.js';
import { urlProdotto, percorsoProdotto } from './indirizzo-prodotto.js';
import { PAGINE_STATICHE } from './rotte.js';

import { soloTesto } from './seo-engine.js';
import * as VAR from './varianti.js';
import { descHtml } from './testo-ricco.js';
import { testoProva } from './pagine-seo.js';
import { accorcia } from './meta-seo.js';

const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* stessa regola di seo-engine: un tag vale uno spazio, non il nulla */
const testo = soloTesto;
export { soloTesto };

/* prezzo in formato italiano, senza dipendere da Intl (che in Node e nel
   browser può avere dati locali diversi) */
export function prezzo(n){
  const v = Number(n || 0);
  return '€' + v.toFixed(2).replace('.', ',');
}

/* Indirizzo canonico di una pagina o di un prodotto. */
export function indirizzo(pagina, opt = {}){
  const { base = '', id = null, prodotto = null } = opt;
  if(pagina === 'home') return base + '/';
  if(pagina === 'product' && (prodotto || id != null)) return urlProdotto(prodotto || id, base);
  return base + '/' + pagina;
}

/* Il corpo leggibile di una scheda prodotto.
   Deve contenere i FATTI che un motore AI cita: cosa è, di che materiale,
   quanto costa, quanto ci vuole, che misure ha. */
export function corpoProdotto(p = {}, opt = {}){
  /* `prezzo`: come scrivere il prezzo. Con i prezzi spenti dall'Admin diventa
     «Prezzo su richiesta», come nel sito: testo e dati per Google concordano */
  const { L = 'it', categoria = '', materiale = '', azienda = 'INGLY DESIGN', prezzo: scriviPrezzo = prezzo, base = '' } = opt;
  const nome = (p.n && p.n[L]) || '';
  const desc = testo((p.desc && p.desc[L]) || '');
  const righe = [];
  righe.push('<h1>' + esc(nome) + '</h1>');
  /* stessi titoli ed elenchi della scheda dinamica (testo-ricco.js, sicuro) */
  if(desc) righe.push(descHtml((p.desc && p.desc[L]) || ''));

  const fatti = [];
  if(materiale) fatti.push(['Materiale', materiale]);
  if(categoria) fatti.push(['Categoria', categoria]);
  if(p.price != null) fatti.push(['Prezzo', scriviPrezzo(p.price)]);
  if(p.prod && !daPartner(p)) fatti.push(['Tempo di produzione', p.prod + (p.prod === 1 ? ' giorno lavorativo' : ' giorni lavorativi')]);
  if(daPartner(p)) fatti.push(['Vendita e spedizione', testoPartner(p, L)]);
  if(p.sku) fatti.push(['Codice', p.sku]);
  if(fatti.length){
    righe.push('<dl>' + fatti.map(([k, v]) =>
      '<dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>');
  }
  /* le varianti sono contenuto vero (misure, colori, formati con il loro
     prezzo): vanno anche nella pagina statica che legge Google */
  const vv = VAR.varianti(p);
  if(vv.length > 1){
    righe.push('<h2>' + esc(VAR.etichetta(p, L)) + '</h2><ul>' + vv.map(v =>
      '<li>' + esc(VAR.nome(v, L)) + ' — ' + esc(scriviPrezzo(VAR.prezzoDi(p, vv.indexOf(v), 0))) + '</li>').join('') + '</ul>');
  }
  const s2 = VAR.secondo(p);
  if(s2){
    righe.push('<h2>' + esc(VAR.etichetta2(p, L)) + '</h2><ul>' + s2.valori.map(v =>
      '<li>' + esc(VAR.nome(v, L)) + (v.extra > 0 ? ' (+ ' + esc(scriviPrezzo(v.extra)) + ')' : '') + '</li>').join('') + '</ul>');
  }
  if(Array.isArray(p.misure) && p.misure.length){
    righe.push('<h2>Misure e dettagli</h2><table><tbody>' +
      p.misure.filter(r => r && r[0]).map(r =>
        '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1] || '') + '</td></tr>').join('') +
      '</tbody></table>');
  }
  /* strumento «guarda prima come viene» collegato dal pannello */
  const prova = testoProva(p, L);
  if(prova) righe.push('<p><a href="' + esc(base) + '/' + esc(p.prova) + '">' + esc(prova) + '</a></p>');
  righe.push('<p>Realizzato da ' + esc(azienda) + '.</p>');
  return righe.join('\n');
}

/* Il corpo di una pagina del sito: elenco leggibile di ciò che contiene. */
export function corpoPagina(pagina, opt = {}){
  const { L = 'it', titolo = '', descrizione = '', prodotti = [], categorie = [], base = '', prezzo: scriviPrezzo = prezzo } = opt;
  const righe = ['<h1>' + esc(titolo || pagina) + '</h1>'];
  if(descrizione) righe.push('<p>' + esc(testo(descrizione)) + '</p>');

  if(pagina === 'shop' && prodotti.length){
    righe.push('<h2>Catalogo</h2><ul>' + prodotti.map(p =>
      '<li><a href="' + esc(indirizzo('product', { base, prodotto: p })) + '">' +
      esc((p.n && p.n[L]) || '') + '</a> — ' + esc(scriviPrezzo(p.price)) + '</li>').join('') + '</ul>');
  }
  if(pagina === 'shop' && categorie.length){
    righe.push('<h2>Categorie</h2><ul>' + categorie.map(c =>
      '<li>' + esc((c.n && c.n[L]) || c.id) + '</li>').join('') + '</ul>');
  }
  return righe.join('\n');
}

/* Nelle sezioni «.page» che non sono quella attiva, le <img> senza
   `loading` diventano «lazy»: dentro una sezione nascosta il browser non le
   scarica finché la sezione non si apre. Restano come sono le foto con
   fetchpriority="high" (contenuto principale) e quelle già decise. */
export function lazyFuoriPagina(html){
  const s = String(html || '');
  const re = /<section class="page[^"]*" id="page-[^"]+"/g;
  const inizi = [...s.matchAll(re)].map(m => m.index);
  if(!inizi.length) return s;
  const fineMain = s.indexOf('</main>', inizi[inizi.length - 1]);
  let out = s.slice(0, inizi[0]);
  inizi.forEach((ini, k) => {
    const fine = k + 1 < inizi.length ? inizi[k + 1] : (fineMain > ini ? fineMain : s.length);
    const pezzo = s.slice(ini, fine);
    const attiva = /^<section class="page active"/.test(pezzo);
    out += attiva ? pezzo : pezzo.replace(/<img(?![^>]*\sloading=)(?![^>]*fetchpriority="high")\s/g, '<img loading="lazy" ');
  });
  const ultima = inizi[inizi.length - 1];
  const fineUltima = fineMain > ultima ? fineMain : s.length;
  return out + s.slice(fineUltima);
}

/* Inserisce contenuto e metadati nel guscio di index.html.
   NON riscrive la pagina: sostituisce solo i punti necessari, così ogni
   modifica futura a index.html (script, stili, struttura) resta valida senza
   dover aggiornare anche questo generatore. */
export function componi(guscio, opt = {}){
  const { titolo = '', canonico = '', contenuto = '', jsonld = null, base = '/', pagina = '' } = opt;
  /* mai oltre ~158 caratteri: Google taglierebbe a metà frase (meta-seo.js) */
  const descrizione = accorcia(opt.descrizione || '');
  let out = String(guscio || '');

  /* La sezione giusta deve partire già attiva. Prima ogni pagina statica
     (/shop/, /product/7/…) nasceva con la Home attiva: su un telefono lento
     si vedeva l'hero della Home per un paio di secondi, poi la pagina
     saltava alla sezione vera (spostamento misurato: 0,8 su 1). */
  if(pagina && pagina !== 'home' && out.includes('class="page" id="page-' + pagina + '"')){
    out = out.replace('class="page active" id="page-home"', 'class="page" id="page-home"')
             .replace('class="page" id="page-' + pagina + '"', 'class="page active" id="page-' + pagina + '"');
  }

  /* La foto della targa nell'apertura della Home è il contenuto principale
     solo sulla Home: lì si chiede subito (fetchpriority high); nelle altre
     pagine, dove è nascosta, torna «lazy» e non si scarica (2026-11-30). */
  if(pagina && pagina !== 'home'){
    out = out.replace('class="rs3d-stage__foto" ', 'class="rs3d-stage__foto" loading="lazy" ')
             .replace(/(<img class="rs3d-stage__foto" loading="lazy" [^>]*?) loading="eager" fetchpriority="high"/, '$1');
  }
  /* Foto delle sezioni nascoste (2026-11-30 la Home, 2026-12-01 tutte): senza
     «lazy» il browser le scaricava anche quando la sezione non si vede —
     su /shop/ la copertina degli accessori (86 KB) e le altre della pagina
     Personalizza/Business, prima delle foto dello Shop. */
  out = lazyFuoriPagina(out);

  /* Una pagina in /product/7/ è due livelli sotto la radice: senza correzione
     tutti i percorsi relativi puntano nel posto sbagliato.
     Si risolve con un solo tag <base>, non riscrivendo gli attributi uno per
     uno: <base> vale anche per le richieste fatte da JavaScript — ed è lì il
     punto critico, perché data-loader.js scarica data/*.json con un percorso
     relativo che nessuna riscrittura dell'HTML potrebbe correggere.
     È relativo (../../) e non assoluto (/), così regge anche quando il sito
     è pubblicato in una sottocartella, come nelle anteprime su GitHub Pages.
     Deve stare per primo nel <head>: vale solo per ciò che viene dopo. */
  const prof = canonico.replace(/^https?:\/\/[^/]+/, '').replace(/^\/+|\/+$/g, '');
  const risali = prof ? '../'.repeat(prof.split('/').length) : './';
  out = out.replace(/<head(\s[^>]*)?>/i, m => m + '\n<base href="' + risali + '">');

  out = out.replace(/<title>[\s\S]*?<\/title>/i, '<title>' + esc(titolo) + '</title>');
  out = out.replace(/<meta name="description" content="[^"]*">/i,
    '<meta name="description" content="' + esc(descrizione) + '">');
  out = out.replace(/<link rel="canonical" href="[^"]*">/i,
    '<link rel="canonical" href="' + esc(canonico) + '">');
  /* Le alternative di lingua devono puntare a QUESTA pagina.
     Il guscio le porta con l'indirizzo della home, e nessuno le riscriveva:
     tutte le 108 pagine statiche dichiaravano la home come proprio
     equivalente italiano — compresa la scheda del plexiglass. A Google si
     dichiarava che ogni pagina del sito è la stessa pagina. */
  if(canonico){
    out = out.replace(/<link rel="alternate" hreflang="it" href="[^"]*">/i,
      '<link rel="alternate" hreflang="it" href="' + esc(canonico) + '">');
    out = out.replace(/<link rel="alternate" hreflang="en" href="[^"]*">/i,
      '<link rel="alternate" hreflang="en" href="' + esc(canonico + (canonico.includes('?') ? '&' : '?') + 'lang=en') + '">');
    out = out.replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/i,
      '<link rel="alternate" hreflang="x-default" href="' + esc(canonico) + '">');
  }

  out = out.replace(/<meta property="og:url" content="[^"]*">/i,
    '<meta property="og:url" content="' + esc(canonico) + '">');
  out = out.replace(/<meta property="og:title" content="[^"]*">/i,
    '<meta property="og:title" content="' + esc(titolo) + '">');
  out = out.replace(/<meta property="og:description" content="[^"]*">/i,
    '<meta property="og:description" content="' + esc(descrizione) + '">');

  if(jsonld){
    /* Il guscio porta già un blocco LocalBusiness di base. Il grafo che
       costruiamo qui lo contiene e lo arricchisce: va SOSTITUITO, non
       aggiunto, altrimenti la pagina statica dichiara due volte la stessa
       azienda e Google si trova entità in conflitto. */
    out = out.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
    out = out.replace(/<\/head>/i,
      '<script type="application/ld+json" id="ld-prerender">' + JSON.stringify(jsonld) + '</script>\n</head>');
  }

  /* Il contenuto statico vive in un contenitore che l'applicazione rimuove
     appena parte: nessuna duplicazione visibile per chi usa un browser. */
  const blocco = '<div id="prerender" data-prerender="1">' + contenuto + '</div>';
  out = out.replace(/<main>/i, '<main>\n' + blocco);
  return out;
}

/* Elenco completo delle pagine da generare, con il percorso del file. */
export function elenco(dati = {}, opt = {}){
  /* L'elenco arriva dalla mappa delle rotte: era scritto a mano qui, e si
     era fermato indietro di sei rotte. Una rotta che il prerender non
     conosce non ha pagina statica, quindi per un crawler senza JavaScript
     non esiste. */
  const { prodotti = [], verticali = [], pagine = PAGINE_STATICHE } = dati;
  const out = [{ file: 'index.html', pagina: 'home', id: null }];
  for(const pg of pagine) out.push({ file: pg + '/index.html', pagina: pg, id: null });
  /* Le pagine di settore stanno SOTTO business (/business/ristoranti): sono un
     approfondimento di quella sezione, non un ramo parallelo, e l'autorità
     della sezione resta una sola. */
  for(const v of verticali){
    if(!v || v.attivo === false || !/^[a-z0-9-]+$/.test(String(v.id || ''))) continue;
    out.push({ file: 'business/' + v.id + '/index.html', pagina: 'verticale', id: v.id });
  }
  for(const p of prodotti.filter(x => !x.hidden)){
    out.push({ file: percorsoProdotto(p), pagina: 'product', id: p.id });
  }
  return out;
}
