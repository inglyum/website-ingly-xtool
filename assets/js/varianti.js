/* =========================================================================
   VARIANTI E DESCRIZIONI DELLE FOTO — 2026-12-13
   -------------------------------------------------------------------------
   Modulo puro (niente DOM): lo usano la scheda prodotto, il catalogo, i dati
   strutturati, la pagina statica e il pannello.

   p.opzioni = [{ n:{it,en}, price:29, img:'img/12-g1.webp' }]
     Le scelte di uno stesso prodotto (misura, colore, formato…). Ogni
     variante ha il SUO prezzo: niente moltiplicatori che il cliente non vede.
     `img` è facoltativa: se c'è, sceglierla mostra quella foto.
   p.opzioniEtichetta = {it:'Misura', en:'Size'}
     Il titolo sopra le scelte.
   p.price
     Con le varianti è sempre il prezzo della più economica (lo scrive il
     pannello e lo ripara healData): così filtri, ordinamento, «da €…»,
     dati per Google e pagina statica dicono la stessa cifra.

   p.altFoto = { 'img/12.webp': {it:'…', en:'…'} }
     La descrizione di ogni foto, per Google Immagini e per chi usa un
     lettore di schermo. Senza, resta il nome del prodotto.
   ========================================================================= */

const testo = v => String(v == null ? '' : v).trim();
const chiave = src => String(src || '').split(/[?#]/)[0];

/** Le varianti valide: nome italiano e prezzo maggiore di zero. */
export function varianti(p){
  const lista = p && Array.isArray(p.opzioni) ? p.opzioni : [];
  return lista
    .filter(v => v && v.n && testo(v.n.it) && Number.isFinite(+v.price) && +v.price > 0)
    .map(v => ({
      n: { it: testo(v.n.it), en: testo(v.n.en) || testo(v.n.it) },
      price: Math.round(+v.price * 100) / 100,
      img: typeof v.img === 'string' && v.img.trim() ? v.img.trim() : '',
    }));
}

/** Una scelta vera c'è solo con almeno due varianti. */
export const haVarianti = p => varianti(p).length > 1;

/** Le varianti costano cifre diverse? Allora il catalogo scrive «da €…». */
export function haFascia(p){
  const v = varianti(p);
  return v.length > 1 && new Set(v.map(x => x.price)).size > 1;
}

export function prezzoMin(p){
  const v = varianti(p);
  return v.length ? Math.min(...v.map(x => x.price)) : +(p && p.price) || 0;
}
export function prezzoMax(p){
  const v = varianti(p);
  return v.length ? Math.max(...v.map(x => x.price)) : +(p && p.price) || 0;
}

export function nome(v, L = 'it'){ return (v && v.n && (v.n[L] || v.n.it)) || ''; }

export function etichetta(p, L = 'it'){
  const e = p && p.opzioniEtichetta;
  const t = e && typeof e === 'object' ? testo(e[L] || e.it) : testo(e);
  return t || (L === 'it' ? 'Scegli la versione' : 'Choose the version');
}

/** La descrizione di una foto; senza, il nome del prodotto. */
export function altFoto(p, src, L = 'it'){
  const a = p && p.altFoto && typeof p.altFoto === 'object' ? p.altFoto[chiave(src)] : null;
  const t = a && typeof a === 'object' ? testo(a[L] || a.it) : testo(a);
  return t || (p && p.n && (p.n[L] || p.n.it || p.n.en)) || '';
}

/** Ripara in memoria (healData) e in pubblicazione (pannello).
 *  Ritorna le correzioni fatte, per il registro. */
export function normalizza(p){
  const fatte = [];
  if(!p || typeof p !== 'object') return fatte;
  if(p.opzioni !== undefined){
    const v = varianti(p);
    if(!v.length){ delete p.opzioni; delete p.opzioniEtichetta; fatte.push('varianti vuote tolte'); }
    else {
      if(v.length !== p.opzioni.length) fatte.push('varianti non valide tolte');
      p.opzioni = v.map(x => x.img ? x : { n: x.n, price: x.price });
      const min = prezzoMin(p);
      if(+p.price !== min){ fatte.push('prezzo ' + p.price + ' -> ' + min + ' (variante più economica)'); p.price = min; }
    }
  }
  if(p.altFoto !== undefined && (!p.altFoto || typeof p.altFoto !== 'object' || Array.isArray(p.altFoto))){
    delete p.altFoto; fatte.push('descrizioni foto non valide tolte');
  }
  return fatte;
}
