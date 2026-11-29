#!/usr/bin/env node
/* ============ SITEMAP ============
   Genera sitemap.xml dalle STESSE pagine che genera il prerender.

   Prima questo file scriveva a mano indirizzi con il cancelletto
   (https://www.inglydesign.it/#/shop). Per Google tutto ciò che segue il '#'
   è un frammento della stessa pagina: 76 indirizzi su 77 venivano collassati
   sulla home, e le 63 pagine statiche vere — quelle costruite apposta per
   essere indicizzate — non risultavano dichiarate da nessuna parte.

   Adesso l'elenco arriva da prerender-engine.js: la sitemap non può più
   raccontare pagine diverse da quelle che esistono davvero sul disco.

   Uso: node scripts/generate-sitemap.mjs
        node scripts/generate-sitemap.mjs --verifica   (non scrive, controlla)
*/
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import * as PRE from '../assets/js/prerender-engine.js';
import * as LAB from '../assets/js/lab.js';
import { dominio, conBarra } from '../assets/js/indirizzo-vero.js';

const __dir = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(__dir, '..');
const SOLO_VERIFICA = process.argv.includes('--verifica');
const OGGI = new Date().toISOString().slice(0,10);

const config   = JSON.parse(readFileSync(join(ROOT,'data/config.json'),'utf8'));
const prodotti = JSON.parse(readFileSync(join(ROOT,'data/products.json'),'utf8'));
/* stesso filtro del sito: categorie nascoste e catalogo in aggiornamento
   non hanno pagine, quindi non vanno nella sitemap */
(await import('../assets/js/catalogo-stato.js')).applicaCatalogo({
  CONFIG: JSON.parse(JSON.stringify(config)),
  CATS: JSON.parse(readFileSync(join(ROOT,'data/categories.json'),'utf8')), P: prodotti,
  MV: JSON.parse(readFileSync(join(ROOT,'data/content.json'),'utf8')).MV });
const contenuti = JSON.parse(readFileSync(join(ROOT,'data/content.json'),'utf8'));
const versioneDati = JSON.parse(readFileSync(join(ROOT,'data/version.json'),'utf8'));
/* GitHub Actions estrae il repository in un filesystem nuovo: stat.mtime
   diventa l'ora del checkout e faceva risultare ogni URL modificato a ogni
   esecuzione, rendendo la sitemap impossibile da verificare il giorno dopo.
   version.json viene aggiornato quando cambia la fonte dati del sito; usiamo
   la sua data come lastmod stabile per le pagine generate. */
const DATA_LASTMOD = typeof versioneDati.updated === 'string' && /^\d{4}-\d{2}-\d{2}/.test(versioneDati.updated)
  ? versioneDati.updated.slice(0,10) : OGGI;

const BASE = dominio(config.seo);

/* Quanto spesso cambia e quanto conta, per tipo di pagina. Il catalogo si
   muove di continuo, «chi siamo» quasi mai: dirlo evita che il crawler
   sprechi passaggi sulle pagine ferme. */
const REGOLE = {
  home:      ['weekly',  '1.0'],
  assistenza: ['monthly', '0.9'],
  verticale: ['monthly', '0.8'],
  collezione: ['weekly', '0.8'],
  shop:      ['weekly',  '0.9'],
  digital:   ['weekly',  '0.8'],
  business:  ['monthly', '0.8'],
  portfolio: ['monthly', '0.7'],
  faq:       ['monthly', '0.7'],
  quote:     ['monthly', '0.6'],
  about:     ['yearly',  '0.5'],
  product:   ['monthly', '0.6'],
  tool:      ['monthly', '0.7'],
};

/* Indirizzo pubblico di una pagina generata:
   'index.html' → '/', 'shop/index.html' → '/shop/', 'generatori.html' → '/generatori.html'
   (cartelle con la barra finale, come le serve GitHub Pages; i file senza) */
const indirizzo = file => {
  if(file === 'index.html') return BASE + '/';
  const dir = file.replace(/\/index\.html$/, '');
  return conBarra(BASE + '/' + dir);
};

/* lastmod stabile legato all'ultima revisione dei dati del sito.
   L'orario del filesystem cambia a ogni checkout GitHub Actions e non è una
   data editoriale affidabile. Se manca il file, la pagina viene scartata prima
   che questa funzione venga usata. */
const modificata = file => existsSync(join(ROOT,file)) ? DATA_LASTMOD : OGGI;

/* Il Lab genera pagine vere quanto le altre: se restassero fuori dalla
   sitemap esisterebbero sul disco e non verrebbero dichiarate a nessuno.
   L'elenco si chiede a lab.js, lo stesso che le genera, perché le due liste
   non possano divergere. */
const DLAB = {
  MATERIALI: JSON.parse(readFileSync(join(ROOT, 'data/materiali.json'), 'utf8')),
  TECNOLOGIE: JSON.parse(readFileSync(join(ROOT, 'data/tecnologie.json'), 'utf8')),
  MACCHINE: JSON.parse(readFileSync(join(ROOT, 'data/macchine.json'), 'utf8')),
  CORSI: JSON.parse(readFileSync(join(ROOT, 'data/corsi.json'), 'utf8')),
  CONFIG: config,
  PRODUCTS: prodotti
};
const CL = await import('../assets/js/collezioni.js');
const DCOLL = { P: prodotti, COLLEZIONI: JSON.parse(readFileSync(join(ROOT,'data/collezioni.json'),'utf8')) };
const pagine = [
  ...PRE.elenco({ prodotti, verticali: contenuti.VERTICALI || [] }),
  /* raccolte per occasione e per oggetto: le pagine che rispondono a
     «segnaposto matrimonio» o «targhe personalizzate» */
  ...CL.pubblicate(DCOLL).map(c => ({ file: 'collezioni/' + CL.rifDi(c) + '/index.html', pagina: 'collezione', id: c.id })),
  ...LAB.elencoPagine(DLAB).map(v => ({ file: v.file, pagina: 'lab', id: v.id })),
  /* Strumento autonomo: il Generator Studio è una pagina HTML indipendente,
     non una rotta SPA, quindi entra nella sitemap con il suo file reale. */
  { file: 'generatori.html', pagina: 'tool', id: 'generatori' },
  { file: 'print-cut.html', pagina: 'tool', id: 'print-cut' },
  { file: 'prova-incisione.html', pagina: 'tool', id: 'prova-incisione' },
  { file: 'litofania.html', pagina: 'tool', id: 'litofania' },
  /* pagina locale per chi cerca assistenza xTool a Palermo / in Sicilia */
  { file: 'assistenza-xtool-palermo/index.html', pagina: 'assistenza', id: 'assistenza-xtool' },
  /* pagina pilastro «Mondo xTool»: macchine, demo, corsi, assistenza (2026-11-28) */
  { file: 'xtool/index.html', pagina: 'assistenza', id: 'mondo-xtool' }
/* Forniture: in sitemap solo se l'interruttore dell'Admin è acceso */
].filter(v => v.file !== 'forniture/index.html' || (contenuti.FORNITURE && contenuti.FORNITURE.attivo === true));
const mancanti = [];
const righe = [];

for(const voce of pagine){
  if(!existsSync(join(ROOT, voce.file))){
    /* manca una pagina attesa: il prerender non è stato eseguito dopo
       l'ultima modifica ai dati */
    mancanti.push(voce.file);
    continue;
  }
  const [freq, pri] = REGOLE[voce.pagina] || ['monthly','0.5'];
  righe.push(` <url><loc>${indirizzo(voce.file)}</loc><lastmod>${modificata(voce.file)}</lastmod>` +
             `<changefreq>${freq}</changefreq><priority>${pri}</priority></url>`);
}

/* Le pagine filtrate del catalogo (/shop?cat=casa) restano fuori di proposito:
   GitHub Pages serve sempre lo stesso file per qualunque query, quindi
   dichiararle significherebbe presentare a Google tredici indirizzi diversi
   con contenuto identico. Il filtro è comodo per chi naviga, non una pagina. */

const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
             ...righe, '</urlset>', ''].join('\n');

/* Rete di sicurezza: se un indirizzo con il cancelletto rientrasse da qualche
   parte, la sitemap tornerebbe a dichiarare una pagina sola. Meglio fermare
   la build che pubblicarla rotta. */
const conCancelletto = righe.filter(r => /<loc>[^<]*#/.test(r));
if(conCancelletto.length){
  console.error(`\n  ✖ ${conCancelletto.length} indirizzi contengono '#': Google li collasserebbe sulla home.`);
  conCancelletto.slice(0,3).forEach(r => console.error('    ' + r.trim()));
  process.exit(1);
}

if(mancanti.length){
  console.error(`\n  ✖ ${mancanti.length} pagine attese ma non presenti sul disco.`);
  console.error('    Esegui prima: node scripts/prerender.mjs');
  mancanti.slice(0,5).forEach(f => console.error('    ' + f));
  process.exit(1);
}

if(SOLO_VERIFICA){
  const attuale = existsSync(join(ROOT,'sitemap.xml')) ? readFileSync(join(ROOT,'sitemap.xml'),'utf8') : '';
  if(attuale.trim() !== xml.trim()){
    console.error('\n  ✖ sitemap.xml non è allineata alle pagine generate.');
    console.error('    Esegui: node scripts/generate-sitemap.mjs');
    process.exit(1);
  }
  console.log(`✔ sitemap.xml allineata — ${righe.length} indirizzi, nessuno con '#'`);
} else {
  writeFileSync(join(ROOT,'sitemap.xml'), xml, 'utf8');
  const nProd = pagine.filter(v => v.pagina === 'product').length;
  console.log(`sitemap.xml — ${righe.length} indirizzi puliti (${nProd} prodotti, ${righe.length-nProd-1} pagine, 1 home)`);
}
