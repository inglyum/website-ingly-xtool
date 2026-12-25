/* TAG DEI PRODOTTI — un prodotto in più categorie (richiesta del titolare, 2026-12-25:
   «i tag per i prodotti, apparire in una o più categorie disponibili»).

   Ogni prodotto ha la sua categoria principale (p.cat + p.sub, regola 3: sub 1..n)
   e, in più, dei tag facoltativi:
     p.tags = ['stampa-3d', 'accessori-xtool/1', 'casa/6']
   - 'id'      → il prodotto compare ANCHE nella categoria id
   - 'id/n'    → compare anche nella sottocategoria n di quella categoria
                 (e quindi anche nella categoria)
   La categoria principale resta quella del prodotto: prezzo, scheda, percorso
   (breadcrumb) e dati per Google non cambiano. I tag servono solo a farlo
   trovare dove il cliente lo cerca.
   Tag che puntano a categorie o sottocategorie inesistenti sono ignorati sul
   sito (healData li toglie, validate-data li segnala, il pannello non li crea).

   Modulo puro: niente DOM. Usato da sito (products.js, verticali.js,
   macchine-xtool.js, data-loader.js), pannello e test. */

const RE = /^([a-z0-9][a-z0-9-]{0,60})(?:\/(\d{1,3}))?$/;

/** Il tag letto: { cat, sub } (sub = 0 se il tag è per tutta la categoria), o null se non valido. */
export function leggiTag(t) {
  const m = RE.exec(String(t == null ? '' : t).trim().toLowerCase());
  return m ? { cat: m[1], sub: m[2] ? +m[2] : 0 } : null;
}

/** Scrive il tag in forma canonica. */
export const scriviTag = (cat, sub = 0) => (sub >= 1 ? `${cat}/${sub}` : String(cat));

/**
 * I tag puliti di un prodotto: solo categorie/sottocategorie che esistono,
 * senza doppioni e senza ripetere la categoria principale per intero.
 * Con CATS vuoto o assente non filtra per esistenza (solo sintassi).
 */
export function tagValidi(p, CATS) {
  if (!p || !Array.isArray(p.tags)) return [];
  const conCats = Array.isArray(CATS) && CATS.length;
  const visti = new Set(), out = [];
  for (const t of p.tags) {
    const x = leggiTag(t);
    if (!x) continue;
    if (conCats) {
      const c = CATS.find(k => k && k.id === x.cat);
      if (!c) continue;
      const n = Array.isArray(c.sub) ? c.sub.length : 0;
      if (x.sub && (x.sub < 1 || x.sub > n)) continue;
    }
    if (x.cat === p.cat && (!x.sub || x.sub === +p.sub)) continue; /* è già la principale */
    const k = scriviTag(x.cat, x.sub);
    if (!visti.has(k)) { visti.add(k); out.push(k); }
  }
  return out;
}

/** Tutte le categorie del prodotto: la principale per prima, poi quelle dei tag. */
export function categorieDi(p, CATS) {
  if (!p) return [];
  const out = p.cat ? [p.cat] : [];
  for (const t of tagValidi(p, CATS)) { const c = leggiTag(t).cat; if (!out.includes(c)) out.push(c); }
  return out;
}

/** Il prodotto compare nella categoria? (principale o tag) */
export function inCategoria(p, catId, CATS) {
  return !!p && !!catId && (p.cat === catId || tagValidi(p, CATS).some(t => leggiTag(t).cat === catId));
}

/** Il prodotto compare in almeno una delle categorie dell'insieme? */
export function inUnaCategoria(p, ids, CATS) {
  if (!ids || !ids.size) return true;
  return categorieDi(p, CATS).some(c => ids.has(c));
}

/** Il prodotto compare nella sottocategoria n della categoria? */
export function inSottocategoria(p, catId, n, CATS) {
  if (!p) return false;
  if (p.cat === catId && +p.sub === +n) return true;
  return tagValidi(p, CATS).includes(scriviTag(catId, +n));
}

/** Pulizia per healData: tiene solo i tag validi (array, mai altro). Ritorna le correzioni fatte. */
export function sanaTags(p, CATS) {
  if (!p || p.tags === undefined) return [];
  const prima = Array.isArray(p.tags) ? p.tags.length : -1;
  const dopo = tagValidi(p, CATS);
  if (!dopo.length) { delete p.tags; return prima > 0 || prima === -1 ? ['tag non validi tolti'] : []; }
  p.tags = dopo;
  return dopo.length !== prima ? [`tag: ${prima} → ${dopo.length} validi`] : [];
}

/** Le scelte possibili per il pannello: ogni categoria e ogni sua sottocategoria. */
export function opzioniTag(CATS, L = 'it') {
  const nome = o => (o && typeof o === 'object' ? String(o[L] || o.it || '') : String(o || ''));
  const out = [];
  for (const c of Array.isArray(CATS) ? CATS : []) {
    if (!c || !c.id || c.go) continue; /* le categorie-pagina (Digitale, Materiali…) non contengono prodotti */
    out.push({ tag: c.id, nome: nome(c.n), gruppo: nome(c.n) });
    (c.sub || []).forEach((s, i) => out.push({ tag: scriviTag(c.id, i + 1), nome: nome(c.n) + ' › ' + nome(s), gruppo: nome(c.n) }));
  }
  return out;
}
