/* VETRINA «CREA LA TUA COVER» (2026-12-24)

   La sezione in home (subito dopo l'apertura) e in Personalizza che porta
   le persone allo strumento prova-cover.html. Il markup è statico in
   index.html, così lo leggono anche Google e chi non ha JavaScript; qui si
   aggiunge solo il prezzo «da», che il titolare cambia nel pannello
   (Admin → Prova cover → prezzo). Niente prezzo nel pannello = niente
   prezzo in vetrina: mai una cifra scritta a mano che poi diverge.

   Funzioni pure + una che scrive nel DOM; nessuna animazione sulle immagini
   (regola 1): fluttua il contenitore .cv__fluttua, non l'<img>. */

/** Il prezzo «da» impostato nel pannello, o null. */
export function prezzoCover(cfg) {
  const p = cfg && cfg.provaCover && cfg.provaCover.prezzo;
  const n = typeof p === 'string' ? parseFloat(p.replace(',', '.')) : p;
  return typeof n === 'number' && isFinite(n) && n > 0 ? n : null;
}

/** «Da 35 €» / «From €35», o '' se il prezzo non c'è. */
export function testoPrezzo(cfg, L = 'it') {
  const n = prezzoCover(cfg);
  if (n == null) return '';
  const cifra = Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', L === 'en' ? '.' : ',');
  return L === 'en' ? 'From €' + cifra : 'Da ' + cifra + ' €';
}

/** Scrive il prezzo in ogni vetrina della pagina (home e Personalizza). */
export function applicaVetrina(cfg, L = 'it') {
  const t = testoPrezzo(cfg, L);
  document.querySelectorAll('[data-cv-prezzo]').forEach(el => {
    el.textContent = t;
    el.hidden = !t;
  });
}
