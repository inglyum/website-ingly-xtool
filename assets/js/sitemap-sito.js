/* SITEMAP E ROBOTS.TXT — un solo generatore per la build e per l'Admin (2026-11-30).

   Prima l'Admin, a ogni «Pubblica», riscriveva sitemap.xml e robots.txt con
   una sua copia della logica, rimasta indietro:
   - indirizzi senza la barra finale (Google tornava a vedere due versioni
     della stessa pagina: segnalazione di Search Console del 29/11);
   - robots.txt senza i motori AI (ChatGPT, Perplexity, Claude, Gemini…);
   - fuori dalla sitemap «Mondo xTool», «Litofania» e «Prova incisione».
   Ora scripts/generate-sitemap.mjs e l'Admin chiamano queste funzioni, e
   tests/test-sitemap-sito.mjs controlla che restino uguali. */
import * as PRE from './prerender-engine.js';
import * as LAB from './lab.js';
import * as CL from './collezioni.js';
import { dominio, conBarra } from './indirizzo-vero.js';

/* Quanto spesso cambia e quanto conta, per tipo di pagina */
export const REGOLE = {
  home:       ['weekly',  '1.0'],
  assistenza: ['monthly', '0.9'],
  verticale:  ['monthly', '0.8'],
  collezione: ['weekly',  '0.8'],
  shop:       ['weekly',  '0.9'],
  digital:    ['weekly',  '0.8'],
  business:   ['monthly', '0.8'],
  portfolio:  ['monthly', '0.7'],
  faq:        ['monthly', '0.7'],
  quote:      ['monthly', '0.6'],
  about:      ['yearly',  '0.5'],
  product:    ['monthly', '0.6'],
  tool:       ['monthly', '0.7'],
};

/* Pagine che non nascono dal prerender: strumenti e pagine xTool */
export const PAGINE_FISSE = [
  { file: 'generatori.html', pagina: 'tool', id: 'generatori' },
  { file: 'print-cut.html', pagina: 'tool', id: 'print-cut' },
  { file: 'prova-incisione.html', pagina: 'tool', id: 'prova-incisione' },
  { file: 'prova-cover.html', pagina: 'tool', id: 'prova-cover' },
  { file: 'litofania.html', pagina: 'tool', id: 'litofania' },
  { file: 'assistenza-xtool-palermo/index.html', pagina: 'assistenza', id: 'assistenza-xtool' },
  { file: 'xtool/index.html', pagina: 'assistenza', id: 'mondo-xtool' },
  { file: 'xtool-o1-omni/index.html', pagina: 'assistenza', id: 'guida-o1-omni' },
  { file: 'xtool-o1-omni/manutenzione/index.html', pagina: 'assistenza', id: 'guida-o1-omni-manutenzione' },
  { file: 'quale-xtool-scegliere/index.html', pagina: 'assistenza', id: 'guida-scegliere-xtool' },
  { file: 'manutenzione-xtool/index.html', pagina: 'assistenza', id: 'guida-manutenzione-xtool' },
];

export const base = seo => dominio(seo);

/** 'index.html' → '/', 'shop/index.html' → '/shop/', 'generatori.html' → '/generatori.html' */
export function indirizzo(b, file) {
  if (file === 'index.html') return b + '/';
  return conBarra(b + '/' + String(file).replace(/\/index\.html$/, ''));
}

/**
 * Tutte le pagine da dichiarare. `prodotti` deve essere già filtrato come il
 * sito (applicaCatalogo): nascosti e categorie spente non hanno pagina.
 */
export function vociSitemap({ prodotti = [], contenuti = {}, collezioni = { collezioni: [] }, lab = {} }) {
  const DLAB = Object.assign({ PRODUCTS: prodotti }, lab);
  return [
    ...PRE.elenco({ prodotti, verticali: contenuti.VERTICALI || [] }),
    ...CL.pubblicate({ P: prodotti, COLLEZIONI: collezioni }).map(c => ({ file: 'collezioni/' + CL.rifDi(c) + '/index.html', pagina: 'collezione', id: c.id })),
    ...LAB.elencoPagine(DLAB).map(v => ({ file: v.file, pagina: 'lab', id: v.id })),
    ...PAGINE_FISSE,
  ].filter(v => v.file !== 'forniture/index.html' || (contenuti.FORNITURE && contenuti.FORNITURE.attivo === true));
}

/** XML della sitemap. `esiste(file)` permette alla build di saltare le pagine non generate. */
export function xmlSitemap(voci, { base: b, lastmod, esiste = () => true }) {
  const mancanti = [], righe = [];
  for (const v of voci) {
    if (!esiste(v.file)) { mancanti.push(v.file); continue; }
    const [freq, pri] = REGOLE[v.pagina] || ['monthly', '0.5'];
    righe.push(` <url><loc>${indirizzo(b, v.file)}</loc><lastmod>${lastmod}</lastmod>` +
               `<changefreq>${freq}</changefreq><priority>${pri}</priority></url>`);
  }
  const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
               '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
               ...righe, '</urlset>', ''].join('\n');
  return { xml, righe, mancanti };
}

/* Motori di ricerca AI ammessi per nome (tutti gli altri sono già ammessi da «*») */
export const CRAWLER_AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];

export function robotsTxt(b) {
  return 'User-agent: *\nAllow: /\nDisallow: /admin.html\n\n' +
    '# Motori di ricerca AI: benvenuti (scheda riassuntiva in /llms.txt)\n' +
    CRAWLER_AI.map(n => 'User-agent: ' + n).join('\n') + '\nAllow: /\nDisallow: /admin.html\n\n' +
    'Sitemap: ' + b + '/sitemap.xml\n';
}
