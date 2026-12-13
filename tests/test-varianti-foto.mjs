/* VARIANTI, DESCRIZIONE DELLE FOTO, DESCRIZIONE LEGGIBILE (2026-12-13)
   - ogni variante ha nome e prezzo; il prezzo del prodotto è quello della più economica;
   - ogni foto può avere la sua descrizione (alt) per Google e lettori di schermo;
   - la descrizione con «## titolo» e «- voce» diventa HTML sicuro;
   - i 9 prodotti nuovi sono completi (foto, varianti, SEO, categorie). */
import { readFileSync, existsSync } from 'fs';
import * as VAR from '../assets/js/varianti.js';
import { descHtml, descPiana } from '../assets/js/testo-ricco.js';
import { immagini } from '../assets/js/schema-engine.js';
import { corpoProdotto } from '../assets/js/prerender-engine.js';
import * as CM from '../assets/js/commerce.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const R = f => readFileSync(f, 'utf8');

console.log('\n=== Varianti: regole ===');
const p = { id: 1, price: 99, n: { it: 'Prova' }, opzioni: [
  { n: { it: 'A5' }, price: 30 }, { n: { it: 'A4', en: 'A4' }, price: 44, img: 'img/1-g1.webp' }, { n: { it: '' }, price: 10 }, { n: { it: 'Senza prezzo' }, price: 0 } ] };
t(VAR.varianti(p).length === 2, 'si tengono solo le varianti con nome e prezzo');
t(VAR.varianti(p)[0].n.en === 'A5', 'il nome inglese mancante prende quello italiano');
t(VAR.haVarianti(p) && VAR.haFascia(p), 'due varianti con prezzi diversi: scelta e «da €…»');
t(VAR.prezzoMin(p) === 30 && VAR.prezzoMax(p) === 44, 'prezzo minimo e massimo');
const q = JSON.parse(JSON.stringify(p)); const fatte = VAR.normalizza(q);
t(q.price === 30 && q.opzioni.length === 2 && fatte.length >= 2, 'normalizza: toglie le non valide e porta il prezzo alla più economica');
const r = { price: 5, opzioni: [{ n: { it: '' }, price: 0 }], opzioniEtichetta: { it: 'x' } }; VAR.normalizza(r);
t(r.opzioni === undefined && r.opzioniEtichetta === undefined && r.price === 5, 'nessuna variante valida: il prodotto torna a prezzo unico');
t(!VAR.haVarianti({ opzioni: [{ n: { it: 'Unica' }, price: 9 }] }), 'una sola variante non è una scelta');
t(VAR.etichetta({}, 'it') === 'Scegli la versione' && VAR.etichetta({ opzioniEtichetta: { it: 'Misura', en: 'Size' } }, 'en') === 'Size', 'titolo della scelta, con quello predefinito');

console.log('\n=== Descrizione delle foto ===');
const f = { n: { it: 'Lampada', en: 'Lamp' }, altFoto: { 'img/9.webp': { it: 'Lampada accesa', en: 'Lamp on' } } };
t(VAR.altFoto(f, 'img/9.webp?v=123', 'it') === 'Lampada accesa', 'la descrizione si trova anche con ?v= nell\'indirizzo');
t(VAR.altFoto(f, 'img/9.webp', 'en') === 'Lamp on', 'descrizione inglese');
t(VAR.altFoto(f, 'img/altra.webp', 'it') === 'Lampada', 'senza descrizione resta il nome del prodotto');
t(immagini({ ...f, id: 9, img: 'img/9.webp' }, { base: 'https://x.it', L: 'it' })[0].caption === 'Lampada accesa', 'Google: la didascalia dell\'immagine è la descrizione della foto');

console.log('\n=== Descrizione leggibile e sicura ===');
const h = descHtml('Intro\n\n## Come è fatta\n- uno **forte**\n- due\n\nFine <script>alert(1)</script>');
t(/<h3>Come è fatta<\/h3>/.test(h) && /<ul><li>uno <strong>forte<\/strong><\/li><li>due<\/li><\/ul>/.test(h), '«## titolo», «- voce» e «**grassetto**» diventano HTML');
t(!/<script/i.test(h) && /&lt;script&gt;/.test(h), 'l\'HTML scritto nella descrizione viene neutralizzato');
t(!/<img|<a /i.test(descHtml('<img src=x onerror=alert(1)> [link](javascript:x)')), 'niente immagini né link veri da una descrizione (restano testo)');
t(descPiana('## Titolo\n- voce **b**') === 'Titolo\n• voce b', 'versione senza segni per meta e dati');
const corpo = corpoProdotto({ n: { it: 'X' }, desc: { it: '## Uso\n- casa' }, price: 10, opzioni: [{ n: { it: 'S' }, price: 10 }, { n: { it: 'L' }, price: 20 }] }, { L: 'it' });
t(/<h3>Uso<\/h3>/.test(corpo) && /<li>S — /.test(corpo) && /<li>L — /.test(corpo), 'pagina statica: titoli, elenchi e varianti');

console.log('\n=== Sito e pannello collegati ===');
const PJ = R('assets/js/products.js'), DL = R('assets/js/data-loader.js'), A = R('admin.html'), U = R('assets/js/utils.js'), IX = R('index.html');
t(/VAR\.normalizza\(p\)/.test(DL), 'healData ripara le varianti (regola 8: il paracadute si rafforza, non si toglie)');
t(/data-cfgvar=/.test(PJ) && /cfg-var-btn/.test(PJ) && /const unit=\(\)=>\{const v=varianteScelta\(\)/.test(PJ), 'scheda: scelta della variante con il suo prezzo');
t(/VAR\.etichetta\(cur,L\)\+': '\+VAR\.nome\(vsc,L\)/.test(PJ), 'WhatsApp ed email riportano la variante scelta');
t(/const size=vs\?VAR\.nome\(vs,L\)/.test(PJ), 'carrello: la riga porta il nome della variante');
t(/haFascia\(x\)\)\?'<small class="price-da">'/.test(PJ), 'catalogo: «da €…» quando le varianti costano diverso');
t(/alt="\$\{esc\(VAR\.altFoto\(cur,src,L\)\)\}"/.test(PJ) && /altFoto\(x, src, L\)/.test(U), 'foto grande, miniature e catalogo usano la descrizione della foto');
t(/\$\('ppDesc'\)\.innerHTML=descHtml\(dt\)/.test(PJ) && /<div class="ppdesc" id="ppDesc"><\/div>/.test(IX), 'descrizione con titoli ed elenchi (contenitore div, non p)');
t(/id="ep_var"/.test(A) && /id="ep_varAdd"/.test(A) && /data-vprice/.test(A) && /data-vimg/.test(A), 'pannello: editor delle varianti (nome IT/EN, prezzo, foto)');
t(/id="ep_alt"/.test(A) && /data-altit/.test(A) && /data-alten/.test(A), 'pannello: descrizione di ogni foto IT/EN');
t(/\(S\.P\|\|\[\]\)\.forEach\(normVarianti\);\s*const ch=changedFiles\(\)/.test(A), 'pubblicando, le varianti vengono pulite e il prezzo allineato');
t(/variante senza nome o prezzo/.test(A) && /servono nome e prezzo/.test(A), 'pannello: avvisi su varianti incomplete');

t(CM.tipo({ id: 1, price: 9, opzioni: [{ n: { it: 'A' }, price: 9 }, { n: { it: 'B' }, price: 12 }] }) === 'physical', 'un prodotto con opzioni resta un oggetto fisico nel carrello (il campo «varianti» è dei materiali del Lab)');

console.log('\n=== I 9 prodotti nuovi ===');
const P = J('products'), C = J('content'), CATS = J('categories'), inv = new Set(J('immagini').file);
const nuovi = [119, 120, 121, 122, 123, 124, 125, 126, 127].map(id => P.find(x => x.id === id));
t(nuovi.every(Boolean), 'ci sono tutti e 9');
for (const x of nuovi.filter(Boolean)) {
  const c = CATS.find(k => k.id === x.cat);
  const okFoto = existsSync(x.img) && inv.has(x.img.slice(4)) && JSON.stringify(C.MV[x.img]) === '[400,800]' && existsSync(x.img.replace('.webp', '-400.webp')) && existsSync(x.img.replace('.webp', '-800.webp'));
  const okCat = c && x.sub >= 1 && x.sub <= c.sub.length && C.MAT_ART[x.mat];
  const okVar = VAR.haVarianti(x) && x.price === VAR.prezzoMin(x) && VAR.varianti(x).length === x.opzioni.length;
  const okSeo = x.n.it && x.n.en && x.desc.it && x.desc.en && x.seoTitolo && x.seoTitolo.length <= 70 && x.seoDescrizione && x.seoDescrizione.length <= 160 && (x.keywords || []).length >= 6;
  const okAlt = x.altFoto && x.altFoto[x.img] && x.altFoto[x.img].it && x.altFoto[x.img].en;
  t(okFoto && okCat && okVar && okSeo && okAlt && !x.hidden, `#${x.id} ${x.n.it.slice(0, 44)}…: foto+varianti 400/800, categoria, varianti, SEO, descrizione foto`);
}
t(C.MAT_ART.Ardesia && C.MATN.Ardesia && C.MATN.Ardesia.en === 'Slate', 'materiale nuovo «Ardesia» (Slate)');
t(Object.keys(C.MAT_ART).pop() === 'File', '«File» resta l\'ultimo materiale');
const b2b = CATS.find(k => k.id === 'b2b');
t(b2b.sub[7] && b2b.sub[7].it === 'Menu e accessori per locali' && b2b.sub[3].it === 'QR menu', 'B2B: sottocategoria nuova in fondo, le altre non cambiano numero');

console.log(`\n=========== VARIANTI E FOTO: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
