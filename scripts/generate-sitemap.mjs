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
import { dominio } from '../assets/js/indirizzo-vero.js';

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
/* stesso generatore dell'Admin (assets/js/sitemap-sito.js): le due sitemap
   non possono più divergere */
const SM = await import('../assets/js/sitemap-sito.js');

/* lastmod stabile legato all'ultima revisione dei dati del sito.
   L'orario del filesystem cambia a ogni checkout GitHub Actions e non è una
   data editoriale affidabile. */
const voci = SM.vociSitemap({
  prodotti,
  contenuti,
  collezioni: JSON.parse(readFileSync(join(ROOT,'data/collezioni.json'),'utf8')),
  lab: {
    MATERIALI: JSON.parse(readFileSync(join(ROOT, 'data/materiali.json'), 'utf8')),
    TECNOLOGIE: JSON.parse(readFileSync(join(ROOT, 'data/tecnologie.json'), 'utf8')),
    MACCHINE: JSON.parse(readFileSync(join(ROOT, 'data/macchine.json'), 'utf8')),
    CORSI: JSON.parse(readFileSync(join(ROOT, 'data/corsi.json'), 'utf8')),
    CONFIG: config,
  },
});
/* manca una pagina attesa sul disco: il prerender non è stato eseguito dopo
   l'ultima modifica ai dati */
const { xml, righe, mancanti } = SM.xmlSitemap(voci, { base: BASE, lastmod: DATA_LASTMOD, esiste: f => existsSync(join(ROOT, f)) });
const robots = SM.robotsTxt(BASE);

/* Le pagine filtrate del catalogo (/shop?cat=casa) restano fuori di proposito:
   GitHub Pages serve sempre lo stesso file per qualunque query, quindi
   dichiararle significherebbe presentare a Google tredici indirizzi diversi
   con contenuto identico. Il filtro è comodo per chi naviga, non una pagina. */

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
  const robotsAttuale = existsSync(join(ROOT,'robots.txt')) ? readFileSync(join(ROOT,'robots.txt'),'utf8') : '';
  if(robotsAttuale !== robots){
    console.error('\n  ✖ robots.txt non è quello generato (assets/js/sitemap-sito.js).');
    console.error('    Esegui: node scripts/generate-sitemap.mjs');
    process.exit(1);
  }
  console.log(`✔ sitemap.xml allineata — ${righe.length} indirizzi, nessuno con '#'`);
} else {
  writeFileSync(join(ROOT,'sitemap.xml'), xml, 'utf8');
  writeFileSync(join(ROOT,'robots.txt'), robots, 'utf8');
  /* llms.txt cita solo pagine della sitemap: si rigenera subito dopo, così
     non resta mai indietro di un passo (2026-11-30) */
  const { generaLlms } = await import('../assets/js/llms-sito.js');
  const J = f => JSON.parse(readFileSync(join(ROOT, f), 'utf8'));
  writeFileSync(join(ROOT, 'llms.txt'), generaLlms({
    cfg: config, mac: J('data/macchine.json'), cor: J('data/corsi.json'), collezioniJson: J('data/collezioni.json'),
    REC: existsSync(join(ROOT, 'data/recensioni-xtool.json')) ? J('data/recensioni-xtool.json') : {}, sitemap: xml,
  }), 'utf8');
  const nProd = voci.filter(v => v.pagina === 'product' && existsSync(join(ROOT, v.file))).length;
  console.log(`sitemap.xml — ${righe.length} indirizzi puliti (${nProd} prodotti, ${righe.length-nProd-1} pagine, 1 home)`);
}
