/* Titoli e descrizioni per Google e per le AI (2026-12-26).
   Analisi del sito: 60 pagine con descrizione oltre 160 caratteri (Google la
   taglia a metà frase), 39 sotto 90 (Google ne inventa una). Qui le si porta
   tutte tra ~110 e 158 caratteri, finendo su una frase o una parola intera.
   Usato da prerender-engine.js (componi), quindi anche dal pannello. */

const MAX = 158, MIN = 110;
const pulisci = t => String(t == null ? '' : t).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** Taglia a fine frase (o a parola intera, con «…») entro `max` caratteri. */
export function accorcia(testo, max = MAX) {
  const t = pulisci(testo);
  if (t.length <= max) return t;
  const pezzo = t.slice(0, max + 1);
  const frase = Math.max(pezzo.lastIndexOf('. '), pezzo.lastIndexOf('! '), pezzo.lastIndexOf('? '));
  if (frase >= MIN - 10) return pezzo.slice(0, frase + 1);
  if (/[.!?]$/.test(pezzo.slice(0, max))) return pezzo.slice(0, max);
  const spazio = pezzo.lastIndexOf(' ', max - 1);
  return pezzo.slice(0, spazio > 60 ? spazio : max - 1).replace(/[\s,;:–—-]+$/, '') + '…';
}

/** Descrizione pronta: aggiunge le frasi di `aggiunte` finché è troppo corta, poi accorcia. */
export function descrizioneSeo(testo, aggiunte = []) {
  let t = pulisci(testo);
  const resto = [].concat(aggiunte || []).map(pulisci).filter(Boolean);
  const unisci = f => (t ? t.replace(/([^.!?…])$/, '$1.') + ' ' : '') + f;
  /* finché è corta: la frase più lunga che ci sta ancora intera */
  while (t.length < MIN && resto.length) {
    const ok = resto.filter(f => !t.includes(f) && unisci(f).length <= MAX);
    if (!ok.length) break;
    const f = ok.sort((a, b) => b.length - a.length)[0];
    t = unisci(f); resto.splice(resto.indexOf(f), 1);
  }
  return accorcia(t);
}
