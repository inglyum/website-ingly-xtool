/* L'INDIRIZZO VERO DI OGNI PAGINA (2026-11-29).
   GitHub Pages serve il sito su https://inglydesign.it (file CNAME, senza
   «www») e ogni cartella con la barra finale: https://www.inglydesign.it/shop
   passava da DUE redirect (www → senza www, /shop → /shop/) prima di arrivare.
   Search Console lo ha segnalato: Google vedeva due versioni della stessa
   pagina, perché canonical e sitemap dichiaravano l'indirizzo che rimanda.
   Qui c'è la regola unica, usata da prerender, sitemap, pagine xTool,
   llms.txt e dal browser:
   - dominio senza www, quello del CNAME;
   - pagine con la barra finale, file (.html, .webp, .xml…) senza. */

export const DOMINIO = 'https://inglydesign.it';

/** Il dominio dalla config, sempre nella forma servita da GitHub. */
export function dominio(seo) {
  const d = String((seo && seo.dominio) || DOMINIO).trim().replace(/\/+$/, '');
  return d.replace(/^https?:\/\/www\.inglydesign\.it$/i, DOMINIO) || DOMINIO;
}

/** «…/shop» → «…/shop/», «…/shop?lang=en» → «…/shop/?lang=en»; i file restano come sono. */
export function conBarra(u) {
  const m = /^([^?#]*)(.*)$/.exec(String(u == null ? '' : u));
  let p = m[1];
  const ultimo = p.replace(/^https?:\/\/[^/]+/i, '').split('/').pop();
  if (ultimo && !ultimo.includes('.')) p += '/';
  return p + m[2];
}

/** Riscrive nel testo ogni link al sito (con o senza www) nella forma vera. */
export function normalizzaLink(testo, base = DOMINIO) {
  const b = String(base).replace(/\/+$/, '');
  const host = b.replace(/^https?:\/\/(www\.)?/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('https?://(?:www\\.)?' + host + '(?![\\w.-])(/[A-Za-z0-9._~%/-]*)?', 'gi');
  return String(testo).replace(re, (_, p) => b + (p ? conBarra(p) : ''));
}
