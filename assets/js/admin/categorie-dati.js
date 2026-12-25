/* ============ CATEGORIE E MATERIALI DEI PRODOTTI (dati) ============
   Richiesta del titolare (13/12/2026): nelle categorie poter aggiungere e
   togliere categorie e MATERIALI nuovi (Legno, PLA, Plexiglass…), in modo
   visivo, sempre in sincronia con il sito.

   I materiali dei prodotti vivono in content.json → MAT_ART (colori della
   scheda) e MATN (nome IT/EN); ogni prodotto li cita con p.mat. Regola 7:
   un p.mat che non esiste in MAT_ART fa crollare il sito → qui non si
   elimina mai un materiale ancora usato senza spostare prima i prodotti.

   Funzioni pure sui dati veri dell'Admin. D = { CATS, P, CONFIG, C, MAT }
   (C = S.C, MAT = S.MAT.materiali del Material Lab).
   Verificato da tests/test-categorie-materiali.mjs. */

const RISERVATI = new Set(['File']); /* «File digitale»: usato dai prodotti digitali, non si tocca */

export function slug(t) {
  return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

/* ---------- categorie ---------- */
export function nuovaCategoria(CATS = [], { it = '', en = '', ic = '✨' } = {}) {
  const nome = String(it).trim();
  if (!nome) throw new Error('Scrivi il nome della categoria');
  if (CATS.some(c => String((c.n && c.n.it) || '').trim().toLowerCase() === nome.toLowerCase())) throw new Error('Esiste già una categoria con questo nome');
  const base = slug(nome) || 'categoria';
  let id = base, k = 2;
  while (CATS.some(c => c.id === id)) id = base + '-' + k++;
  return { id, ic: ic || '✨', n: { it: nome, en: String(en).trim() || nome }, s: { it: '', en: '' },
    sub: [{ it: 'Generale', en: 'General' }], big: false, bg: '#e8d5b0,#c9a876' };
}

export function prodottiDi(P = [], catId) { return P.filter(p => p && p.cat === catId); }

/** Sposta i prodotti di una categoria in un'altra (sottocategoria 1, sempre valida: regola 3). */
export function spostaProdotti(D, da, a) {
  const CATS = D.CATS || [], P = D.P || [];
  if (!CATS.some(c => c.id === a)) throw new Error('Categoria di arrivo non trovata');
  let n = 0;
  P.forEach(p => { if (p && p.cat === da) { p.cat = a; p.sub = 1; n++; } });
  return n;
}

/** Elimina una categoria. Se ha prodotti serve { sposta: idCategoria }. */
export function eliminaCategoria(D, id, { sposta } = {}) {
  const CATS = D.CATS || [];
  const i = CATS.findIndex(c => c.id === id);
  if (i < 0) throw new Error('Categoria non trovata');
  if (CATS.length <= 1) throw new Error('Serve almeno una categoria');
  const n = prodottiDi(D.P, id).length;
  if (n && !sposta) throw new Error('La categoria ha ' + n + ' prodotti: scegli dove spostarli');
  if (n && sposta === id) throw new Error('Scegli un\'altra categoria');
  const spostati = n ? spostaProdotti(D, id, sposta) : 0;
  CATS.splice(i, 1);
  /* 🏷 i tag che portavano a questa categoria non hanno più senso */
  (D.P || []).forEach(p => { if (p && Array.isArray(p.tags)) { p.tags = p.tags.filter(t => String(t).split('/')[0] !== id); if (!p.tags.length) delete p.tags; } });
  const cat = D.CONFIG && D.CONFIG.catalogo;
  if (cat && Array.isArray(cat.categorieNascoste)) cat.categorieNascoste = cat.categorieNascoste.filter(x => String(x) !== id);
  return { spostati };
}

/* ---------- SOTTOCATEGORIE (richiesta del titolare, 25/12/2026) ----------
   Si aggiungono e si tolgono anche da dove si crea il prodotto. Togliendone
   una si rinumera TUTTO ciò che la cita per numero: p.sub (regola 3: mai 0),
   i tag «categoria/n» e, negli Accessori per xTool, le macchine (cat.macchine[].sub). */

/** Aggiunge una sottocategoria in fondo. Ritorna il suo numero (1..n). */
export function aggiungiSottocategoria(CATS = [], catId, { it = '', en = '' } = {}) {
  const c = CATS.find(x => x && x.id === catId);
  if (!c) throw new Error('Categoria non trovata');
  const nIt = String(it).trim(), nEn = String(en).trim() || nIt;
  if (nIt.length < 2) throw new Error('Scrivi il nome della sottocategoria');
  if (!Array.isArray(c.sub)) c.sub = [];
  if (c.sub.some(s => s && String(s.it).trim().toLowerCase() === nIt.toLowerCase())) throw new Error('Esiste già una sottocategoria con questo nome');
  c.sub.push({ it: nIt, en: nEn });
  return c.sub.length;
}

/** Quanti prodotti usano la sottocategoria n (come principale o con un tag). */
export function usoSottocategoria(P = [], catId, n) {
  let principali = 0, tag = 0;
  P.forEach(p => { if (!p) return; if (p.cat === catId && +p.sub === n) principali++; if (Array.isArray(p.tags) && p.tags.includes(catId + '/' + n)) tag++; });
  return { principali, tag };
}

/** Toglie la sottocategoria n (1..len). I prodotti passano a { sposta } (default 1). */
export function eliminaSottocategoria(D, catId, n, { sposta = 1 } = {}) {
  const c = (D.CATS || []).find(x => x && x.id === catId);
  if (!c || !Array.isArray(c.sub)) throw new Error('Categoria non trovata');
  const len = c.sub.length;
  if (!(n >= 1 && n <= len)) throw new Error('Sottocategoria non trovata');
  if (len <= 1) throw new Error('Serve almeno una sottocategoria');
  if (sposta === n || !(sposta >= 1 && sposta <= len)) sposta = n === 1 ? 2 : 1;
  const nuovo = k => (k === n ? (sposta > n ? sposta - 1 : sposta) : (k > n ? k - 1 : k));
  let spostati = 0;
  (D.P || []).forEach(p => {
    if (!p) return;
    if (p.cat === catId) { const k = +p.sub || 1; if (k === n) spostati++; p.sub = Math.max(1, nuovo(k)); }
    if (Array.isArray(p.tags)) {
      const out = [];
      p.tags.forEach(t => { const [cid, num] = String(t).split('/');
        if (cid !== catId || num === undefined) { out.push(t); return; }
        if (+num === n) return; /* il tag di una sottocategoria tolta sparisce */
        out.push(cid + '/' + nuovo(+num)); });
      const uniq = [...new Set(out)].filter(t => t !== p.cat && t !== p.cat + '/' + p.sub);
      if (uniq.length) p.tags = uniq; else delete p.tags;
    }
  });
  if (Array.isArray(c.macchine)) c.macchine.forEach(m => { if (m && Array.isArray(m.sub)) m.sub = [...new Set(m.sub.filter(k => +k !== n).map(k => (+k > n ? +k - 1 : +k)))]; });
  c.sub.splice(n - 1, 1);
  return { spostati };
}

/** Mostra / nasconde una categoria nello Shop (CONFIG.catalogo.categorieNascoste). */
export function visibileNelloShop(CONFIG = {}, id) {
  const n = (CONFIG.catalogo && CONFIG.catalogo.categorieNascoste) || [];
  return !n.map(String).includes(String(id));
}
export function impostaVisibile(D, id, visibile) {
  const CONFIG = D.CONFIG;
  CONFIG.catalogo = Object.assign({ stato: 'online' }, CONFIG.catalogo || {});
  const n = new Set((CONFIG.catalogo.categorieNascoste || []).map(String));
  if (visibile) n.delete(String(id)); else n.add(String(id));
  if (!visibile && n.size >= (D.CATS || []).length) throw new Error('Lascia almeno una categoria visibile nello Shop');
  CONFIG.catalogo.categorieNascoste = [...n];
}

/* ---------- materiali dei prodotti ---------- */
export function colori(bg) {
  const m = String(bg || '').match(/#[0-9a-f]{6}/gi) || [];
  return [m[0] || '#e8d5b0', m[1] || m[0] || '#c9a876'];
}
const gradiente = (a, b) => 'linear-gradient(140deg,' + a + ',' + b + ')';
const hex = x => /^#[0-9a-f]{6}$/i.test(String(x || ''));

/** I materiali con quanti prodotti li usano. */
export function materiali(C = {}, P = []) {
  const MA = C.MAT_ART || {}, MN = C.MATN || {};
  return Object.keys(MA).filter(k => !RISERVATI.has(k)).map(k => ({
    chiave: k, n: MN[k] || { it: k, en: k }, colori: colori(MA[k] && MA[k].bg),
    prodotti: P.filter(p => p && p.mat === k).length,
  }));
}

export function nuovoMateriale(C, { it = '', en = '', a = '#e8d5b0', b = '#c9a876' } = {}) {
  const nome = String(it).trim().replace(/\s+/g, ' ');
  if (!nome) throw new Error('Scrivi il nome del materiale');
  if (nome.length > 40) throw new Error('Nome troppo lungo');
  C.MAT_ART = C.MAT_ART || {}; C.MATN = C.MATN || {};
  if (Object.keys(C.MAT_ART).some(k => k.toLowerCase() === nome.toLowerCase())) throw new Error('Esiste già un materiale con questo nome');
  const ca = hex(a) ? a : '#e8d5b0', cb = hex(b) ? b : '#c9a876';
  C.MAT_ART[nome] = { bg: gradiente(ca, cb), sw: cb };
  C.MATN[nome] = { it: nome, en: String(en).trim() || nome };
  return nome;
}

export function coloriMateriale(C, chiave, a, b) {
  if (!C.MAT_ART || !C.MAT_ART[chiave]) throw new Error('Materiale non trovato');
  if (!hex(a) || !hex(b)) throw new Error('Colori non validi');
  C.MAT_ART[chiave] = Object.assign({}, C.MAT_ART[chiave], { bg: gradiente(a, b), sw: b });
}

/**
 * Rinomina un materiale. Se cambia il nome italiano cambia anche la chiave:
 * si aggiornano i prodotti (p.mat), MAT_ART, MATN e le pagine del Material Lab
 * collegate (m.cat), così sito e pannello restano allineati.
 */
export function rinominaMateriale(D, chiave, { it, en } = {}) {
  const C = D.C || {};
  if (!C.MAT_ART || !C.MAT_ART[chiave]) throw new Error('Materiale non trovato');
  if (RISERVATI.has(chiave)) throw new Error('Questo materiale non si rinomina');
  const nuovo = String(it || '').trim().replace(/\s+/g, ' ');
  if (!nuovo) throw new Error('Scrivi il nome del materiale');
  C.MATN = C.MATN || {};
  if (nuovo === chiave) { C.MATN[chiave] = { it: nuovo, en: String(en || '').trim() || (C.MATN[chiave] && C.MATN[chiave].en) || nuovo }; return chiave; }
  if (Object.keys(C.MAT_ART).some(k => k !== chiave && k.toLowerCase() === nuovo.toLowerCase())) throw new Error('Esiste già un materiale con questo nome');
  /* ricostruisce gli oggetti per tenere l'ordine */
  const ren = obj => Object.fromEntries(Object.entries(obj || {}).map(([k, v]) => [k === chiave ? nuovo : k, v]));
  C.MAT_ART = ren(C.MAT_ART);
  C.MATN = ren(C.MATN);
  C.MATN[nuovo] = { it: nuovo, en: String(en || '').trim() || (C.MATN[nuovo] && C.MATN[nuovo].en) || nuovo };
  (D.P || []).forEach(p => { if (p && p.mat === chiave) p.mat = nuovo; });
  (D.MAT || []).forEach(m => { if (m && m.cat === chiave) m.cat = nuovo; });
  return nuovo;
}

/** Elimina un materiale. Se dei prodotti lo usano serve { sposta: altroMateriale }. */
export function eliminaMateriale(D, chiave, { sposta } = {}) {
  const C = D.C || {};
  if (!C.MAT_ART || !C.MAT_ART[chiave]) throw new Error('Materiale non trovato');
  if (RISERVATI.has(chiave)) throw new Error('Questo materiale non si elimina');
  const usati = (D.P || []).filter(p => p && p.mat === chiave);
  if (usati.length && !sposta) throw new Error(usati.length + ' prodotti usano questo materiale: scegli in quale spostarli');
  if (sposta && (!C.MAT_ART[sposta] || sposta === chiave)) throw new Error('Materiale di arrivo non valido');
  if (Object.keys(C.MAT_ART).filter(k => !RISERVATI.has(k)).length <= 1) throw new Error('Serve almeno un materiale');
  usati.forEach(p => { p.mat = sposta; });
  delete C.MAT_ART[chiave];
  if (C.MATN) delete C.MATN[chiave];
  return { spostati: usati.length };
}
