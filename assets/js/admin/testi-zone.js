/* ============ TESTI DEL SITO, DIVISI PER ZONA ============
   Richiesta del titolare (01/12/2026): cambiare i testi del sito in modo
   intuitivo. Prima erano 254 «chiavi» tecniche in una tabella (topline,
   nHome, heroH1…). Qui ogni chiave trova la sua zona del sito, e il testo
   si mostra con le sue parole (senza codice HTML) per riconoscerlo a vista.
   Funzioni pure: tests/test-mappa-immagini.mjs le verifica. */

export const ZONE_TESTI = [
  { id: 'menu',     titolo: 'Barra in alto e menu',     re: /^(topline|n[A-Z]\w*|nav\w*|m\d|ldr|rc[A-Z]\w*|pc[A-Z]\w*)$/ },
  { id: 'apertura', titolo: 'Home · apertura',          re: /^(hero\w*|rs3d\w*|cta\w*)$/ },
  { id: 'home',     titolo: 'Home · sezioni',           re: /^(cat(Eye|H2|Sub)|coll(Eye|H2)|t(Best|New|Lim|Seas)|tech\w*|pr(Eye|H2)|gal\w*|rev(Eye)?|ig\w*|journey\w*|c\d)$/ },
  { id: 'cover',    titolo: 'Vetrina «Crea la tua cover» (home, Shop, Personalizza)', re: /^cv[A-Z]\w*$/ },
  { id: 'shop',     titolo: 'Shop, ricerca e filtri',   re: /^(shop\w*|search\w*|f[A-Z]\w*|res\w*|sub\w*|emp\w*|sort\w*|vetrina\w*|catAgg\w*|coll[A-Z]\w*|occ\w*|ogg\w*|sugg\w*|mx[A-Z]\w*)$/ },
  { id: 'prodotto', titolo: 'Scheda prodotto',          re: /^(pp\w*|bdl\w*|rel\w*|up\w*|inc|perPiece|bulk|d(Qty|Disc|Unit)|days|revs|tab\w*|pers\w*|img\w*|sz\w*|zoom\w*|embed\w*|from|desc\w*|rv\w*)$/ },
  { id: 'carrello', titolo: 'Carrello, acquisto e preferiti',     re: /^(crt\w*|vd[A-Z]\w*|added|w[A-Z]\w*|rm|urg|soon)$/ },
  { id: 'moduli',   titolo: 'Preventivo, moduli e newsletter', re: /^(q[A-Z]\w*|qf\w*|forms\w*|nl\w*)$/ },
  { id: 'pagine',   titolo: 'Altre pagine (Digitale, Business, Portfolio, Chi siamo, FAQ)', re: /^(dig\w*|lic|buy|biz\w*|port\w*|ab[A-Z]\w*|about\w*|mat\w*|faq\w*)$/ },
  { id: 'footer',   titolo: 'Piè di pagina',            re: /^ft\w*$/ },
];

export function zonaDi(chiave) {
  const z = ZONE_TESTI.find(z => z.re.test(String(chiave)));
  return z ? z.id : 'altro';
}

/** Il testo come lo legge il visitatore: senza tag HTML né spazi doppi. */
export function testoVisibile(html) {
  return String(html == null ? '' : html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
}

/** Raggruppa le chiavi per zona, nell'ordine delle zone, con «Altro» in fondo. */
export function perZona(chiavi = []) {
  const g = new Map(ZONE_TESTI.map(z => [z.id, []]));
  g.set('altro', []);
  chiavi.forEach(k => g.get(zonaDi(k)).push(k));
  return [...ZONE_TESTI.map(z => ({ id: z.id, titolo: z.titolo })), { id: 'altro', titolo: 'Altro' }]
    .map(z => ({ ...z, chiavi: g.get(z.id) })).filter(z => z.chiavi.length);
}
