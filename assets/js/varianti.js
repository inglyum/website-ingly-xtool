/* =========================================================================
   VARIANTI E DESCRIZIONI DELLE FOTO — 2026-12-13
   -------------------------------------------------------------------------
   Modulo puro (niente DOM): lo usano la scheda prodotto, il catalogo, i dati
   strutturati, la pagina statica e il pannello.

   p.opzioni = [{ n:{it,en}, price:29, img:'img/12-g1.webp' }]
     Le scelte di uno stesso prodotto (misura, colore, formato…). Ogni
     variante ha il SUO prezzo: niente moltiplicatori che il cliente non vede.
     `img` è facoltativa: se c'è, sceglierla mostra quella foto.
     `pz` è facoltativo: quanti pezzi contiene la scelta (bundle). Con 2 o più
     la scheda fa scegliere anche i modelli: vedi modelliBundle.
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
      pz: pezzi(v),
    }));
}

/** Quanti pezzi contiene una scelta: 0 = non è un bundle. */
export function pezzi(v){
  const n = Math.round(+(v && v.pz));
  return n >= 1 && n <= 20 ? n : 0;
}
const scrivi = x => ({ n: x.n, price: x.price, ...(x.img ? { img: x.img } : {}), ...(x.pz ? { pz: x.pz } : {}) });

/** I modelli che si possono mescolare nel bundle: i prodotti visibili della
 *  stessa categoria con lo STESSO listino a pezzi. Il prodotto aperto è il primo. */
export function modelliBundle(p, tutti = []){
  const listino = x => varianti(x).filter(v => v.pz).map(v => v.pz + ':' + v.price).join('|');
  const mio = listino(p);
  if(!mio) return [];
  const altri = (Array.isArray(tutti) ? tutti : [])
    .filter(x => x && x.id !== p.id && x.hidden !== true && x.cat === p.cat && listino(x) === mio);
  return [p, ...altri];
}

/** Quanto si risparmia rispetto a comprare gli stessi pezzi uno per uno. */
export function risparmio(p, i){
  const v = varianti(p), uno = v.find(x => x.pz === 1), q = v[i];
  if(!uno || !q || q.pz < 2) return 0;
  return Math.max(0, Math.round((uno.price * q.pz - q.price) * 100) / 100);
}

/** Una scelta vera c'è solo con almeno due varianti. */
export const haVarianti = p => varianti(p).length > 1;

/* SECONDA SCELTA (2026-12-14) — es. il materiale accanto alla misura.
   p.opzioni2 = { etichetta:{it:'Materiale',en:'Material'},
                  valori:[{ n:{it,en}, extra:0, img? }] }
   `extra` è il sovrapprezzo (0 = stesso prezzo). Il prezzo finale è
   prezzo della variante + extra del valore scelto. */
export function secondo(p){
  const o = p && p.opzioni2;
  if(!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const valori = (Array.isArray(o.valori) ? o.valori : [])
    .filter(v => v && v.n && testo(v.n.it) && Number.isFinite(+(v.extra || 0)) && +(v.extra || 0) >= 0)
    .map(v => ({ n: { it: testo(v.n.it), en: testo(v.n.en) || testo(v.n.it) }, extra: Math.round(+(v.extra || 0) * 100) / 100,
      img: typeof v.img === 'string' && v.img.trim() ? v.img.trim() : '' }));
  if(valori.length < 2) return null;
  const e = o.etichetta;
  return { etichetta: { it: testo(e && e.it) || 'Materiale', en: testo(e && e.en) || testo(e && e.it) || 'Material' }, valori };
}
export const haScelte = p => haVarianti(p) || !!secondo(p);
const extraMin = p => { const s = secondo(p); return s ? Math.min(...s.valori.map(v => v.extra)) : 0; };
const extraMax = p => { const s = secondo(p); return s ? Math.max(...s.valori.map(v => v.extra)) : 0; };

/** Prezzo di una combinazione: variante i + valore j della seconda scelta. */
export function prezzoDi(p, i = 0, j = 0){
  const v = varianti(p), s = secondo(p);
  const base = v.length > 1 ? (v[i] || v[0]).price : (s ? +(p && p.price) - extraMin(p) : +(p && p.price) || 0);
  const ex = s ? (s.valori[j] || s.valori[0]).extra : 0;
  return Math.round((base + ex) * 100) / 100;
}

/** Le scelte costano cifre diverse? Allora il catalogo scrive «da €…». */
export function haFascia(p){
  const v = varianti(p);
  return (v.length > 1 && new Set(v.map(x => x.price)).size > 1) || extraMax(p) > extraMin(p);
}

export function prezzoMin(p){
  const v = varianti(p);
  return v.length ? Math.round((Math.min(...v.map(x => x.price)) + extraMin(p)) * 100) / 100 : +(p && p.price) || 0;
}
export function prezzoMax(p){
  const v = varianti(p);
  const base = v.length ? Math.max(...v.map(x => x.price)) : (+(p && p.price) || 0) - extraMin(p);
  return Math.round((base + extraMax(p)) * 100) / 100;
}

/** Il prezzo di oggi di una scelta salvata nel carrello ({v, v2}: nomi italiani).
 *  null = quella scelta non esiste più. */
export function prezzoScelta(p, c = {}){
  const i = c.v ? varianti(p).findIndex(x => x.n.it === c.v) : 0;
  const s = secondo(p), j = c.v2 ? (s ? s.valori.findIndex(x => x.n.it === c.v2) : -1) : 0;
  return i < 0 || j < 0 ? null : prezzoDi(p, i, j);
}

export function nome(v, L = 'it'){ return (v && v.n && (v.n[L] || v.n.it)) || ''; }

export function etichetta2(p, L = 'it'){ const s = secondo(p); return s ? (s.etichetta[L] || s.etichetta.it) : ''; }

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
      p.opzioni = v.map(scrivi);
      const min = prezzoMin(p);
      if(+p.price !== min){ fatte.push('prezzo ' + p.price + ' -> ' + min + ' (variante più economica)'); p.price = min; }
    }
  }
  if(p.opzioni2 !== undefined){
    const s = secondo(p);
    if(!s){ delete p.opzioni2; fatte.push('seconda scelta vuota tolta'); }
    else {
      p.opzioni2 = { etichetta: s.etichetta, valori: s.valori.map(x => x.img ? x : { n: x.n, extra: x.extra }) };
      if(varianti(p).length){ const min = prezzoMin(p); if(+p.price !== min){ fatte.push('prezzo ' + p.price + ' -> ' + min); p.price = min; } }
    }
  }
  if(p.altFoto !== undefined && (!p.altFoto || typeof p.altFoto !== 'object' || Array.isArray(p.altFoto))){
    delete p.altFoto; fatte.push('descrizioni foto non valide tolte');
  }
  return fatte;
}
