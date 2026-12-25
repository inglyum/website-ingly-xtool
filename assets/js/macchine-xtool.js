/* «Trova la tua macchina» — 2026-12-17
   Quando lo Shop mostra la categoria «Accessori per xTool», in cima ai
   risultati compare una scheda per ogni macchina: nome, con quali modelli
   condivide gli accessori e quanti prodotti visibili ci sono. Un clic filtra
   lo Shop sulle sottocategorie di quella macchina (azione «mx-macchina» in
   main.js); il link vero resta per nuova scheda, condivisione e Google.

   Dati: categories.json → accessori-xtool.macchine
     [{ id, n, nota:{it,en}, sub:[n…], forma:'f'|'ultra'|'uv'|'co2', colore }]
   img: foto della macchina (WebP con sfondo trasparente), modificabile dal
   pannello (Catalogo online → Accessori per xTool → Macchine). Senza foto
   si usa un disegno INGLY generico (forma).
   Dal 2026-12-17 compaiono TUTTE le macchine: una senza prodotti visibili
   (es. M2, WonderPress) porta a WhatsApp con «Accessori in arrivo».

   2026-12-25 — PER QUALE MACCHINA (richiesta del titolare): nel pannello, su
   ogni prodotto della categoria, si spuntano le macchine (p.mx = ['f1','p3'])
   oppure «Universale» (p.mx = ['universale']). Il prodotto compare da solo
   nella scheda di ogni macchina scelta; un universale compare in TUTTE le
   macchine e nella scheda «Universali». Un clic sulla scheda filtra lo Shop su
   quella macchina (shop?cat=accessori-xtool&mx=f1). Prodotti senza p.mx
   (vecchi dati) seguono ancora le sottocategorie della macchina. */

import { inCategoria, inSottocategoria } from './tag-prodotti.js';

export const CAT_MX = 'accessori-xtool';
export const UNIVERSALE = 'universale';
const FORME = ['f', 'ultra', 'uv', 'co2', 'univ'];
const COLORI = ['verde', 'arancio', 'grafite', 'bianco'];
const lingua = (o, L) => o && typeof o === 'object' ? String(o[L] || o.it || '') : String(o || '');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Le macchine scelte nel pannello per un prodotto (p.mx), pulite; [] se nessuna. */
export function macchineDi(p) {
  return p && Array.isArray(p.mx) ? [...new Set(p.mx.filter(x => typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x)))] : [];
}

/** Numero della sottocategoria «Universali e altre macchine» (l'ultima). */
export const subUniversale = cat => (cat && Array.isArray(cat.sub) && cat.sub.length) || 1;

/** Il prodotto è universale? (spuntato «Universale», o vecchio dato nella sottocategoria universali) */
export function eUniversale(p, cat) {
  const mx = macchineDi(p);
  return mx.length ? mx.includes(UNIVERSALE) : inSottocategoria(p, CAT_MX, subUniversale(cat));
}

/**
 * Il prodotto va mostrato nella scheda della macchina `m`?
 * - scheda «Universali»: solo i prodotti universali;
 * - altre schede: le macchine spuntate + gli universali;
 * - vecchi dati senza p.mx: le sottocategorie della macchina.
 */
export function perMacchina(p, m, cat) {
  if (!p || !m) return false;
  if (m.id === UNIVERSALE) return eUniversale(p, cat);
  const mx = macchineDi(p);
  if (mx.length) return mx.includes(m.id) || mx.includes(UNIVERSALE);
  /* vecchi dati senza p.mx: sottocategoria principale o tag «accessori-xtool/n» */
  return Array.isArray(m.sub) && m.sub.map(Number).some(n => inSottocategoria(p, CAT_MX, n));
}

/**
 * La sottocategoria giusta per le macchine scelte (regola 3: mai 0):
 * universale → «Universali e altre macchine»; altrimenti la prima
 * sottocategoria della prima macchina scelta che la ha.
 */
export function subPerMacchine(mx, cat, attuale = 1) {
  const n = subUniversale(cat), ok = i => Number.isInteger(i) && i >= 1 && i <= n;
  const ids = Array.isArray(mx) ? mx : [];
  if (!ids.length) return ok(+attuale) ? +attuale : 1;
  if (ids.includes(UNIVERSALE)) return n;
  const m = ((cat && cat.macchine) || []).find(x => x && ids.includes(x.id) && x.id !== UNIVERSALE && Array.isArray(x.sub) && x.sub.some(i => ok(+i)));
  return m ? +m.sub.find(i => ok(+i)) : n;
}

/** Le schede da mostrare, con il conteggio dei prodotti visibili. */
export function schedeMacchine(D = {}, L = 'it') {
  const cat = (D.CATS || []).find(c => c && c.id === CAT_MX);
  if (!cat || !Array.isArray(cat.macchine)) return [];
  const nSub = Array.isArray(cat.sub) ? cat.sub.length : 0;
  const vivi = (D.P || []).filter(p => p && !p.hidden && inCategoria(p, CAT_MX, D.CATS));
  return cat.macchine
    .filter(m => m && m.id && Array.isArray(m.sub))
    .map(m => {
      const sub = [...new Set(m.sub.map(Number).filter(i => Number.isInteger(i) && i >= 1 && i <= nSub))];
      return {
        id: String(m.id), n: lingua(m.n, L) || String(m.id), nota: lingua(m.nota, L), sub,
        forma: FORME.includes(m.forma) ? m.forma : 'f',
        colore: COLORI.includes(m.colore) ? m.colore : 'grafite',
        img: typeof m.img === 'string' && /^(img\/|https:\/\/)[^"'<>\s]+$/.test(m.img) ? m.img : '',
        conta: vivi.filter(p => perMacchina(p, { id: String(m.id), sub }, cat)).length
      };
    });
}

/** Indirizzo dello Shop filtrato sulla macchina (mx=id). */
export const hrefMacchina = (m, base = '') => base + 'shop?cat=' + CAT_MX + '&mx=' + encodeURIComponent(m.id);

/** Illustrazione SVG: una forma generica per famiglia di macchine. */
export function disegno(forma) {
  const corpo = {
    f: '<rect class="mx-c" x="34" y="22" width="52" height="66" rx="4"/><rect class="mx-v" x="40" y="34" width="40" height="34" rx="2"/><path class="mx-m" d="M46 22v-8h28v8" fill="none" stroke-width="4" stroke-linejoin="round"/><rect class="mx-s" x="40" y="76" width="22" height="4" rx="2"/>',
    ultra: '<rect class="mx-c" x="24" y="10" width="54" height="80" rx="4"/><rect class="mx-v" x="30" y="20" width="42" height="50" rx="2"/><rect class="mx-s" x="30" y="78" width="24" height="4" rx="2"/><rect class="mx-c" x="82" y="70" width="22" height="20" rx="3"/><rect class="mx-s" x="86" y="76" width="14" height="4" rx="2"/>',
    uv: '<rect class="mx-c" x="10" y="26" width="100" height="58" rx="6"/><rect class="mx-v" x="22" y="40" width="64" height="34" rx="3"/><rect class="mx-s" x="92" y="42" width="10" height="4" rx="2"/><rect class="mx-m" x="10" y="26" width="100" height="10" rx="5"/>',
    co2: '<rect class="mx-c" x="8" y="38" width="104" height="46" rx="5"/><path class="mx-m" d="M8 44 L16 24 H104 L112 44 Z"/><rect class="mx-v" x="24" y="28" width="72" height="12" rx="2"/><rect class="mx-s" x="18" y="58" width="30" height="4" rx="2"/>',
    /* universali: una dima a griglia con squadra e pioli, per qualsiasi piano */
    univ: '<rect class="mx-c" x="14" y="24" width="92" height="62" rx="6"/><path class="mx-v" d="M26 36h68v38H26z"/><path class="mx-m" d="M26 36h68M26 49h68M26 62h68M43 36v38M60 36v38M77 36v38" fill="none" stroke-width="2"/><path class="mx-m" d="M20 30h22v6H26v16h-6z"/><circle class="mx-s" cx="88" cy="30" r="4"/><circle class="mx-s" cx="98" cy="80" r="4"/>'
  }[FORME.includes(forma) ? forma : 'f'];
  return `<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">${corpo}<ellipse class="mx-o" cx="60" cy="94" rx="46" ry="4"/></svg>`;
}

/**
 * Il blocco completo. `T` traduce le chiavi dell'interfaccia, `attive` sono
 * le sottocategorie già scelte nello Shop (la scheda che coincide è «attiva»).
 */
export function htmlMacchine(schede, { T = k => k, base = '', attive = [], mx = '', mv = {}, src = s => s, wa = '' } = {}) {
  if (!schede.length) return '';
  /* attiva: la macchina scelta (mx) oppure, per i vecchi link, le stesse sottocategorie */
  const uguale = m => mx ? m.id === mx : (attive.length > 0 && attive.length === m.sub.length && m.sub.every(i => attive.includes(i)));
  /* srcset solo per le varianti che esistono davvero (regola 2: mappa MV) */
  const foto = m => {
    const v = mv && !Array.isArray(mv) && Array.isArray(mv[m.img]) ? mv[m.img].filter(w => Number.isInteger(w)) : [];
    const set = v.length && /\.webp$/.test(m.img) ? ` srcset="${v.map(w => esc(src(m.img.replace(/\.webp$/, '-' + w + '.webp'))) + ' ' + w + 'w').join(', ')}" sizes="(max-width: 640px) 45vw, 220px"` : '';
    return `<img src="${esc(src(m.img))}"${set} alt="" loading="lazy" decoding="async">`;
  };
  const card = m => {
    const art = `<span class="mx-art${m.img ? ' mx-art--foto' : ''}">${m.img ? foto(m) : disegno(m.forma)}</span>
      <span class="mx-testo"><span class="mx-marca">${m.id === UNIVERSALE ? esc(T('mxTutteMacchine')) : 'xTool'}</span><b>${esc(m.n)}</b>${m.nota ? `<small>${esc(m.nota)}</small>` : ''}</span>`;
    if (!m.conta) {
      if (!wa) return '';
      const link = `${wa}${wa.includes('?') ? '&' : '?'}text=${encodeURIComponent(m.id === UNIVERSALE ? T('mxPrestoWaUniv') : T('mxPrestoWa') + ' ' + m.n)}`;
      return `<a class="mx-card mx-card--${m.colore} mx-card--presto" href="${esc(link)}" target="_blank" rel="noopener">
      ${art}
      <span class="mx-piede"><span>${esc(T('mxPresto'))}</span><i aria-hidden="true">→</i></span>
    </a>`;
    }
    const on = uguale(m);
    return `<a class="mx-card mx-card--${m.colore}${on ? ' is-on' : ''}" href="${esc(hrefMacchina(m, base))}" data-action="mx-macchina" data-v="${esc(m.id)}"${on ? ' aria-current="true"' : ''}>
      ${art}
      <span class="mx-piede"><span>${m.conta} ${esc(T(m.conta === 1 ? 'mxProdotto' : 'mxProdotti'))}</span><i aria-hidden="true">→</i></span>
    </a>`;
  };
  const carte = schede.map(card).filter(Boolean);
  if (!carte.length) return '';
  return `<section class="mx" aria-labelledby="mxH">
    <p class="mx-kick">${esc(T('mxKick'))}</p>
    <h2 id="mxH">${esc(T('mxH'))}</h2>
    <p class="mx-intro">${esc(T('mxIntro'))}</p>
    <div class="mx-grid">${carte.join('')}</div>
  </section>`;
}

/**
 * Sezione «in aggiornamento» (pannello → Catalogo online → Accessori per xTool):
 * al posto delle schede un avviso con WhatsApp. `s` = statoXtool(CONFIG, L).
 */
export function htmlXtoolAgg(s, { T = k => k, wa = '' } = {}) {
  const link = wa ? `${wa}${wa.includes('?') ? '&' : '?'}text=${encodeURIComponent(T('mxAggWaMsg'))}` : '';
  return `<section class="mx mx-agg" aria-labelledby="mxAggH">
    <p class="mx-kick"><span class="mx-punto" aria-hidden="true"></span>${esc(T('mxAggStato'))}</p>
    <h2 id="mxAggH">${esc(s.titolo)}</h2>
    <p class="mx-intro">${esc(s.messaggio)}</p>
    ${link ? `<a class="btn btn-primary" href="${esc(link)}" target="_blank" rel="noopener">${esc(T('mxAggWa'))}</a>` : ''}
  </section>`;
}
