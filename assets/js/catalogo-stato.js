/* ============ STATO DEL CATALOGO ============
   Due scelte dal pannello Admin (config.json → catalogo):

   - categorieNascoste: ["id", …] → quelle categorie spariscono dal sito
     (menu, home, shop, ricerca) e i loro prodotti diventano `hidden`.
     Si salva l'elenco delle NASCOSTE, non delle visibili: una categoria
     nuova nasce visibile, nessuno deve ricordarsi di accenderla.
   - stato: "aggiornamento" → nessun prodotto in vendita, lo shop mostra
     un pannello «Catalogo in aggiornamento» con i contatti.
   - stato: "vetrina" → i prodotti si vedono (e Google li trova), ma non si
     ordina niente online: prezzi «su richiesta» e ogni azione diventa una
     richiesta di preventivo. In cima allo shop un avviso (es. «siamo in
     fiera, rispondiamo al rientro»), scritto dall'Admin. Si vedono solo i
     prodotti con una foto vera (se la mappa MV delle immagini è disponibile).

   - accessoriXtool.stato (2026-12-17): interruttore della sezione
     «Accessori per xTool», indipendente dal resto del catalogo:
       "attivo"        → categoria e prodotti come da schede (predefinito);
       "aggiornamento" → la categoria resta, i suoi prodotti si nascondono e
                         lo Shop mostra un avviso «in aggiornamento»;
       "spento"        → categoria e prodotti spariscono dal sito.

   Lavora sugli stessi array (splice, non riassegna): chi ne tiene già un
   riferimento vede il risultato. Funzione pura sui dati, verificata in
   tests/test-catalogo-stato.mjs. Gira DOPO healData, non lo sostituisce. */

const loc = (v, L) => (v && typeof v === 'object') ? (v[L] || v.it || '') : (v || '');

/* 2026-12-21: avviso «Catalogo in vetrina» — UNA sola funzione per il sito (products.js)
   e per le pagine statiche (prerender-sito.js). Nasceva solo dal JavaScript, in cima
   allo Shop, a caricamento finito: spingeva giù la pagina di 128 px (CLS 0,15 sui
   telefoni). Ora è già nella pagina statica, e il JavaScript lo riscrive uguale. */
const escV = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function htmlAvvisoVetrina(s = {}, { T = k => k, wa = 'https://wa.me/393296904627' } = {}) {
  const w = String(wa || 'https://wa.me/393296904627');
  const msg = encodeURIComponent(T('catAggWaMsg'));
  return `<div class="wrap cat-vetrina__in">
    <p class="cat-vetrina__testo"><strong>${T('vetrinaTitolo')}</strong> ${escV(s.avviso || T('vetrinaTesto'))}</p>
    <p class="cat-vetrina__azioni"><a href="${escV(w)}${w.includes('?') ? '&' : '?'}text=${msg}" target="_blank" rel="noopener">${T('catAggWa')}</a><button type="button" data-action="go" data-arg="quote">${T('catAggQuote')}</button></p>
  </div>`;
}
export function asideAvvisoVetrina(s, opt = {}) {
  const T = opt.T || (k => k);
  return `<aside id="catVetrina" class="cat-vetrina" aria-label="${escV(T('vetrinaEtichetta'))}">${htmlAvvisoVetrina(s, opt)}</aside>`;
}

export function statoCatalogo(cfg = {}, L = 'it') {
  const c = (cfg && cfg.catalogo) || {};
  const agg = c.stato === 'aggiornamento';
  return {
    aggiornamento: agg,
    vetrina: !agg && c.stato === 'vetrina',
    avviso: loc(c.avviso, L),
    nascoste: Array.isArray(c.categorieNascoste) ? c.categorieNascoste.map(String) : [],
    titolo: loc(c.titolo, L) || (L === 'en' ? 'Our catalogue is being updated' : 'Catalogo in aggiornamento'),
    messaggio: loc(c.messaggio, L) || (L === 'en'
      ? 'We are photographing and pricing the new pieces. Custom orders, quotes and the xTool Lab stay open: write to us and we reply the same day.'
      : 'Stiamo fotografando e prezzando i nuovi pezzi. Lavori su misura, preventivi e Lab xTool restano aperti: scrivici e ti rispondiamo in giornata.'),
    rientro: loc(c.rientro, L),
    xtool: statoXtool(cfg, L),
  };
}

export const CAT_XTOOL = 'accessori-xtool';
export const STATI_XTOOL = ['attivo', 'aggiornamento', 'spento'];
/** Stato della sezione «Accessori per xTool» (config.accessoriXtool). */
export function statoXtool(cfg = {}, L = 'it') {
  const x = (cfg && cfg.accessoriXtool) || {};
  return {
    stato: STATI_XTOOL.includes(x.stato) ? x.stato : 'attivo',
    titolo: loc(x.titolo, L) || (L === 'en' ? 'xTool accessories are being updated' : 'Accessori per xTool in aggiornamento'),
    messaggio: loc(x.messaggio, L) || (L === 'en'
      ? 'We are testing the new jigs on our machines. Write to us on WhatsApp for one now or for the STL file.'
      : 'Stiamo provando le nuove dime sulle nostre macchine. Scrivici su WhatsApp se ne vuoi una subito o se ti serve il file STL.'),
  };
}

/* Bozze di progetti di terzi (bozzaDiritti): finché i diritti di vendita e
   d'uso delle immagini non sono confermati (stato 'approvata' + nota di
   autorizzazione) il prodotto resta nascosto ovunque: Shop, scheda, ricerca,
   carrello, sitemap e pagine statiche. Un'etichetta non basta: è il dato. */
export function bloccataDiritti(p) {
  const b = p && p.bozzaDiritti;
  if (!b || typeof b !== 'object') return false;
  return !(b.stato === 'approvata' && String(b.approvazione || '').trim().length >= 10);
}

export function applicaCatalogo(D = {}) {
  try {
    const s = statoCatalogo(D.CONFIG);
    const cats = Array.isArray(D.CATS) ? D.CATS : [];
    const prod = Array.isArray(D.P) ? D.P : [];
    prod.forEach(p => { if (bloccataDiritti(p)) p.hidden = true; });
    /* mai nascondere TUTTE le categorie per sbaglio: per spegnere tutto
       c'è lo stato «aggiornamento», che mostra un pannello e non un vuoto */
    const nasc = new Set(s.nascoste.filter(id => cats.some(c => c && c.id === id)));
    if (s.xtool.stato === 'spento' && cats.some(c => c && c.id === CAT_XTOOL)) nasc.add(CAT_XTOOL);
    if (nasc.size && nasc.size >= cats.length) nasc.clear();
    if (nasc.size) {
      for (let i = cats.length - 1; i >= 0; i--) if (cats[i] && nasc.has(cats[i].id)) cats.splice(i, 1);
      prod.forEach(p => { if (p && nasc.has(p.cat)) p.hidden = true; });
    }
    if (s.xtool.stato === 'aggiornamento') prod.forEach(p => { if (p && p.cat === CAT_XTOOL) p.hidden = true; });
    if (s.aggiornamento) prod.forEach(p => { if (p) p.hidden = true; });
    /* in vetrina si mostra solo ciò che si può guardare: un prodotto senza
       foto reale (non presente nella mappa MV delle immagini del sito)
       resterebbe un riquadro vuoto, inutile al cliente e a Google.
       Appena la foto viene caricata dall'Admin, il prodotto ricompare. */
    let senzaFoto = 0;
    /* mappa vuota o assente = non sappiamo quali foto esistono: meglio non
       nascondere niente che nascondere tutto */
    const mv = D.MV && typeof D.MV === 'object' && !Array.isArray(D.MV) && Object.keys(D.MV).length ? D.MV : null;
    if (s.vetrina && mv) prod.forEach(p => {
      if (!p || p.hidden) return;
      const im = String(p.img || '');
      if (!im || (!/^https:\/\//i.test(im) && !mv[im])) { p.hidden = true; senzaFoto++; }
    });
    D.CATALOGO = { aggiornamento: s.aggiornamento, vetrina: s.vetrina, senzaFoto, nascoste: [...nasc], xtool: s.xtool.stato };
  } catch (e) { console.warn('[INGLY] applicaCatalogo:', e); }
  return D;
}

/* Per il pannello (2026-12-01): QUALI prodotti si vedono davvero nello Shop
   e, per gli altri, PERCHÉ no. Stessa regola del sito (applicaCatalogo),
   applicata a una copia: i dati veri non si toccano. Prima il pannello
   segnava «visibile» anche gli 80 prodotti che il sito nasconde perché
   senza foto, e i 25 dello Shop non si ritrovavano. */
export function visibilita(D = {}) {
  const copia = JSON.parse(JSON.stringify({ P: D.P || [], CATS: D.CATS || [], CONFIG: D.CONFIG || {}, MV: D.MV || {} }));
  applicaCatalogo(copia);
  const s = statoCatalogo(D.CONFIG);
  const nasc = new Set((copia.CATALOGO && copia.CATALOGO.nascoste) || []);
  const out = new Map();
  (D.P || []).forEach((p, i) => {
    const c = copia.P[i];
    if (c && !c.hidden) { out.set(p.id, { online: true, motivo: 'Online nello Shop' }); return; }
    let motivo = 'Manca la foto';
    if (bloccataDiritti(p)) motivo = 'Bozza · diritti da verificare';
    else if (p.hidden === true) motivo = 'Nascosto da te';
    else if (p.cat === CAT_XTOOL && s.xtool.stato !== 'attivo') motivo = s.xtool.stato === 'spento' ? 'Accessori xTool spenti' : 'Accessori xTool in aggiornamento';
    else if (nasc.has(p.cat)) motivo = 'Categoria spenta';
    else if (s.aggiornamento) motivo = 'Catalogo in aggiornamento';
    out.set(p.id, { online: false, motivo });
  });
  return out;
}
