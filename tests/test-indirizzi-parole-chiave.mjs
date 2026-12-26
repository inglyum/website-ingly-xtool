/* Indirizzi con le parole chiave (regola del titolare, 2026-12-26):
   schede prodotto /product/<id>-<parole>/, vecchi /product/<id>/ come rimando,
   nessuna pagina della sitemap con un indirizzo senza parole. */
import { readFileSync, readdirSync, existsSync } from 'fs';
import { slugProdotto, segmentoProdotto, urlProdotto, percorsoProdotto, idDaSegmento } from '../assets/js/indirizzo-prodotto.js';

let ok = 0, ko = 0;
const t = (n, c, extra) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n + (extra ? ' → ' + extra : '')); } };

/* il modulo */
t('parole dal nome, senza accenti né parole vuote', slugProdotto({ id: 1, n: { it: 'Dima sottobicchiere in ardesia tondo 102 mm per xTool F1/F2' } }) === 'dima-sottobicchiere-ardesia-tondo-102-mm-xtool-f1-f2');
t('accenti e simboli', slugProdotto({ id: 1, n: { it: 'Città è Perché – Ø 90 mm' } }) === 'citta-perche-90-mm');
t('la parte dopo «|» non entra', slugProdotto({ id: 1, n: { it: 'Targa nome | Regalo compleanno' } }) === 'targa-nome');
t('al massimo 60 caratteri, parole intere', slugProdotto({ id: 1, n: { it: 'parola '.repeat(30) } }).length <= 60 && !/-$/.test(slugProdotto({ id: 1, n: { it: 'parola '.repeat(30) } })));
t('indirizzo e file', urlProdotto({ id: 7, n: { it: 'Cake topper matrimonio' } }, 'https://x.it/') === 'https://x.it/product/7-cake-topper-matrimonio/' && percorsoProdotto({ id: 7, n: { it: 'Cake topper matrimonio' } }) === 'product/7-cake-topper-matrimonio/index.html');
t('senza nome resta il numero', segmentoProdotto({ id: 9, n: {} }) === '9' && segmentoProdotto(9) === '9');
t('il numero si legge da ogni forma', idDaSegmento('7') === '7' && idDaSegmento('7-cake-topper') === '7' && idDaSegmento('vecchio') === null && idDaSegmento('7-<x>') === null);

/* il sito */
const loc = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const prod = loc.filter(u => u.includes('/product/'));
t('ogni scheda nella sitemap ha le parole chiave', prod.length > 0 && prod.every(u => /\/product\/\d+-[a-z0-9]+(-[a-z0-9]+)*\/$/.test(u)), prod.find(u => !/\/product\/\d+-/.test(u)));
t('nessun indirizzo della sitemap fatto solo di numeri', loc.every(u => new URL(u).pathname.split('/').filter(Boolean).every(s => /[a-z]/.test(s))));
const dirs = existsSync('product') ? readdirSync('product') : [];
for (const u of prod) {
  const seg = new URL(u).pathname.split('/')[2], id = idDaSegmento(seg);
  const vecchio = 'product/' + id + '/index.html';
  t('rimando dal vecchio /product/' + id + '/', existsSync(vecchio) && /noindex/.test(readFileSync(vecchio, 'utf8')) && readFileSync(vecchio, 'utf8').includes('href="' + u + '"'));
  const vero = readFileSync('product/' + seg + '/index.html', 'utf8');
  t('scheda ' + seg + ': canonical = indirizzo della sitemap', vero.includes('<link rel="canonical" href="' + u + '"'));
}
t('nessuna cartella prodotto con un nome strano', dirs.every(d => /^\d+(-[a-z0-9-]+)?$/.test(d)));

/* nessuno costruisce più l'indirizzo a mano */
const src = ['assets/js/prerender-engine.js', 'assets/js/prerender-sito.js', 'assets/js/seo.js', 'assets/js/schema-engine.js', 'assets/js/lab.js', 'assets/js/stampa3d.js', 'assets/js/verticali.js', 'assets/js/ricerca.js', 'assets/js/navigation.js', 'assets/js/social.js', 'assets/js/products.js', 'assets/js/admin/mappa-immagini-dati.js'];
t('indirizzi prodotto solo da indirizzo-prodotto.js', src.every(f => !/['"`]\/?product\/['"`]\s*\+\s*\w+\.id|\/product\/\$\{\s*\w+\.id\s*\}|product\?id=\$\{/.test(readFileSync(f, 'utf8'))),
  src.find(f => /['"`]\/?product\/['"`]\s*\+\s*\w+\.id|\/product\/\$\{\s*\w+\.id\s*\}|product\?id=\$\{/.test(readFileSync(f, 'utf8'))));
t('il router riconosce /product/<id>-<parole>/', /idDaSegmento\(seg\[1\]\)/.test(readFileSync('assets/js/navigation.js', 'utf8')));

console.log(`indirizzi-parole-chiave: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
