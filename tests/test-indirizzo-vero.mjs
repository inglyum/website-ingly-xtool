/* Indirizzo vero (Search Console, 29/11/2026): GitHub Pages serve il sito su
   https://inglydesign.it (CNAME, senza www) e le cartelle con la barra finale.
   Canonical, sitemap, dati strutturati e llms.txt devono dichiarare QUELLA
   forma, non un indirizzo che rimanda altrove (www → senza www, /shop → /shop/). */
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';
import { DOMINIO, dominio, conBarra, normalizzaLink } from '../assets/js/indirizzo-vero.js';
let ok = 0, ko = 0;
const t = (c, m, d = '') => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m + (d ? ' — ' + d : '')); } };

const cname = readFileSync('CNAME', 'utf8').trim();
t(DOMINIO === 'https://' + cname, 'il dominio dichiarato è quello del CNAME', cname);
t(dominio(JSON.parse(readFileSync('data/config.json', 'utf8')).seo) === DOMINIO, 'config.seo.dominio è il dominio vero');
t(dominio({ dominio: 'https://www.inglydesign.it/' }) === DOMINIO, 'un dominio con www salvato dall’Admin viene corretto');
t(conBarra('https://inglydesign.it/shop') === 'https://inglydesign.it/shop/', 'pagina: barra finale');
t(conBarra('https://inglydesign.it/shop?lang=en') === 'https://inglydesign.it/shop/?lang=en', 'barra prima della query');
t(conBarra('https://inglydesign.it/generatori.html') === 'https://inglydesign.it/generatori.html', 'file: niente barra');
t(normalizzaLink('"https://www.inglydesign.it/collezioni/natale"') === '"https://inglydesign.it/collezioni/natale/"', 'normalizza www e barra insieme');
t(normalizzaLink('https://www.inglydesign.it.altro.com/x') === 'https://www.inglydesign.it.altro.com/x', 'non tocca domini diversi');

const pagine = [];
const giro = d => { for (const f of readdirSync(d)) { if (/^(node_modules|dist|artifacts|\.git|tests|docs)$/.test(f)) continue; const p = join(d, f); const s = statSync(p); if (s.isDirectory()) giro(p); else if (f.endsWith('.html')) pagine.push(p); } };
giro('.');
const conWww = pagine.filter(p => readFileSync(p, 'utf8').includes('www.inglydesign.it'));
t(!conWww.length, 'nessuna pagina pubblicata cita www.inglydesign.it', conWww.slice(0, 3).join(', '));
const canonSbagliati = pagine.map(p => [p, (readFileSync(p, 'utf8').match(/<link rel="canonical" href="([^"]*)"/) || [])[1]])
  .filter(([, c]) => c && c !== conBarra(c.replace(/^https?:\/\/www\./, 'https://')));
t(!canonSbagliati.length, 'ogni canonical è nella forma vera (' + pagine.length + ' pagine)', canonSbagliati.slice(0, 3).map(x => x.join(' → ')).join(', '));

const loc = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
t(loc.length > 50 && loc.every(u => u.startsWith(DOMINIO + '/') && u === conBarra(u)), 'sitemap: ' + loc.length + ' indirizzi, tutti nella forma vera', loc.filter(u => u !== conBarra(u) || !u.startsWith(DOMINIO)).slice(0, 3).join(', '));
t(/Sitemap: https:\/\/inglydesign\.it\/sitemap\.xml/.test(readFileSync('robots.txt', 'utf8')), 'robots.txt indica la sitemap sul dominio vero');
const L = existsSync('llms.txt') ? readFileSync('llms.txt', 'utf8') : '';
t(L && !L.includes('www.inglydesign') && !/inglydesign\.it\/[a-z0-9/-]*[a-z0-9]\)/.test(L), 'llms.txt: link senza www e con la barra finale');
const seo = readFileSync('assets/js/seo.js', 'utf8');
t(/conBarra\(page==='home'/.test(seo) && /normalizzaLink\(JSON\.stringify/.test(seo), 'nel browser: canonical e dati strutturati nella forma vera');

console.log(`\n=========== INDIRIZZO VERO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
