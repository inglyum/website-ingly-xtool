/* Sitemap, robots.txt e llms.txt (2026-11-30): l'Admin, a ogni «Pubblica»,
   li riscriveva con una sua copia della logica rimasta indietro (indirizzi
   senza barra, niente motori AI, tre pagine mancanti). Ora build e Admin
   usano gli stessi generatori: qui si controlla che il risultato sia
   identico ai file pubblicati e che l'Admin non abbia più la vecchia copia. */
import { readFileSync } from 'fs';
import * as SM from '../assets/js/sitemap-sito.js';
import { generaLlms } from '../assets/js/llms-sito.js';
import { applicaCatalogo } from '../assets/js/catalogo-stato.js';
let ok = 0, ko = 0;
const t = (c, m, d = '') => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m + (d ? ' — ' + d : '')); } };
const J = f => JSON.parse(readFileSync(f, 'utf8'));

const cfg = J('data/config.json'), C = J('data/content.json');
const P = J('data/products.json');
applicaCatalogo({ CONFIG: JSON.parse(JSON.stringify(cfg)), CATS: J('data/categories.json'), P, MV: C.MV });
const base = SM.base(cfg.seo);
const sitemap = readFileSync('sitemap.xml', 'utf8');
const lastmod = (sitemap.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1];
const voci = SM.vociSitemap({ prodotti: P, contenuti: C, collezioni: J('data/collezioni.json'),
  lab: { MATERIALI: J('data/materiali.json'), TECNOLOGIE: J('data/tecnologie.json'), MACCHINE: J('data/macchine.json'), CORSI: J('data/corsi.json'), CONFIG: cfg } });
const { xml } = SM.xmlSitemap(voci, { base, lastmod });
t(xml === sitemap, 'la sitemap dell\'Admin è identica a quella della build (' + voci.length + ' pagine)');
for (const f of ['xtool/index.html', 'litofania.html', 'prova-incisione.html', 'prova-cover.html', 'assistenza-xtool-palermo/index.html'])
  t(voci.some(v => v.file === f), 'in sitemap anche ' + f);
t(SM.robotsTxt(base) === readFileSync('robots.txt', 'utf8'), 'robots.txt dell\'Admin identico a quello pubblicato');
t(SM.CRAWLER_AI.every(n => readFileSync('robots.txt', 'utf8').includes('User-agent: ' + n + '\n')), 'robots.txt apre a tutti i motori AI');
const llms = generaLlms({ cfg, mac: J('data/macchine.json'), cor: J('data/corsi.json'), collezioniJson: J('data/collezioni.json'), REC: J('data/recensioni-xtool.json'), sitemap });
t(llms === readFileSync('llms.txt', 'utf8'), 'llms.txt dell\'Admin identico a quello pubblicato');

const A = readFileSync('admin.html', 'utf8');
t(/import\('\.\/assets\/js\/sitemap-sito\.js'\)/.test(A) && /SM\.vociSitemap\(/.test(A) && /SM\.robotsTxt\(base\)/.test(A), 'l\'Admin usa il generatore condiviso');
t(/files\['llms\.txt'\]/.test(A) && /import\('\.\/assets\/js\/llms-sito\.js'\)/.test(A), 'l\'Admin rigenera anche llms.txt');
t(!A.includes("'User-agent: *\\nAllow: /\\nDisallow: /admin.html\\n\\nSitemap: '+dom"), 'tolta la vecchia copia di robots.txt');
t(!/PRE_SITEMAP|sitemapRules/.test(A), 'tolta la vecchia copia della sitemap');
for (const f of ['assets/js/sitemap-sito.js', 'assets/js/llms-sito.js'])
  t(!/from ['"](fs|path|node:)/.test(readFileSync(f, 'utf8')), f + ' funziona anche nel browser (niente moduli di Node)');

console.log(`\n=========== SITEMAP CONDIVISA: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
