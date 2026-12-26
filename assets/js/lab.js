/* ============ LAB — MATERIALI, TECNOLOGIE, MACCHINE ============

   Il grafo che tiene insieme il sito:

       MATERIALE → TECNOLOGIA → LAVORAZIONE → PRODOTTI
                 ↘ MACCHINA ↗

   Perché un motore e non tre pagine scritte a mano: le relazioni esistono
   già nei dati — `materiali.json` dichiara `tech` e `macchine`,
   `tecnologie.json` dichiara `materiali` e `macchine`, i prodotti dichiarano
   `mat`. Scriverle di nuovo nell'HTML significherebbe tenerle allineate a
   mano per sempre, e il primo materiale aggiunto romperebbe il patto.

   Qui le relazioni si attraversano, non si ripetono. Aggiungere un materiale
   è aggiungere una voce a un JSON: la sua pagina, i suoi collegamenti e i
   suoi prodotti compaiono da soli.

   Funzioni pure: nessun DOM, nessun filesystem, nessuna variabile globale.
   Verificate in tests/test-lab.mjs. */
import { testoProva } from './pagine-seo.js';
import { urlProdotto, segmentoMacchina } from './indirizzo-prodotto.js';

/* ---------- lingua ---------- */

/** Un valore può essere stringa o {it,en}: torna SEMPRE una stringa. */
export function lingua(v, L = 'it') {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(x => lingua(x, L)).join(', ');
  return String(v[L] || v.it || v.en || '');
}

/** Una lista localizzata: {it:[…],en:[…]} oppure già un array. */
export function listaLingua(v, L = 'it') {
  if (!v) return [];
  if (Array.isArray(v)) return v.map(x => lingua(x, L)).filter(Boolean);
  const l = v[L] || v.it || v.en || [];
  return Array.isArray(l) ? l.map(x => lingua(x, L)).filter(Boolean) : [];
}

/* ---------- accesso alle entità ---------- */

const idValido = x => x && /^[a-z0-9-]+$/.test(String(x.id || ''));

export const materiali = (D = {}) => ((D.MATERIALI && D.MATERIALI.materiali) || []).filter(m => idValido(m) && m.stato !== 'archiviato' && m.stato !== 'bozza' && m.stato !== 'archiviato');
export const tecnologie = (D = {}) => ((D.TECNOLOGIE && D.TECNOLOGIE.tecnologie) || []).filter(idValido);
export const macchine = (D = {}) => ((D.MACCHINE && D.MACCHINE.macchine) || []).filter(m => idValido(m) && m.stato !== 'archiviato');

export const materiale = (D, id) => materiali(D).find(m => m.id === id) || null;
export const tecnologia = (D, id) => tecnologie(D).find(t => t.id === id) || null;
export const macchina = (D, id) => macchine(D).find(m => m.id === id) || null;

/* ---------- il grafo ---------- */

/** Le tecnologie che lavorano un materiale, nell'ordine dichiarato. */
export function tecnologieDi(D, mat) {
  if (!mat) return [];
  return (mat.tech || []).map(id => tecnologia(D, id)).filter(Boolean);
}

/** Le macchine che lo lavorano davvero (dichiarate dal materiale). */
export function macchineDi(D, mat) {
  if (!mat) return [];
  return (mat.macchine || []).map(id => macchina(D, id)).filter(Boolean);
}

/**
 * I materiali che una tecnologia lavora.
 * Si legge in due direzioni e si tiene l'unione: `tecnologie.json` dichiara
 * i suoi materiali, ma un materiale aggiunto dopo dichiara la tecnologia e
 * non viceversa. Fidarsi di un solo verso significherebbe perdere metà delle
 * relazioni ogni volta che qualcuno ne aggiorna solo uno dei due file.
 */
export function materialiDi(D, tec) {
  if (!tec) return [];
  const visti = new Set();
  const out = [];
  for (const id of (tec.materiali || [])) {
    const m = materiale(D, id);
    if (m && !visti.has(m.id)) { visti.add(m.id); out.push(m); }
  }
  for (const m of materiali(D)) {
    if (!visti.has(m.id) && (m.tech || []).includes(tec.id)) { visti.add(m.id); out.push(m); }
  }
  return out;
}

/** Le creazioni di un materiale: il legame è `materiale.cat` ↔ `prodotto.mat`. */
export function prodottiDi(D, mat, opt = {}) {
  const max = opt.max != null ? opt.max : 8;
  if (!mat || !mat.cat) return [];
  const out = (D.PRODUCTS || D.P || [])
    .filter(p => p && !p.hidden && p.mat === mat.cat);
  return max > 0 ? out.slice(0, max) : out;
}

/** Le creazioni di una tecnologia: l'unione di quelle dei suoi materiali. */
export function prodottiDiTecnologia(D, tec, opt = {}) {
  const max = opt.max != null ? opt.max : 8;
  const visti = new Set();
  const out = [];
  for (const m of materialiDi(D, tec)) {
    for (const p of prodottiDi(D, m, { max: 0 })) {
      if (visti.has(p.id)) continue;
      visti.add(p.id);
      out.push(p);
    }
  }
  return max > 0 ? out.slice(0, max) : out;
}

/** Quante creazioni esistono davvero per ogni materiale. */
export function conteggi(D) {
  const out = {};
  for (const m of materiali(D)) out[m.id] = prodottiDi(D, m, { max: 0 }).length;
  return out;
}

/* ---------- percorsi ---------- */

export const viaMateriali = (base = '') => String(base || '').replace(/\/+$/, '') + '/materiali';
export const viaMateriale = (m, base = '') => viaMateriali(base) + '/' + (m && m.id ? m.id : '');
export const viaTecnologie = (base = '') => String(base || '').replace(/\/+$/, '') + '/tecnologie';
/* Guida gratuita collegata a una macchina o a una tecnologia (2026-12-25, guida
   xTool O1 Omni): { href: 'xtool-o1-omni/', titolo: {it,en}, testo: {it,en} }.
   Solo pagine interne del sito: un indirizzo diverso non viene mostrato. */
export function guidaDi(x) {
  const g = x && x.guida;
  return g && /^[a-z0-9-]+\/$/.test(String(g.href || '')) && lingua(g.titolo, 'it') ? g : null;
}
export function htmlGuida(x, L = 'it', href = '') {
  const g = guidaDi(x); if (!g) return '';
  const txt = lingua(g.testo, L);
  return '<aside class="lab-guida"><span class="lab-guida__occhiello">' + esc(L === 'it' ? 'Guida gratuita · da sfogliare + file di prova' : 'Free guide · read online + test files') + '</span>' +
    '<b>' + esc(lingua(g.titolo, L)) + '</b>' + (txt ? '<p>' + esc(txt) + '</p>' : '') +
    '<a href="' + esc(href || g.href) + '">' + esc(L === 'it' ? 'Leggi la guida e scarica i file' : 'Read the guide and download the files') + ' →</a></aside>';
}
export const viaTecnologia = (t, base = '') => viaTecnologie(base) + '/' + (t && t.id ? t.id : '');
export const viaMacchine = (base = '') => String(base || '').replace(/\/+$/, '') + '/macchine';

/* ---------- la catena completa ----------

   È la risposta a «cosa posso farci»: dal materiale alla creazione,
   passando per la tecnologia e la lavorazione. Una riga per ogni
   combinazione che esiste davvero nei dati — mai una inventata. */

export function catena(D, mat, L = 'it') {
  if (!mat) return [];
  return tecnologieDi(D, mat).map(t => ({
    materiale: lingua(mat.n, L),
    materialeId: mat.id,
    tecnologia: lingua(t.n, L),
    tecnologiaId: t.id,
    lavorazioni: listaLingua(mat.lavorazioni, L),
    applicazioni: listaLingua(t.applicazioni, L),
    prodotti: prodottiDi(D, mat, { max: 4 })
  }));
}

/* ---------- ricerca guidata (§21) ----------

   «Cosa vuoi creare, su cosa, con che effetto»: invece di far scegliere
   all'utente una tecnologia di cui non conosce il nome, si parte da quello
   che sa — il materiale e l'effetto — e si arriva alla tecnologia.

   Il punteggio è volutamente semplice e leggibile: nessun modello, nessuna
   libreria. Un criterio che non si capisce non si può correggere. */

const EFFETTI = {
  incisione: { tech: ['co2', 'fiber'], parole: ['incisione', 'incidere', 'inciso', 'engrav'] },
  taglio: { tech: ['co2'], parole: ['taglio', 'tagliare', 'sagoma', 'cut'] },
  colore: { tech: ['uv', 'dtf', 'mopa'], parole: ['colore', 'colori', 'stampa', 'logo', 'full color', 'colour'] },
  permanente: { tech: ['fiber', 'mopa'], parole: ['permanente', 'indelebile', 'serie', 'tecnic'] },
  volume: { tech: ['stampa3d'], parole: ['3d', 'volume', 'pezzo', 'ricambio', 'prototipo'] }
};

export const effetti = () => Object.keys(EFFETTI);

/**
 * Suggerisce le tecnologie, dal materiale e/o dall'effetto desiderato.
 * @returns {{tecnologia:object, punti:number, perche:string[]}[]} ordinate
 */
export function suggerisci(D, { materiale: matId = '', effetto = '', testo = '' } = {}, L = 'it') {
  const mat = matId ? materiale(D, matId) : null;
  const q = String(testo || '').toLowerCase();
  const out = [];

  for (const t of tecnologie(D)) {
    let punti = 0;
    const perche = [];

    if (mat) {
      /* Una tecnologia che non lavora il materiale scelto non è una
         raccomandazione debole: è sbagliata. Esce dalla lista. */
      if (!(mat.tech || []).includes(t.id)) continue;
      punti += 3;
      perche.push(`lavora ${lingua(mat.n, L)}`);
    }

    const e = EFFETTI[effetto];
    if (e) {
      if (!e.tech.includes(t.id)) continue;
      punti += 2;
      perche.push(effetto);
    }

    if (q) {
      const fieno = [lingua(t.n, L), lingua(t.sommario, L), listaLingua(t.applicazioni, L).join(' '),
        (t.lavorazioni || []).join(' ')].join(' ').toLowerCase();
      const parole = q.split(/\s+/).filter(w => w.length > 2);
      const presi = parole.filter(w => fieno.includes(w)).length;
      if (presi) { punti += presi; perche.push('parole: ' + presi); }
      for (const [nome, cfg] of Object.entries(EFFETTI)) {
        if (!cfg.tech.includes(t.id)) continue;
        if (cfg.parole.some(w => q.includes(w))) { punti += 2; perche.push(nome); }
      }
    }

    if (punti > 0) out.push({ tecnologia: t, punti, perche });
  }

  return out.sort((a, b) => b.punti - a.punti || a.tecnologia.id.localeCompare(b.tecnologia.id));
}

/* ---------- integrità ----------

   Serve ai test e alla validazione in CI: un riferimento rotto qui produce
   una pagina che promette una tecnologia inesistente. */

export function problemi(D) {
  const out = [];
  const tIds = new Set(tecnologie(D).map(t => t.id));
  const mcIds = new Set(macchine(D).map(m => m.id));
  const mats = new Set((D.PRODUCTS || D.P || []).map(p => p && p.mat).filter(Boolean));

  for (const m of materiali(D)) {
    if (!(m.tech || []).length) out.push(`materiale ${m.id}: nessuna tecnologia dichiarata`);
    for (const id of (m.tech || [])) if (!tIds.has(id)) out.push(`materiale ${m.id}: tecnologia inesistente "${id}"`);
    for (const id of (m.macchine || [])) if (!mcIds.has(id)) out.push(`materiale ${m.id}: macchina inesistente "${id}"`);
    if (!m.cat) out.push(`materiale ${m.id}: manca "cat", non si collega a nessuna creazione`);
  }
  for (const t of tecnologie(D)) {
    for (const id of (t.macchine || [])) if (!mcIds.has(id)) out.push(`tecnologia ${t.id}: macchina inesistente "${id}"`);
    for (const id of (t.materiali || [])) {
      if (!materiale(D, id)) out.push(`tecnologia ${t.id}: materiale inesistente "${id}"`);
    }
  }
  /* Un materiale usato dai prodotti ma assente dal Lab è una pagina che
     manca, non un errore bloccante: si segnala. */
  for (const cat of mats) {
    if (!materiali(D).some(m => m.cat === cat)) out.push(`avviso: i prodotti usano "${cat}", che non ha una scheda materiale`);
  }
  return out;
}

/* ============ PRERENDER E DATI STRUTTURATI ============

   Le stesse informazioni che il browser disegna, scritte dentro al file.
   Serve ai crawler dei motori AI — GPTBot, PerplexityBot, ClaudeBot — che
   non eseguono JavaScript: senza questo troverebbero una pagina vuota, e
   nessun dato strutturato rimedia a una pagina senza testo.

   Una sola fonte, due modi di servirla: lab-ui.js per chi ha un browser,
   queste funzioni per chi non ce l'ha. */

const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const senzaTag = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

export function metaMateriale(m = {}, opt = {}) {
  const { L = 'it', azienda = 'INGLY DESIGN' } = opt;
  const nome = lingua(m.n, L);
  return {
    titolo: L === 'en'
      ? `${nome} — laser cutting, engraving and printing | ${azienda}`
      : `${nome} — taglio, incisione e stampa laser | ${azienda}`,
    descrizione: senzaTag(lingua(m.sommario, L)) || senzaTag(lingua(m.descrizione, L)).slice(0, 155)
  };
}

export function metaTecnologia(t = {}, opt = {}) {
  const { L = 'it', azienda = 'INGLY DESIGN' } = opt;
  const nome = lingua(t.n, L);
  return {
    titolo: L === 'en'
      ? `${nome} — what it does and what it makes | ${azienda}`
      : `${nome} — cosa fa e cosa realizza | ${azienda}`,
    descrizione: senzaTag(lingua(t.sommario, L)) || senzaTag(lingua(t.descrizione, L)).slice(0, 155)
  };
}

function elencoHtml(titolo, voci) {
  if (!voci || !voci.length) return '';
  return '<h2>' + esc(titolo) + '</h2><ul>' + voci.map(v => '<li>' + esc(v) + '</li>').join('') + '</ul>';
}

function faqTesto(faq, L) {
  if (!faq || !faq.length) return '';
  return '<h2>' + esc(L === 'it' ? 'Domande frequenti' : 'FAQ') + '</h2>' +
    faq.map(f => '<h3>' + esc(lingua(f.d, L)) + '</h3><p>' + esc(senzaTag(lingua(f.r, L))) + '</p>').join('');
}

const linkProdotti = (lista, L, base, prezzo) => !lista.length ? '' :
  '<ul>' + lista.map(p => '<li><a href="' + esc(urlProdotto(p, base)) + '">' +
    esc(lingua(p.n, L)) + '</a>' + (prezzo ? ' — ' + esc(prezzo(p.price)) : '') + '</li>').join('') + '</ul>';

export function corpoMateriale(D, m, opt = {}) {
  const { L = 'it', base = '', prezzo = null } = opt;
  if (!m) return '';
  const r = ['<h1>' + esc(lingua(m.n, L)) + '</h1>'];
  const s = senzaTag(lingua(m.sommario, L)); if (s) r.push('<p>' + esc(s) + '</p>');
  const d = senzaTag(lingua(m.descrizione, L)); if (d) r.push('<p>' + esc(d) + '</p>');

  const tecs = tecnologieDi(D, m);
  if (tecs.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Come lo lavoriamo' : 'How we work it') + '</h2><ul>' +
      tecs.map(t => '<li><a href="' + esc(viaTecnologia(t, base)) + '"><b>' + esc(lingua(t.n, L)) + '</b></a> — ' +
        esc(senzaTag(lingua(t.sommario, L))) + '</li>').join('') + '</ul>');
  }
  r.push(elencoHtml(L === 'it' ? 'Lavorazioni possibili' : 'Possible operations', listaLingua(m.lavorazioni, L)));
  r.push(elencoHtml(L === 'it' ? 'Usi tipici' : 'Typical uses', listaLingua(m.usi, L)));
  r.push(elencoHtml(L === 'it' ? 'Spessori' : 'Thicknesses', m.spessori || []));
  r.push(elencoHtml(L === 'it' ? 'Finiture' : 'Finishes', listaLingua(m.finiture, L)));
  r.push(elencoHtml(L === 'it' ? 'Da sapere prima' : 'Know before you start', listaLingua(m.limiti, L)));

  const prods = prodottiDi(D, m, { max: 12 });
  if (prods.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Creazioni in questo materiale' : 'Creations in this material') + '</h2>' +
      linkProdotti(prods, L, base, prezzo));
  }
  r.push(faqTesto(m.faq, L));
  return r.filter(Boolean).join('\n');
}

export function corpoTecnologia(D, t, opt = {}) {
  const { L = 'it', base = '', prezzo = null } = opt;
  if (!t) return '';
  const r = ['<h1>' + esc(lingua(t.n, L)) + '</h1>'];
  const s = senzaTag(lingua(t.sommario, L)); if (s) r.push('<p>' + esc(s) + '</p>');
  const d = senzaTag(lingua(t.descrizione, L)); if (d) r.push('<p>' + esc(d) + '</p>');

  if ((t.processo || []).length) {
    r.push('<h2>' + esc(L === 'it' ? 'Come si lavora' : 'The process') + '</h2><ol>' +
      t.processo.map(p => '<li><b>' + esc(lingua(p.t, L)) + '</b> — ' + esc(senzaTag(lingua(p.d, L))) + '</li>').join('') + '</ol>');
  }
  const mats = materialiDi(D, t);
  if (mats.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Materiali che lavora' : 'Materials it works') + '</h2><ul>' +
      mats.map(m => '<li><a href="' + esc(viaMateriale(m, base)) + '">' + esc(lingua(m.n, L)) + '</a></li>').join('') + '</ul>');
  }
  r.push(elencoHtml(L === 'it' ? 'Cosa possiamo creare' : 'What we can make', listaLingua(t.applicazioni, L)));
  /* strumento «guarda prima come viene» collegato alla tecnologia */
  if (testoProva(t, L)) r.push('<p><a href="' + esc(base + '/' + t.prova) + '">' + esc(testoProva(t, L)) + '</a></p>');
  if (guidaDi(t)) r.push(htmlGuida(t, L, base + '/' + t.guida.href));

  const prods = prodottiDiTecnologia(D, t, { max: 12 });
  if (prods.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Creazioni realizzate così' : 'Creations made this way') + '</h2>' +
      linkProdotti(prods, L, base, prezzo));
  }
  r.push(faqTesto(t.faq, L));
  return r.filter(Boolean).join('\n');
}

/** L'indice di una sezione: elenco completo, così la pagina non è un guscio. */
export function corpoSezione(D, sezione, opt = {}) {
  const { L = 'it', base = '', titolo = '', descrizione = '' } = opt;
  const r = ['<h1>' + esc(titolo || sezione) + '</h1>'];
  if (descrizione) r.push('<p>' + esc(senzaTag(descrizione)) + '</p>');
  if (sezione === 'macchine') r.push('<p><a href="' + esc(String(base || '').replace(/\/+$/, '') + '/quale-xtool-scegliere/') + '">Quale xTool scegliere: guida e confronto di tutte le macchine</a></p>');

  if (sezione === 'materiali') {
    r.push('<ul>' + materiali(D).map(m =>
      '<li><a href="' + esc(viaMateriale(m, base)) + '">' + esc(lingua(m.n, L)) + '</a> — ' +
      esc(senzaTag(lingua(m.sommario, L))) + '</li>').join('') + '</ul>');
  } else if (sezione === 'tecnologie') {
    r.push('<ul>' + tecnologie(D).map(t =>
      '<li><a href="' + esc(viaTecnologia(t, base)) + '">' + esc(lingua(t.n, L)) + '</a> — ' +
      esc(senzaTag(lingua(t.sommario, L))) + '</li>').join('') + '</ul>');
  } else if (sezione === 'macchine') {
    r.push('<ul>' + macchine(D).map(m =>
      '<li><b>' + esc(lingua(m.n, L)) + '</b> — ' + esc(m.sorgente || '') +
      (lingua(m.ruolo, L) ? ' · ' + esc(senzaTag(lingua(m.ruolo, L))) : '') + '</li>').join('') + '</ul>');
    const vietati = (D.MACCHINE && D.MACCHINE.maiLavorare && D.MACCHINE.maiLavorare.materiali) || [];
    if (vietati.length) {
      /* Chi cerca «si può incidere il PVC» merita una risposta, e questa
         pagina è l'unico posto del sito dove esiste. */
      r.push('<h2>' + esc(L === 'it' ? 'Quello che non lavoriamo, e perché' : 'What we do not work, and why') +
        '</h2><ul>' + vietati.map(v => '<li><b>' + esc(v.m) + '</b> — ' + esc(v.perche) + '</li>').join('') + '</ul>');
    }
  }
  return r.join('\n');
}

/* ---------- JSON-LD ----------
   Niente schema falso: un materiale non è un Product, e dichiararlo tale
   per guadagnare un rich result è il modo più veloce di perdere fiducia.
   Qui si usano i tipi che descrivono quello che la pagina è davvero. */

export function schemaMateriale(D, m, opt = {}) {
  const { L = 'it', base = '', azienda = 'INGLY DESIGN', idAzienda = '#org' } = opt;
  if (!m) return [];
  const url = viaMateriale(m, base);
  const out = [{
    '@type': 'Article',
    '@id': url + '#article',
    headline: lingua(m.n, L),
    description: senzaTag(lingua(m.sommario, L)),
    articleSection: L === 'it' ? 'Materiali' : 'Materials',
    url,
    isPartOf: { '@type': 'WebSite', '@id': base + '/#website' },
    publisher: { '@id': base + idAzienda },
    about: { '@type': 'Thing', name: lingua(m.n, L) },
    mentions: tecnologieDi(D, m).map(t => ({ '@type': 'Thing', name: lingua(t.n, L), url: viaTecnologia(t, base) }))
  }];

  const prods = prodottiDi(D, m, { max: 12 });
  if (prods.length) {
    out.push({
      '@type': 'ItemList',
      '@id': url + '#lista',
      name: (L === 'it' ? 'Creazioni in ' : 'Creations in ') + lingua(m.n, L),
      numberOfItems: prods.length,
      itemListElement: prods.map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        name: lingua(p.n, L),
        url: urlProdotto(p, base)
      }))
    });
  }
  if ((m.faq || []).length) out.push(schemaFaq(m.faq, url, L));
  return out;
}

export function schemaTecnologia(D, t, opt = {}) {
  const { L = 'it', base = '', idAzienda = '#org' } = opt;
  if (!t) return [];
  const url = viaTecnologia(t, base);
  const out = [{
    '@type': 'Service',
    '@id': url + '#service',
    name: lingua(t.n, L),
    description: senzaTag(lingua(t.sommario, L)),
    serviceType: lingua(t.n, L),
    url,
    provider: { '@id': base + idAzienda },
    areaServed: { '@type': 'Country', name: 'Italia' }
  }];
  /* HowTo solo se il processo esiste davvero: uno schema con un passo solo
     è rumore, non struttura. */
  if ((t.processo || []).length >= 2) {
    out.push({
      '@type': 'HowTo',
      '@id': url + '#howto',
      name: (L === 'it' ? 'Come si lavora con ' : 'How we work with ') + lingua(t.n, L),
      step: t.processo.map((p, i) => ({
        '@type': 'HowToStep', position: i + 1,
        name: lingua(p.t, L), text: senzaTag(lingua(p.d, L))
      }))
    });
  }
  if ((t.faq || []).length) out.push(schemaFaq(t.faq, url, L));
  return out;
}

function schemaFaq(faq, url, L) {
  return {
    '@type': 'FAQPage',
    '@id': url + '#faq',
    mainEntity: faq.map(f => ({
      '@type': 'Question',
      name: lingua(f.d, L),
      acceptedAnswer: { '@type': 'Answer', text: senzaTag(lingua(f.r, L)) }
    }))
  };
}

export function briciole(sezione, entita, opt = {}) {
  const { L = 'it', base = '' } = opt;
  const home = String(base).replace(/\/+$/, '') + '/';
  const nomeSez = sezione === 'materiali' ? (L === 'it' ? 'Materiali' : 'Materials')
    : sezione === 'tecnologie' ? (L === 'it' ? 'Tecnologie' : 'Technologies')
      : (L === 'it' ? 'Macchine' : 'Machines');
  const urlSez = String(base).replace(/\/+$/, '') + '/' + sezione;
  const voci = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: home },
    { '@type': 'ListItem', position: 2, name: nomeSez, item: urlSez }
  ];
  if (entita) {
    voci.push({
      '@type': 'ListItem', position: 3, name: lingua(entita.n, L),
      item: urlSez + '/' + (sezione === 'macchine' ? segmentoMacchina(entita) : entita.id)
    });
  }
  return { '@type': 'BreadcrumbList', '@id': (entita ? urlSez + '/' + (sezione === 'macchine' ? segmentoMacchina(entita) : entita.id) : urlSez) + '#crumbs', itemListElement: voci };
}

/** I file da generare per il Lab. */
/* ---------- LE FOTOGRAFIE DELLE MACCHINE ----------

   Le foto dei prodotti xTool sono materiale di xTool. Pubblicarle dal
   nostro sito è ridistribuzione, e si fa con il permesso del produttore —
   non perché il file è raggiungibile. Questa funzione è il punto in cui
   quel permesso diventa una condizione tecnica: senza
   `licenza.stato === 'consentito'` l'immagine non esce, qualunque cosa ci
   sia sul disco.

   Restituisce sempre qualcosa di utile: o la foto, o l'indirizzo della
   pagina ufficiale, che linkare è sempre lecito. */
/* La prima foto della galleria messa dall'Admin (percorso locale o https). */
export function fotoGalleria(x) {
  const g = (x && Array.isArray(x.galleria)) ? x.galleria : [];
  for (const im of g) {
    const src = String((im && im.src) || '').trim();
    if (/^(?:img|assets\/images)\/[\w/.-]+\.(?:webp|jpe?g|png|avif|svg)$/i.test(src) || /^https:\/\/[^\s"'<>()]+$/i.test(src))
      return { src, alt: (im && im.alt && typeof im.alt === 'object') ? im.alt : {} };
  }
  return null;
}

/* Le foto da far scorrere nel riquadro della demo: prima la foto della
   macchina, poi le altre scelte nell'Admin (demo.altreFoto), poi la foto
   ufficiale dal sito xTool se è diversa. Niente doppioni. */
export function fotoDemo(D, m) {
  if (!m) return [];
  const out = [], visti = new Set();
  const metti = (src, alt, copri) => {
    src = String(src || '').trim();
    if (!src || visti.has(src)) return;
    if (!/^(?:img|assets\/(?:images|videos))\/[\w/.-]+\.(?:webp|jpe?g|png|avif)$/i.test(src) && !/^https:\/\/cdn\.shopify\.com\/[^\s"'<>()]+$/i.test(src)) return;
    visti.add(src); out.push({ src, alt: (alt && typeof alt === 'object') ? alt : {}, copri: copri === true });
  };
  const f = fotoMacchina(D, m.id);
  if (f.foto) metti(f.foto, f.alt);
  for (const x of ((m.demo && m.demo.altreFoto) || [])) if (x) metti(x.src, x.alt, x.copri);
  const r = ((((D && D.IMMAGINI_MACCHINE) || {}).macchine) || []).find(x => x && x.id === m.id);
  if (r && (r.licenza || {}).stato === 'consentito' && r.immagineRemotaVerificata === true &&
      /^https:\/\/cdn\.shopify\.com\/s\/files\/1\/0467\/7985\/9095\/files\/[A-Za-z0-9_\-.]+\.webp\?v=\d+$/.test(r.origine || ''))
    metti(r.origine, r.alt, true);
  return out;
}

export function fotoMacchina(D, id) {
  /* Prima la foto caricata dall'Admin sulla scheda della macchina: è il
     titolare a deciderla. Prima veniva ignorata e contava solo il manifest. */
  const scheda = [...((D && D.MACCHINE && D.MACCHINE.catalogo) || []), ...((D && D.MACCHINE && D.MACCHINE.macchine) || [])]
    .find(x => x && x.id === String(id) && fotoGalleria(x));
  if (scheda) {
    const g = fotoGalleria(scheda);
    const rm = (((D && D.IMMAGINI_MACCHINE) || {}).macchine || []).find(x => x && x.id === String(id)) || {};
    return { foto: g.src, alt: g.alt, tipoAsset: 'admin', credito: '', ufficiale: (scheda.fonte && scheda.fonte.url) || rm.paginaUfficiale || '', sostituibile: true, motivo: '' };
  }
  const man = (D && D.IMMAGINI_MACCHINE) || {};
  const r = (man.macchine || []).find(x => x && x.id === String(id));
  if (!r) return { foto: null, ufficiale: '', motivo: 'non-in-manifest' };

  const stato = (r.licenza || {}).stato;
  if (stato !== 'consentito') {
    return { foto: null, ufficiale: r.paginaUfficiale || '', motivo: 'licenza-' + (stato || 'non-dichiarata') };
  }
  /* Foto ufficiale verificata: usa il CDN del produttore quando un file
     locale non è stato ancora caricato. Non scarichiamo e non alteriamo il media. */
  const remote = r.immagineRemotaVerificata === true
    && /^https:\/\/cdn\.shopify\.com\/s\/files\/1\/0467\/7985\/9095\/files\/[A-Za-z0-9_\-.]+\.webp\?v=\d+$/.test(r.origine || '')
    ? r.origine : '';
  const foto = r.file || remote;
  if (!foto) {
    return { foto: null, ufficiale: r.paginaUfficiale || '', motivo: 'non-scaricata' };
  }
  return {
    foto,
    alt: r.alt || {},
    tipoAsset: r.tipoAsset || 'official-machine',
    /* Chi l'ha fatta va detto: è onesto e spesso è una condizione della
       licenza stessa. */
    credito: (r.licenza || {}).titolare || '',
    ufficiale: r.paginaUfficiale || '',
    sostituibile: r.sostituibile !== false,
    motivo: ''
  };
}

/** Quante foto sono davvero pubblicabili: serve all'Admin e ai test. */
export function statoFotoMacchine(D) {
  const righe = ((D && D.IMMAGINI_MACCHINE && D.IMMAGINI_MACCHINE.macchine) || []);
  const conta = s => righe.filter(r => (r.licenza || {}).stato === s).length;
  return {
    totali: righe.length,
    consentite: conta('consentito'),
    daVerificare: conta('da-verificare'),
    negate: conta('negato'),
    scaricate: righe.filter(r => r.file).length,
    pubblicabili: righe.filter(r => (r.licenza || {}).stato === 'consentito' && r.file).length
  };
}

export function elencoPagine(D) {
  const out = [
    { file: 'materiali/index.html', sezione: 'materiali', id: null },
    { file: 'tecnologie/index.html', sezione: 'tecnologie', id: null },
    { file: 'macchine/index.html', sezione: 'macchine', id: null },
    { file: 'demo/index.html', sezione: 'demo', id: null }
  ];
  for (const m of materiali(D)) out.push({ file: 'materiali/' + m.id + '/index.html', sezione: 'materiali', id: m.id });
  for (const t of tecnologie(D)) out.push({ file: 'tecnologie/' + t.id + '/index.html', sezione: 'tecnologie', id: t.id });
  for (const m of catalogo(D)) out.push({ file: 'macchine/' + segmentoMacchina(m) + '/index.html', sezione: 'macchine', id: m.id });
  /* L'Academy entra solo quando è accesa: una sezione vuota prerenderizzata
     è una pagina in sitemap che non dice niente a nessuno. */
  if (academyAttiva(D)) {
    out.push({ file: 'academy/index.html', sezione: 'academy', id: null });
    for (const c of corsi(D)) out.push({ file: 'academy/' + c.id + '/index.html', sezione: 'academy', id: c.id });
  }
  return out;
}

/* ---------- corpi statici dei verticali nuovi ---------- */

export function corpoMacchina(D, m, opt = {}) {
  const { L = 'it', base = '' } = opt;
  if (!m) return '';
  const r = ['<h1>' + esc(lingua(m.n, L)) + '</h1>'];
  const ruolo = senzaTag(lingua(m.ruolo, L)); if (ruolo) r.push('<p>' + esc(ruolo) + '</p>');
  if (guidaDi(m)) r.push(htmlGuida(m, L, base + '/' + m.guida.href));
  r.push('<p>' + esc(m.inOfficina
    ? (L === 'it' ? 'Questa macchina è in officina da noi e lavora tutti i giorni.' : 'This machine is in our workshop and runs every day.')
    : (L === 'it' ? 'Su questo modello diamo assistenza come host ufficiale xTool Squad: installazione, formazione, manutenzione e riparazione.' : 'We support this model as an official xTool Squad host: commissioning, training, maintenance and repair.')) + '</p>');
  const machinePhoto=fotoMacchina(D,m.id);
  if(machinePhoto.foto && /^https:\/\/cdn\.shopify\.com\//.test(machinePhoto.foto)){
    r.push('<figure class="ingly-machine-official-photo"><img src="'+esc(machinePhoto.foto)+
      '" alt="'+esc(lingua(machinePhoto.alt,L)||lingua(m.n,L))+
      '" width="620" height="350" loading="lazy"><figcaption>'+
      esc(L==='it'?'Immagine del produttore xTool':'Image courtesy of manufacturer xTool')+
      '</figcaption></figure>');
  }
  if (m.specs && m.specs.sorgente) {
    r.push('<h2>' + esc(L === 'it' ? 'Specifiche' : 'Specifications') + '</h2><ul><li>' + esc(m.specs.sorgente) + '</li>' +
      (m.specs.piano ? '<li>' + esc(m.specs.piano.x + ' × ' + m.specs.piano.y + ' ' + (m.specs.piano.unita || 'mm')) + '</li>' : '') + '</ul>');
  }
  if (m.specificheUfficiali) {
    r.push('<h2>'+esc(L==='it'?'Dati ufficiali xTool':'Official xTool specifications')+'</h2><dl>'+
      (m.specificheUfficiali.values||[]).map(v=>'<dt>'+esc(L==='it'?v.it:v.en)+'</dt><dd>'+esc(v.value)+'</dd>').join('')+'</dl>');
    r.push('<p>'+esc(lingua(m.specificheUfficiali.note,L))+'</p>');
    const official=String(m.specificheUfficiali.source||'');
    if(/^https:\/\/support\.xtool\.com\/article\/\d+$/.test(official))
      r.push('<p><a href="'+esc(official)+'">'+esc(L==='it'?'Fonte ufficiale xTool':'Official xTool source')+'</a></p>');
  }
  const tecs = tecnologieDiModello(D, m);
  if (tecs.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Tecnologie' : 'Technologies') + '</h2><ul>' +
      tecs.map(t => '<li><a href="' + esc(viaTecnologia(t, base)) + '">' + esc(lingua(t.n, L)) + '</a></li>').join('') + '</ul>');
  }
  const mats = materialiDiModello(D, m);
  if (mats.length) {
    r.push('<h2>' + esc(L === 'it' ? 'Materiali che lavora' : 'Materials it works') + '</h2><ul>' +
      mats.map(x => '<li><a href="' + esc(viaMateriale(x, base)) + '">' + esc(lingua(x.n, L)) + '</a></li>').join('') + '</ul>');
  }
  return r.join('\n');
}

export function corpoCorso(D, c, opt = {}) {
  const { L = 'it', base = '' } = opt;
  if (!c) return '';
  const r = ['<h1>' + esc(lingua(c.n, L)) + '</h1>'];
  const s = senzaTag(lingua(c.sommario, L)); if (s) r.push('<p>' + esc(s) + '</p>');
  const d = senzaTag(lingua(c.descrizione, L)); if (d) r.push('<p>' + esc(d) + '</p>');
  r.push(elencoHtml(L === 'it' ? 'Cosa saprai fare' : 'What you will learn', listaLingua(c.obiettivi, L)));
  if ((c.programma || []).length) {
    r.push('<h2>' + esc(L === 'it' ? 'Programma' : 'Programme') + '</h2><ol>' +
      c.programma.map(p => '<li><b>' + esc(lingua(p.t, L)) + '</b> — ' + esc(senzaTag(lingua(p.d, L))) + '</li>').join('') + '</ol>');
  }
  r.push(faqTesto(c.faq, L));
  return r.filter(Boolean).join('\n');
}

/* Domande sulla demo: le stesse nella pagina e nei dati per Google, così
   chi cerca «demo xTool Palermo» o «provare xTool M2 40W» trova la risposta. */
export const FAQ_DEMO = [
  { d: { it: 'Dove posso provare una macchina xTool in Sicilia?', en: 'Where can I try an xTool machine in Sicily?' },
    r: { it: 'A Palermo, nel laboratorio INGLY DESIGN, host ufficiale xTool Squad. Prenoti dalla Demo Room di xTool Support oppure ci scrivi su WhatsApp. Se non puoi venire, la demo si fa anche online, da tutta Italia.',
         en: 'In Palermo, at the INGLY DESIGN workshop, an official xTool Squad host. Book through the xTool Support Demo Room or message us on WhatsApp. If you cannot come, the demo can also be done online from anywhere in Italy.' } },
  { d: { it: 'La demo xTool è gratuita?', en: 'Is the xTool demo free?' },
    r: { it: 'Sì. Dura circa un\'ora, su appuntamento, e non devi comprare niente. Se poi decidi di acquistare, l\'acquisto si fa sullo shop ufficiale xTool.',
         en: 'Yes. It takes about an hour, by appointment, and you do not have to buy anything. If you then decide to buy, you buy on the official xTool shop.' } },
  { d: { it: 'Posso provare la xTool M2 10 W, 20 W e 40 W?', en: 'Can I try the xTool M2 10 W, 20 W and 40 W?' },
    r: { it: 'Sì. In laboratorio abbiamo la M2 con tutti e tre i moduli diodo, 10 W, 20 W e 40 W: vedi la differenza sullo stesso materiale prima di scegliere quale prendere.',
         en: 'Yes. In the workshop we have the M2 with both diode modules, 10 W and 20 W: you see the difference on the same material before choosing.' } },
  { d: { it: 'Posso vedere la nuova xTool C1 Color Cutter?', en: 'Can I see the new xTool C1 Color Cutter?' },
    r: { it: 'Sì, la C1 è in laboratorio: ti mostriamo come scansiona, stampa a colori e taglia un adesivo in un solo passaggio.',
         en: 'Yes, the C1 is in the workshop: we show you how it scans, prints in colour and cuts a sticker in one pass.' } },
  { d: { it: 'Posso provare la nuova xTool X1?', en: 'Can I try the new xTool X1?' },
    r: { it: 'Sì, la X1 è in laboratorio: la laser tutto-in-uno di xTool con CO₂ 55 W di serie. Porta un tuo pezzo e la vedi lavorare prima di decidere.',
         en: 'Yes, the X1 is in the workshop: xTool’s all-in-one laser with 55 W CO₂ as standard. Bring a piece of yours and see it work before deciding.' } },
  { d: { it: 'Posso portare un mio disegno o un mio materiale?', en: 'Can I bring my own design or material?' },
    r: { it: 'Sì. Quando si può lavoriamo un tuo pezzo: porta un file, una foto o il materiale e capisci subito se la macchina fa al caso tuo.',
         en: 'Yes. Where possible we work on a piece of yours: bring a file, a photo or the material and you will know straight away whether the machine suits you.' } },
  { d: { it: 'Fate assistenza sulle macchine xTool dopo l\'acquisto?', en: 'Do you support xTool machines after purchase?' },
    r: { it: 'Sì. Come host xTool Squad diamo consigli, formazione, installazione, manutenzione e riparazione a Palermo, in Sicilia e nel Sud Italia.',
         en: 'Yes. As an xTool Squad host we provide advice, training, commissioning, maintenance and repair in Palermo, Sicily and Southern Italy.' } }
];

export function corpoDemo(D, opt = {}) {
  const { L = 'it', base = '' } = opt;
  const dm = demo(D);
  const it = L === 'it';
  const r = ['<h1>' + esc(it ? 'Demo xTool gratuita a Palermo, Sicilia' : 'Free xTool demo in Palermo, Sicily') + '</h1>'];
  r.push('<p>' + esc(it
    ? "Prova le macchine xTool prima di sceglierle: un'ora nel laboratorio INGLY DESIGN di Palermo, host ufficiale xTool Squad, con la macchina accesa. Porti un'idea o un pezzo, si prova davvero, e alla fine sai se fa al caso tuo. Demo anche online da tutta Italia."
    : 'Try xTool machines before choosing: an hour at the INGLY DESIGN workshop in Palermo, an official xTool Squad host, with the machine running. Bring an idea or a part, actually try it, and you will know. Online demos across Italy too.') + '</p>');
  if (dm.gratuita) r.push('<p>' + esc(it ? 'La demo è gratuita.' : 'The demo is free.') + '</p>');
  const prova = macchineDaProvare(D);
  if (prova.length) {
    r.push('<h2>' + esc(it ? 'Le macchine che puoi provare' : 'The machines you can try') + '</h2><ul>' +
      prova.map(m => {
        const f = fotoMacchina(D, m.id), nome = lingua(m.n, L);
        const src = f.foto ? (/^https:\/\//.test(f.foto) ? f.foto : String(base).replace(/\/+$/, '') + '/' + f.foto) : '';
        const vers = ((m.demo && m.demo.varianti) || []).map(id => (m.variantiLaser || []).find(v => v && v.id === id)).filter(Boolean);
        return '<li>' + (src ? '<img src="' + esc(src) + '" alt="' + esc(nome + (it ? ': demo gratuita a Palermo' : ': free demo in Palermo')) + '" width="320" height="240" loading="lazy"> ' : '') +
          '<a href="' + esc(viaMacchina(m, base)) + '">' + esc(nome + (vers.length ? ' ' + vers.map(v => v.potenza).join(' / ') : '')) + '</a> — ' +
          esc(senzaTag(lingua(m.demo && m.demo.tag, L) || lingua(m.ruolo, L))) + '</li>';
      }).join('') + '</ul>');
  }
  r.push('<h2>' + esc(it ? 'Come si prenota' : 'How to book') + '</h2><ol>' + (it
    ? ['Scegli la macchina che vuoi provare.', 'Prenota dalla Demo Room di xTool Support (pagina ufficiale xTool) oppure scrivici su WhatsApp.', 'Confermiamo giorno, ora e modalità: in laboratorio a Palermo oppure online.', 'Vieni con il tuo progetto: la provi, fai domande, decidi con calma.']
    : ['Pick the machine you want to try.', 'Book through the xTool Support Demo Room (official xTool page) or message us on WhatsApp.', 'We confirm day, time and format: at the Palermo workshop or online.', 'Bring your project: try it, ask questions, decide in your own time.']
  ).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>');
  if (dm.url) r.push('<p><a href="' + esc(dm.url) + '" rel="noopener">' + esc(it ? 'Prenota la demo gratuita nella Demo Room xTool' : 'Book the free demo in the xTool Demo Room') + '</a></p>');
  r.push(faqTesto(FAQ_DEMO, L));
  return r.join('\n');
}

/* La demo è un servizio gratuito con un luogo e un'area servita. */
export function schemaDemo(D, opt = {}) {
  const { L = 'it', base = '', idAzienda = '#org' } = opt;
  const url = viaDemo(base);
  const nomi = macchineDaProvare(D).map(m => lingua(m.n, L));
  return [{
    '@type': 'Service',
    '@id': url + '#service',
    name: L === 'it' ? 'Demo gratuita macchine xTool a Palermo' : 'Free xTool machine demo in Palermo',
    serviceType: L === 'it' ? 'Demo prima dell\'acquisto, host xTool Squad' : 'Pre-purchase demo, xTool Squad host',
    description: (L === 'it' ? 'Prova gratuita delle macchine xTool: ' : 'Free trial of xTool machines: ') + nomi.join(', ') + '.',
    url,
    provider: { '@id': base + idAzienda },
    brand: { '@type': 'Brand', name: 'xTool' },
    areaServed: [{ '@type': 'City', name: 'Palermo' }, { '@type': 'AdministrativeArea', name: 'Sicilia' }, { '@type': 'Country', name: 'Italia' }],
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR', url },
    isRelatedTo: macchineDaProvare(D).map(m => ({ '@type': 'Product', name: lingua(m.n, L), brand: { '@type': 'Brand', name: 'xTool' } }))
  }, schemaFaq(FAQ_DEMO, url, L)];
}

/* Un corso è un Course; una macchina è un Product solo se la vendiamo, e
   non la vendiamo: resta una cosa di cui parliamo, cioè un Article. */
export function schemaCorso(D, c, opt = {}) {
  const { L = 'it', base = '', azienda = 'INGLY DESIGN', idAzienda = '#org' } = opt;
  if (!c) return [];
  const url = viaCorso(c, base);
  const out = [{
    '@type': 'Course',
    '@id': url + '#course',
    name: lingua(c.n, L),
    description: senzaTag(lingua(c.sommario, L)),
    url,
    provider: { '@id': base + idAzienda }
  }];
  if (c.prezzo != null) {
    out[0].offers = { '@type': 'Offer', price: c.prezzo, priceCurrency: 'EUR', url };
  }
  if ((c.faq || []).length) out.push(schemaFaq(c.faq, url, L));
  return out;
}

export function schemaMacchina(D, m, opt = {}) {
  const { L = 'it', base = '', idAzienda = '#org' } = opt;
  if (!m) return [];
  const url = viaMacchina(m, base);
  return [{
    '@type': 'Article',
    '@id': url + '#article',
    headline: lingua(m.n, L),
    description: senzaTag(lingua(m.ruolo, L)),
    url,
    publisher: { '@id': base + idAzienda },
    about: { '@type': 'Product', name: lingua(m.n, L), brand: { '@type': 'Brand', name: 'xTool' } }
  }];
}

/* ============ VENDITA, CORSI, MACCHINE, DEMO ============

   Quattro verticali che condividono lo stesso grafo. Niente motori
   paralleli: il carrello, la wishlist e il modo di dichiarare i prezzi
   restano quelli del sito.

   Una regola sopra tutte: QUI NON SI INVENTA NIENTE. Un prezzo assente
   resta assente e la pagina dice «su richiesta»; un corso che nessuno ha
   deciso di erogare non compare; un link di prenotazione vuoto non diventa
   un calendario finto. Una promessa che il sito non può mantenere costa
   più di una funzione in meno. */

/* ---------- materiali in vendita ---------- */

export const varianti = m => ((m && m.vendita && m.vendita.varianti) || []).filter(v => v && v.stato !== 'archiviato');

/** Vendibile davvero: acceso dall'Admin, con almeno una variante prezzata. */
export function inVendita(m) {
  if (!m || !m.vendita || m.vendita.attivo !== true) return false;
  return varianti(m).some(v => v.prezzo != null && Number.isFinite(Number(v.prezzo)) &&
    Number(v.prezzo) >= 0 && Number.isInteger(v.stock) && v.stock > 0 &&
    v.stato !== 'bozza' && v.stato !== 'esaurito');
}

export const variante = (m, id) => varianti(m).find(v => v.id === id) || null;

/** Il prezzo minimo fra le varianti, o null se nessuna ne ha uno. */
export function daPrezzo(m) {
  const p = varianti(m).map(v => v.prezzo).filter(v => v != null);
  return p.length ? Math.min(...p) : null;
}

/** Le opzioni distinte di una variante, per costruire i selettori. */
export function opzioni(m) {
  const out = { formato: [], spessore: [], colore: [] };
  for (const v of varianti(m)) {
    for (const k of Object.keys(out)) {
      const val = v[k];
      if (val && val !== '—' && !out[k].includes(val)) out[k].push(val);
    }
  }
  return out;
}

/* ---------- filtri del negozio materiali (§8) ---------- */

export function filtra(D, f = {}) {
  const q = norm(f.q || '');
  return materiali(D).filter(m => {
    if (f.tecnologia && !(m.tech || []).includes(f.tecnologia)) return false;
    if (f.macchina && !(m.macchine || []).includes(f.macchina)) return false;
    if (f.spessore && !varianti(m).some(v => v.spessore === f.spessore)) return false;
    if (f.formato && !varianti(m).some(v => v.formato === f.formato)) return false;
    if (f.colore && !varianti(m).some(v => v.colore === f.colore)) return false;
    if (f.disponibile === true && !inVendita(m)) return false;
    /* Tutte le parole, non la frase intera: «plexiglass trasparente» deve
       trovare il plexiglass che ha una variante trasparente, anche se quelle
       due parole non compaiono mai una accanto all'altra. */
    if (q && !parole(q).every(w => testo(D, m).includes(w))) return false;
    return true;
  });
}

/* I pedici tipografici diventano cifre: nei testi la tecnologia si scrive
   «CO₂», ma nessuno la cerca così — si digita «co2». Senza questo, la
   ricerca più ovvia del sito non trovava niente. */
const PEDICI = { '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9' };
const norm = s => String(s || '').toLowerCase()
  .replace(/[₀-₉]/g, c => PEDICI[c])
  .normalize('NFD').replace(/[̀-ͯ]/g, '');

/* Le parole della ricerca, non la frase: «legno 3 mm» sono tre criteri.
   Si tolgono le parole che una persona scrive per parlare e non per
   cercare: «materiale per co2» deve valere quanto «co2», altrimenti la
   ricerca punisce chi scrive in italiano invece che per parole chiave. */
const VUOTE = new Set(['per','con','da','di','del','della','il','lo','la','le','un','una','materiale','materiali','and','for','with','the']);
const parole = q => norm(q).split(/\s+/).filter(w => w.length > 1 && !VUOTE.has(w));

/** Tutto il testo cercabile di un materiale, lingue e varianti comprese. */
function testo(D, m) {
  const parti = [m.id, m.cat, lingua(m.n, 'it'), lingua(m.n, 'en'),
    lingua(m.sommario, 'it'), listaLingua(m.usi, 'it').join(' '),
    listaLingua(m.lavorazioni, 'it').join(' '),
    varianti(m).map(v => [v.formato, v.spessore, v.colore].join(' ')).join(' '),
    tecnologieDi(D, m).map(t => lingua(t.n, 'it')).join(' '),
    macchineDi(D, m).map(x => lingua(x.n, 'it')).join(' ')];
  return norm(parti.join(' '));
}

/* ---------- Academy ---------- */

export const corsi = (D = {}) => ((D.CORSI && D.CORSI.corsi) || [])
  .filter(c => c && /^[a-z0-9-]+$/.test(String(c.id || '')) && c.stato !== 'bozza' && c.stato !== 'archiviato');

export const corso = (D, id) => corsi(D).find(c => c.id === id) || null;
export const corsiDiMacchina = (D, id) => corsi(D).filter(c => c.macchina === id);
export const corsiDiTecnologia = (D, id) => corsi(D).filter(c => c.tecnologia === id);
export const academyAttiva = (D = {}) => !!(D.CORSI && D.CORSI.attiva);

/* ---------- catalogo macchine ---------- */

export const catalogo = (D = {}) => ((D.MACCHINE && D.MACCHINE.catalogo) || [])
  /* «archiviato» dall'Admin = tolto dal sito (si ripristina quando vuoi) */
  .filter(m => m && /^[a-z0-9-]+$/.test(String(m.id || '')) && m.stato !== 'bozza' && m.stato !== 'archiviato');

export const modello = (D, id) => catalogo(D).find(m => m.id === id) || catalogo(D).find(m => segmentoMacchina(m) === id) || null;
export const inOfficina = (D) => catalogo(D).filter(m => m.inOfficina);

/** I materiali che una macchina del catalogo lavora, via le sue famiglie. */
const FAMIGLIA_TEC = { co2: 'co2', fibra: 'fiber', mopa: 'mopa', uv: 'uv', ir: 'fiber', diodo: 'co2', pressa: 'dtf' };

export function tecnologieDiModello(D, m) {
  if (!m) return [];
  const ids = [...new Set((m.famiglie || []).map(f => FAMIGLIA_TEC[f]).filter(Boolean))];
  return ids.map(id => tecnologia(D, id)).filter(Boolean);
}

export function materialiDiModello(D, m) {
  const visti = new Set(); const out = [];
  for (const t of tecnologieDiModello(D, m)) {
    for (const mat of materialiDi(D, t)) {
      if (visti.has(mat.id)) continue; visti.add(mat.id); out.push(mat);
    }
  }
  return out;
}

/* ---------- demo ---------- */

/**
 * Lo stato della prenotazione. Tre casi, e la pagina li tratta in modo
 * diverso: un bottone che non porta da nessuna parte è peggio di un bottone
 * che non c'è.
 * @returns {{attiva:boolean, prenotabile:boolean, url:string, motivo:string}}
 */
export function demo(D = {}) {
  const d = (D.CONFIG && D.CONFIG.demo) || {};
  const url = String(d.bookingUrl || '').trim();
  const attiva = d.attiva !== false;
  const valido = /^(https?:\/\/|mailto:|tel:)/i.test(url);
  return {
    attiva,
    gratuita: d.gratuita !== false,
    prenotabile: attiva && valido,
    url: valido ? url : '',
    esterno: d.esterno !== false,
    motivo: !attiva ? 'spenta' : valido ? '' : 'nessun link configurato',
    etichetta: d.etichetta || { it: 'Prenota la demo gratuita', en: 'Book the free demo' },
    luogo: d.luogo || '', durata: d.durata || '', note: d.note || ''
  };
}

/** Le macchine su cui si può davvero prenotare: solo quelle in officina. */
export const macchineDaProvare = (D) => catalogo(D).filter(m => m.inOfficina && m.demoDisponibile)
  .map((m, i) => [m, i]).sort((a, b) => ((a[0].demo && a[0].demo.ordine) || 99) - ((b[0].demo && b[0].demo.ordine) || 99) || a[1] - b[1]).map(x => x[0]);

/* ---------- ricerca trasversale (§32) ---------- */

/**
 * Una query sola che attraversa materiali, tecnologie, macchine e corsi.
 * «p3» deve restituire la macchina, i materiali che lavora e — quando ci
 * saranno — i suoi corsi.
 */
export function cerca(D, q, { max = 12 } = {}) {
  const n = norm(q);
  if (n.length < 2) return [];
  const out = [];
  const punti = (txt, peso) => { const t = norm(txt); return t === n ? peso * 3 : t.includes(n) ? peso : 0; };

  for (const m of materiali(D)) {
    const p = punti(m.id, 5) + punti(lingua(m.n, 'it'), 5) + (testo(D, m).includes(n) ? 1 : 0);
    if (p) out.push({ tipo: 'materiale', id: m.id, nome: lingua(m.n, 'it'), via: viaMateriale(m), punti: p });
  }
  for (const t of tecnologie(D)) {
    const p = punti(t.id, 5) + punti(lingua(t.n, 'it'), 5) + punti(lingua(t.sommario, 'it'), 1);
    if (p) out.push({ tipo: 'tecnologia', id: t.id, nome: lingua(t.n, 'it'), via: viaTecnologia(t), punti: p });
  }
  for (const m of catalogo(D)) {
    const p = punti(m.id, 6) + punti(lingua(m.n, 'it'), 6) + punti(lingua(m.ruolo, 'it'), 1);
    if (p) out.push({ tipo: 'macchina', id: m.id, nome: lingua(m.n, 'it'), via: viaMacchina(m), punti: p });
  }
  for (const c of corsi(D)) {
    const p = punti(c.id, 5) + punti(lingua(c.n, 'it'), 5) + punti(lingua(c.sommario, 'it'), 1);
    if (p) out.push({ tipo: 'corso', id: c.id, nome: lingua(c.n, 'it'), via: viaCorso(c), punti: p });
  }
  return out.sort((a, b) => b.punti - a.punti || a.nome.localeCompare(b.nome)).slice(0, max);
}

/* ---------- percorsi nuovi ---------- */

/* 2026-12-26 — indirizzi con le parole chiave: /macchine/o1-uv → /macchine/xtool-o1-omni.
   Dal nome («xTool F2 Ultra» → xtool-f2-ultra) o dal campo `slug` della macchina;
   «xtool» sempre davanti, perché è la parola che la gente cerca. Il vecchio
   /macchine/<id>/ resta come pagina di rimando (prerender-sito.js). */
export { segmentoMacchina };
export const viaMacchina = (m, base = '') => viaMacchine(base) + '/' + segmentoMacchina(m);
export const viaAcademy = (base = '') => String(base || '').replace(/\/+$/, '') + '/academy';
export const viaCorso = (c, base = '') => viaAcademy(base) + '/' + (c && c.id ? c.id : '');
export const viaDemo = (base = '') => String(base || '').replace(/\/+$/, '') + '/demo';
