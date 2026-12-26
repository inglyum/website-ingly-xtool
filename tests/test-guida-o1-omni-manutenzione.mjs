/* Test della guida «xTool O1 Omni: manutenzione e SmartCycle 2.0» (xtool-o1-omni/manutenzione/):
   pagina aggiornata, si legge e non si scarica (pagine con watermark), testo vero
   per motori e assistenti AI, fonti ufficiali xTool, dati strutturati, collegamenti. */
import { readFileSync, existsSync, statSync } from 'fs';
import { execFileSync } from 'child_process';
import { CAPITOLI, FAQ, CHECKLIST, FONTI, PAGINE, FILE } from '../scripts/guida-o1-omni-manutenzione.mjs';

let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n); } };

let aggiornata = true;
try { execFileSync(process.execPath, ['scripts/guida-o1-omni-manutenzione.mjs', '--verifica'], { stdio: 'pipe' }); } catch (e) { aggiornata = false; }
t('pagina generata e aggiornata (node scripts/guida-o1-omni-manutenzione.mjs)', aggiornata);
const h = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';

/* si legge, non si scarica */
t('10 pagine con watermark, immagini WEBP presenti', PAGINE.length === 10 && PAGINE.every(p => existsSync(p) && statSync(p).size > 20000 && readFileSync(p).subarray(8, 12).toString() === 'WEBP'));
t('sezione «Sfoglia la guida» con tutte le pagine e testo alternativo', /id="sfoglia"/.test(h) && PAGINE.every((p, i) => h.includes(`src="${p}" alt="Guida manutenzione xTool O1 Omni INGLY DESIGN, pagina ${i + 1} di 10"`)));
t('nessun download: niente PDF, niente link alle pagine', !/\.pdf"/i.test(h) && !/ download[\s>]/.test(h) && !PAGINE.some(p => h.includes('href="' + p)));

/* contenuti dell'articolo */
t('8 capitoli con titolo, introduzione, voci, nota e riferimenti', CAPITOLI.length === 8 && CAPITOLI.every(c => c.h2 && c.lead && c.voci.length >= 3 && c.nota.length === 2 && c.rif && h.includes(`id="${c.id}"`)));
t('fatti chiave: SmartCycle 2.0, 30/25 °C, 20–30 °C, 50–80%, 14 giorni', ['SmartCycle 2.0', '30 °C', '25 °C', '20–30 °C', '50–80%', '14 giorni', 'Vacation Mode', 'Nozzle check'].every(x => h.includes(x)));
t('cautele: non è manutenzione zero, non è una prova fisica', /Non è manutenzione zero/.test(h) && /non costituiscono una prova fisica/.test(h));
t('6 domande frequenti e 6 voci di checklist', FAQ.length === 6 && CHECKLIST.length === 6 && CHECKLIST.every(x => h.includes(x)));
t('13 fonti ufficiali xTool (A–M), tutte su xtool.com', FONTI.length === 13 && FONTI.every(([u]) => /^https:\/\/(www|support)\.xtool\.com\//.test(u)) && /id="fonte-M"/.test(h));
t('i riferimenti dei capitoli puntano alle fonti', /href="xtool-o1-omni\/manutenzione\/#fonte-A"/.test(h));
t('link esterni in nuova scheda, sicuri', (h.match(/href="https:\/\/(www|support)\.xtool\.com[^"]*"/g) || []).length >= 13 && !/target="_blank"(?![^>]*noopener)/.test(h));
t('niente prezzi', !/[€$]\s?\d|\d\s?€/.test(h));
t('niente script esterni né contenuti inline pesanti', !/<script[^>]+src=/.test(h) && !/data:image/.test(h));

/* SEO e AI */
t('title e description', /<title>xTool O1 Omni: manutenzione, SmartCycle 2\.0[^<]*<\/title>/.test(h) && ((h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').length <= 170);
t('canonical e og:image esistente', h.includes('<link rel="canonical" href="https://inglydesign.it/xtool-o1-omni/manutenzione/">') && h.includes('og:image" content="https://inglydesign.it/img/guida-o1-omni-manutenzione/pagina-1.webp"'));
t('una sola h1', (h.match(/<h1[\s>]/g) || []).length === 1);
t('risposta «In breve» e sintesi in inglese', /id="in-breve"/.test(h) && /<section class="go-en" lang="en"/.test(h));
const ld = JSON.parse((h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s) || [])[1] || '{}');
const g = ld['@graph'] || [], tipi = g.map(x => x['@type']);
t('dati strutturati: articolo, procedura, FAQ, percorso', ['TechArticle', 'HowTo', 'FAQPage', 'BreadcrumbList'].every(x => tipi.includes(x)));
const art = g.find(x => x['@type'] === 'TechArticle') || {};
t('articolo: autore, data, fonti citate', art.author && art.author.name === 'Giuseppe Inglima' && art.dateModified && (art.citation || []).length === 13);
const faqLd = g.find(x => x['@type'] === 'FAQPage');
t('FAQ: stesse domande nella pagina e nei dati', faqLd && faqLd.mainEntity.length === FAQ.length && FAQ.every(([q]) => h.includes(q)));
t('nessun «Product» nei dati strutturati', !JSON.stringify(ld).includes('"Product"'));

/* collegamenti */
t('nel build', /scripts\/guida-o1-omni-manutenzione\.mjs/.test(readFileSync('scripts/build.mjs', 'utf8')));
t('nella sitemap', readFileSync('sitemap.xml', 'utf8').includes('https://inglydesign.it/xtool-o1-omni/manutenzione/'));
t('in llms.txt', readFileSync('llms.txt', 'utf8').includes('/xtool-o1-omni/manutenzione/'));
t('dalla guida O1 Omni', readFileSync('xtool-o1-omni/index.html', 'utf8').includes('href="xtool-o1-omni/manutenzione/"'));
t('dal Mondo xTool', /href="[^"]*xtool-o1-omni\/manutenzione\/"/.test(readFileSync('xtool/index.html', 'utf8')));
t('demo e WhatsApp per farsi contattare', /support\.xtool\.com\/demo-room/.test(h) && /wa\.me\/\d+\?text=/.test(h));

/* guida interattiva: link cliccabili sulle pagine + lettore a schermo intero */
const hot = [...h.matchAll(/<a class="go-hot" href="([^"]+)"/g)].map(m => m[1]);
t('pagine interattive: 26 link sulle pagine', hot.length === 26);
t('ogni fonte A–M cliccabile sulla pagina 10', FONTI.every(([u]) => hot.includes(u.replace(/&/g, '&amp;'))));
t('«Riferimenti» delle pagine 2–9 portano alle fonti', hot.filter(u => u.endsWith('#fonti')).length === 9 && /data-pagina="10"/.test(h));
t('link esterni in nuova scheda, sicuri', [...h.matchAll(/<a class="go-hot" href="https[^>]+>/g)].every(m => /target="_blank"/.test(m[0]) && /rel="noopener noreferrer"/.test(m[0])));
t('ogni link ha un nome leggibile', [...h.matchAll(/<a class="go-hot"[^>]+>/g)].every(m => /aria-label="[^"]{6,}"/.test(m[0])));
t('lettore a schermo intero (frecce, Esc, dito)', /<dialog class="go-let"/.test(h) && /showModal/.test(h) && /ArrowRight/.test(h) && /touchend/.test(h) && (h.match(/data-apri="/g) || []).length === 10);

console.log(`guida-o1-omni-manutenzione: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
