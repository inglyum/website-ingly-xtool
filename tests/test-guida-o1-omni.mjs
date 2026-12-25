/* Test della guida «xTool O1 Omni: le 3 versioni a confronto» (xtool-o1-omni/):
   pagina aggiornata, contenuti del PDF, download veri, dati strutturati,
   collegamenti (Mondo xTool, menu, scheda macchina, Stampa UV, sitemap, llms),
   O1 Omni in primo piano. */
import { readFileSync, existsSync, statSync } from 'fs';
import { execFileSync } from 'child_process';
import { VERSIONI, CONFRONTO, FAQ, TEST, PDF, ZIP, FILE } from '../scripts/guida-o1-omni.mjs';
import * as IA from '../assets/js/nav-ia.js';
import * as LAB from '../assets/js/lab.js';

let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n); } };
const J = f => JSON.parse(readFileSync(f, 'utf8'));

let aggiornata = true;
try { execFileSync(process.execPath, ['scripts/guida-o1-omni.mjs', '--verifica'], { stdio: 'pipe' }); } catch (e) { aggiornata = false; }
t('pagina generata e aggiornata (node scripts/guida-o1-omni.mjs)', aggiornata);
const h = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';

/* download */
t('PDF della guida presente (8 pagine, > 500 KB)', existsSync(PDF) && statSync(PDF).size > 500000 && /%PDF-/.test(readFileSync(PDF).subarray(0, 8).toString()));
t('PDF con titolo leggibile dai motori', /\/Title \(xTool O1 Omni\\072 guida alle 3 versioni/.test(readFileSync(PDF, "latin1")));
t('ZIP del kit di test presente', existsSync(ZIP) && readFileSync(ZIP).subarray(0, 2).toString() === 'PK');
t('link di download con attributo download', (h.match(new RegExp('href="' + PDF.replace(/\./g, '\\.') + '" download', 'g')) || []).length >= 2 && (h.match(new RegExp('href="' + ZIP.replace(/\./g, '\\.') + '" download', 'g')) || []).length >= 3);
t('dimensione dei file mostrata', /\d,\d MB · gratis/.test(h));

/* contenuti del PDF */
t('3 versioni: Single UV, Dual-Head UV, UV + DT Fabric', VERSIONI.map(v => v.n).join('|') === 'Single UV|Dual-Head UV|UV + DT Fabric' && VERSIONI.every(v => h.includes('O1 Omni ' + v.n.replace('&', '&amp;'))));
t('tabella di confronto con 9 righe e 3 colonne', CONFRONTO.length === 9 && CONFRONTO.every(r => r.length === 4) && /<table class="go-tab">/.test(h));
t('solo la Fabric fa DTG e DTF; solo la Dual i fluorescenti', CONFRONTO.find(r => /^DTG/.test(r[0])).slice(1).join() === 'No,No,Sì' && CONFRONTO.find(r => /fluorescenti/.test(r[0])).slice(1).join() === 'No,Sì,No');
t('avviso: niente upgrade da UV a Fabric', /Non acquistare una versione UV contando su un futuro upgrade/.test(h));
t('specifiche comuni: 720 × 1440 dpi, 330 × 420 mm, 7 mm, ± 0,2 mm', ['720 × 1440 dpi', '330 × 420 mm', '7 mm', '± 0,2 mm', 'Smart Cycle 2.0'].every(x => h.includes(x)));
t('4 tecnologie: UV, UV DTF, DTG, DTF', ['UV DTF', 'DTG', 'DTF'].every(x => h.includes('<span class="go-num">' + x + '</span>')));
t('niente prezzi inventati', !/[€$]\s?\d|\d\s?€/.test(h));
t('fonti citate con la cautela del PDF', /Samcraft/.test(h) && /non sono verificate indipendentemente/.test(h) && /support\.xtool\.com\/article\/3084/.test(h));
t('kit: 7 test con livelli colore/bianco/vernice a 600 dpi', TEST.length === 7 && /85 × 85 mm a 600 dpi/.test(h) && /class="go-test"/.test(h));
t('i file del kit esistono come immagini di anteprima', existsSync('img/kit-test-stampante-uv.webp') && existsSync('img/guida-xtool-o1-omni.webp'));

/* SEO e AI */
t('title con xTool O1 Omni e «3 versioni»', /<title>xTool O1 Omni: differenze tra le 3 versioni[^<]*<\/title>/.test(h));
const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
t('description cita Omni O1 e il download (max 170 caratteri)', /Omni O1/.test(desc) && /gratis/.test(desc) && desc.length <= 170);
t('canonical e og:image esistente', /<link rel="canonical" href="https:\/\/inglydesign\.it\/xtool-o1-omni\/">/.test(h) && /og:image" content="https:\/\/inglydesign\.it\/img\/guida-xtool-o1-omni\.webp"/.test(h));
t('una sola h1', (h.match(/<h1[\s>]/g) || []).length === 1);
t('risposta «In breve» per gli assistenti AI', /id="in-breve"/.test(h) && /detta anche Omni O1/.test(h));
t('sintesi in inglese', /<section class="go-en" lang="en"/.test(h) && /UV editions cannot be upgraded to Fabric/.test(h));
const ld = JSON.parse((h.match(/<script type="application\/ld\+json">(.*?)<\/script>/s) || [])[1] || '{}');
const tipi = (ld['@graph'] || []).map(x => x['@type']);
t('dati strutturati: articolo, procedura, FAQ, percorso', ['TechArticle', 'HowTo', 'FAQPage', 'BreadcrumbList'].every(x => tipi.includes(x)));
const art = (ld['@graph'] || []).find(x => x['@type'] === 'TechArticle') || {};
t('articolo: autore, data, file scaricabili', art.author && art.author.name === 'Giuseppe Inglima' && art.dateModified && (art.associatedMedia || []).length === 2 && art.associatedMedia.every(m => m.contentUrl && m.isAccessibleForFree));
t('nessun «Product» senza prezzo nei dati strutturati', !JSON.stringify(ld).includes('"Product"'));
const faqLd = (ld['@graph'] || []).find(x => x['@type'] === 'FAQPage');
t('FAQ: stesse domande nella pagina e nei dati', faqLd && faqLd.mainEntity.length === FAQ.length && FAQ.every(([q]) => h.includes(q.replace(/’/g, '’'))));
t('FAQ copre le ricerche principali', ['Single UV o la Dual UV', 'magliette', 'passare a Fabric', 'Omni O1, O1 Omni', 'Quanto costa', 'file di prova'].every(k => FAQ.some(([q]) => q.includes(k))));

/* collegamenti */
t('nel build', /scripts\/guida-o1-omni\.mjs/.test(readFileSync('scripts/build.mjs', 'utf8')));
t('nella sitemap', readFileSync('assets/js/sitemap-sito.js', 'utf8').includes("file: 'xtool-o1-omni/index.html'") && readFileSync('sitemap.xml', 'utf8').includes('https://inglydesign.it/xtool-o1-omni/'));
const llms = readFileSync('llms.txt', 'utf8');
t('in llms.txt con i fatti chiave e i download', llms.includes('/xtool-o1-omni/') && llms.includes('/download/guida-xtool-o1-omni-ingly-design.pdf') && llms.includes('/download/ingly-uv-test-kit-stampante-uv.zip') && /Le versioni UV non si possono aggiornare a Fabric/.test(llms));
const mondo = readFileSync('xtool/index.html', 'utf8');
t('Mondo xTool: O1 Omni in primo piano, prima delle altre sezioni', /class="mx-primo"/.test(mondo) && mondo.indexOf('class="mx-primo"') < mondo.indexOf('Il tuo host xTool a Palermo') && /href="xtool-o1-omni\/"/.test(mondo));
const mac = J('data/macchine.json'), o1 = mac.catalogo.find(m => m.id === 'o1-uv');
const inLab = mac.catalogo.filter(m => m.inOfficina && m.stato !== 'archiviato').sort((a, b) => ((a.demo && a.demo.ordine) || 99) - ((b.demo && b.demo.ordine) || 99));
t('O1 Omni prima macchina del laboratorio (demo e Mondo xTool)', inLab[0].id === 'o1-uv' && mondo.indexOf('macchine/o1-uv') < mondo.indexOf('macchine/m2'));
t('scheda O1 Omni: riquadro della guida', LAB.guidaDi(o1) && /class="lab-guida"/.test(LAB.corpoMacchina({ MACCHINE: mac }, o1, { L: 'it', base: 'https://inglydesign.it' })) && /href="https:\/\/inglydesign\.it\/xtool-o1-omni\/"/.test(LAB.htmlGuida(o1, 'it', 'https://inglydesign.it/xtool-o1-omni/')));
t('guida solo verso pagine interne', !LAB.guidaDi({ guida: { href: 'https://evil.example/', titolo: { it: 'x' } } }) && !LAB.guidaDi({ guida: { href: 'javascript:alert(1)/', titolo: { it: 'x' } } }));
t('scheda O1 Omni statica: link alla guida', /href="https:\/\/inglydesign\.it\/xtool-o1-omni\/"/.test(readFileSync('macchine/o1-uv/index.html', 'utf8')));
t('Stampa UV statica: link alla guida', /href="https:\/\/inglydesign\.it\/xtool-o1-omni\/"/.test(readFileSync('tecnologie/uv/index.html', 'utf8')));
const D = { CATS: J('data/categories.json'), P: J('data/products.json'), CONFIG: J('data/config.json') };
const pan = IA.pannello('mondo', Object.assign({ L: 'it' }, D));
t('menu Mondo xTool: in evidenza la guida O1 Omni con foto', pan.evidenza && /xtool-o1-omni\/$/.test(pan.evidenza.cta.href) && pan.evidenza.img === 'img/xtool-o1-uv.webp' && /O1 Omni/.test(pan.evidenza.titolo));
t('menu Mondo xTool: voce «Guida xTool O1 Omni»', pan.colonne[0].voci.some(v => /O1 Omni/.test(v.n) && /xtool-o1-omni\/$/.test(v.href)));
t('dime per la O1 Omni: filtro macchina dello Shop', /shop\?cat=accessori-xtool&amp;mx=omni-o1/.test(h) && J('data/categories.json').find(c => c.id === 'accessori-xtool').macchine.some(m => m.id === 'omni-o1'));

console.log(`guida-o1-omni: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
