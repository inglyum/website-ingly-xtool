/* «Trova la tua macchina» — 2026-12-17
   Quando lo Shop mostra la categoria «Accessori per xTool», in cima ai
   risultati compare una scheda per ogni macchina: nome, con quali modelli
   condivide gli accessori e quanti prodotti visibili ci sono. Un clic filtra
   lo Shop sulle sottocategorie di quella macchina (azione «mx-macchina» in
   main.js); il link vero resta per nuova scheda, condivisione e Google.

   Dati: categories.json → accessori-xtool.macchine
     [{ id, n, nota:{it,en}, sub:[n…], forma:'f'|'ultra'|'uv'|'co2', colore }]
   Una macchina senza prodotti visibili non compare: niente schede vuote.
   Le illustrazioni sono disegni INGLY (forme generiche, senza loghi né foto
   del produttore): il nome della macchina indica solo la compatibilità. */

export const CAT_MX = 'accessori-xtool';
const FORME = ['f', 'ultra', 'uv', 'co2'];
const COLORI = ['verde', 'arancio', 'grafite', 'bianco'];
const lingua = (o, L) => o && typeof o === 'object' ? String(o[L] || o.it || '') : String(o || '');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Le schede da mostrare, con il conteggio dei prodotti visibili. */
export function schedeMacchine(D = {}, L = 'it') {
  const cat = (D.CATS || []).find(c => c && c.id === CAT_MX);
  if (!cat || !Array.isArray(cat.macchine)) return [];
  const nSub = Array.isArray(cat.sub) ? cat.sub.length : 0;
  const vivi = (D.P || []).filter(p => p && !p.hidden && p.cat === CAT_MX);
  return cat.macchine
    .filter(m => m && m.id && Array.isArray(m.sub))
    .map(m => {
      const sub = [...new Set(m.sub.map(Number).filter(i => Number.isInteger(i) && i >= 1 && i <= nSub))];
      return {
        id: String(m.id), n: String(m.n || m.id), nota: lingua(m.nota, L), sub,
        forma: FORME.includes(m.forma) ? m.forma : 'f',
        colore: COLORI.includes(m.colore) ? m.colore : 'grafite',
        conta: vivi.filter(p => sub.includes(+p.sub)).length
      };
    })
    .filter(m => m.sub.length && m.conta > 0);
}

/** Indirizzo dello Shop filtrato sulle sottocategorie della macchina. */
export const hrefMacchina = (m, base = '') => base + 'shop?cat=' + CAT_MX + '&sub=' + m.sub.join(',');

/** Illustrazione SVG: una forma generica per famiglia di macchine. */
export function disegno(forma) {
  const corpo = {
    f: '<rect class="mx-c" x="34" y="22" width="52" height="66" rx="4"/><rect class="mx-v" x="40" y="34" width="40" height="34" rx="2"/><path class="mx-m" d="M46 22v-8h28v8" fill="none" stroke-width="4" stroke-linejoin="round"/><rect class="mx-s" x="40" y="76" width="22" height="4" rx="2"/>',
    ultra: '<rect class="mx-c" x="24" y="10" width="54" height="80" rx="4"/><rect class="mx-v" x="30" y="20" width="42" height="50" rx="2"/><rect class="mx-s" x="30" y="78" width="24" height="4" rx="2"/><rect class="mx-c" x="82" y="70" width="22" height="20" rx="3"/><rect class="mx-s" x="86" y="76" width="14" height="4" rx="2"/>',
    uv: '<rect class="mx-c" x="10" y="26" width="100" height="58" rx="6"/><rect class="mx-v" x="22" y="40" width="64" height="34" rx="3"/><rect class="mx-s" x="92" y="42" width="10" height="4" rx="2"/><rect class="mx-m" x="10" y="26" width="100" height="10" rx="5"/>',
    co2: '<rect class="mx-c" x="8" y="38" width="104" height="46" rx="5"/><path class="mx-m" d="M8 44 L16 24 H104 L112 44 Z"/><rect class="mx-v" x="24" y="28" width="72" height="12" rx="2"/><rect class="mx-s" x="18" y="58" width="30" height="4" rx="2"/>'
  }[FORME.includes(forma) ? forma : 'f'];
  return `<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">${corpo}<ellipse class="mx-o" cx="60" cy="94" rx="46" ry="4"/></svg>`;
}

/**
 * Il blocco completo. `T` traduce le chiavi dell'interfaccia, `attive` sono
 * le sottocategorie già scelte nello Shop (la scheda che coincide è «attiva»).
 */
export function htmlMacchine(schede, { T = k => k, base = '', attive = [] } = {}) {
  if (!schede.length) return '';
  const uguale = s => attive.length === s.length && s.every(i => attive.includes(i));
  const card = m => {
    const on = uguale(m.sub);
    return `<a class="mx-card mx-card--${m.colore}${on ? ' is-on' : ''}" href="${esc(hrefMacchina(m, base))}" data-action="mx-macchina" data-v="${m.sub.join(',')}"${on ? ' aria-current="true"' : ''}>
      <span class="mx-art">${disegno(m.forma)}</span>
      <span class="mx-testo"><span class="mx-marca">xTool</span><b>${esc(m.n)}</b>${m.nota ? `<small>${esc(m.nota)}</small>` : ''}</span>
      <span class="mx-piede"><span>${m.conta} ${esc(T(m.conta === 1 ? 'mxProdotto' : 'mxProdotti'))}</span><i aria-hidden="true">→</i></span>
    </a>`;
  };
  return `<section class="mx" aria-labelledby="mxH">
    <p class="mx-kick">${esc(T('mxKick'))}</p>
    <h2 id="mxH">${esc(T('mxH'))}</h2>
    <p class="mx-intro">${esc(T('mxIntro'))}</p>
    <div class="mx-grid">${schede.map(card).join('')}</div>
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
