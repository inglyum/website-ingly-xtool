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

console.log('\n=== Seconda scelta (es. materiale) ===');
{
  const q2 = { price: 24, opzioni: [{ n: { it: 'S' }, price: 24 }, { n: { it: 'M' }, price: 49 }],
    opzioni2: { etichetta: { it: 'Materiale' }, valori: [{ n: { it: 'Plexi' }, extra: 0 }, { n: { it: 'Legno' }, extra: 5 }, { n: { it: '' }, extra: 1 }] } };
  t(VAR.secondo(q2).valori.length === 2 && VAR.etichetta2(q2, 'en') === 'Materiale', 'si tengono solo i valori con nome; titolo inglese di riserva');
  t(VAR.prezzoDi(q2, 1, 1) === 54 && VAR.prezzoDi(q2, 0, 0) === 24, 'prezzo = variante + sovrapprezzo del valore scelto');
  t(VAR.prezzoMin(q2) === 24 && VAR.prezzoMax(q2) === 54 && VAR.haFascia(q2), 'minimo, massimo e «da €…»');
  t(VAR.haScelte({ price: 9, opzioni2: { valori: [{ n: { it: 'A' } }, { n: { it: 'B' } }] } }), 'anche senza varianti, la seconda scelta è una scelta');
  const r2 = { price: 24, opzioni2: { valori: [{ n: { it: 'A' } }] } }; VAR.normalizza(r2);
  t(r2.opzioni2 === undefined, 'un solo valore non è una scelta: viene tolto');
  const PJ2 = R('assets/js/products.js'), A3 = R('admin.html');
  t(/data-cfgvar2=/.test(PJ2) || /'data-cfgvar2'/.test(PJ2), 'scheda: pulsanti della seconda scelta');
  t(/VAR\.etichetta2\(cur,L\)\+': '\+VAR\.nome\(vsc2,L\)/.test(PJ2), 'WhatsApp ed email riportano anche il materiale');
  t(/id="ep_var2"/.test(A3) && /data-v2extra/.test(A3) && /id="ep_var2Add"/.test(A3) && /p\.opzioni2=\{etichetta/.test(A3), 'pannello: editor della seconda scelta con sovrapprezzo');
  const q = J('products').find(x => x.id === 128);
  t(q && VAR.secondo(q) && VAR.secondo(q).valori.map(v => v.n.it).join('|') === 'Plexiglass stampato a colori|PLA stampato in 3D|Legno inciso al laser' && VAR.prezzoDi(q, 2, 2) === 79 && q.price === 24,
    'quadro #128: formato × materiale, prezzi 24/49/79 uguali per ogni materiale');
}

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
t(/'data-cfgvar'/.test(PJ) && /\[data-cfgvar\]/.test(PJ) && /cfg-var-btn/.test(PJ) && /const unit=\(\)=>\{if\(varianteScelta\(\)\|\|secondaScelta\(\)\)return VAR\.prezzoDi/.test(PJ), 'scheda: scelta della variante con il suo prezzo');
t(/VAR\.etichetta\(cur,L\)\+': '\+VAR\.nome\(vsc,L\)/.test(PJ), 'WhatsApp ed email riportano la variante scelta');
t(/const size=\(vs\|\|vs2\)\?\[vs&&VAR\.nome\(vs,L\)\+\(pezziScelti\(\)>1\?' \('\+nomiBundle\(\)\+'\)':''\),vs2&&VAR\.nome\(vs2,L\)\]/.test(PJ), 'carrello: la riga porta il nome della variante');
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


console.log('\n=== Pannello e sito sincronizzati ===');
{
  const A2 = R('admin.html');
  const pezzo = nome => { const i = A2.indexOf('function ' + nome + '('); if (i < 0) return ''; let d = 0, j = A2.indexOf('{', i);
    for (let k = j; k < A2.length; k++) { if (A2[k] === '{') d++; else if (A2[k] === '}') { d--; if (!d) return A2.slice(i, k + 1); } } return ''; };
  const src = ['_piatto', '_conId', 'unisciPerId', 'unisci3', 'aggiungiNovitaSito'].map(pezzo).join('\n');
  const F = new Function(src + '; return {unisci3, aggiungiNovitaSito};')();
  const base = [{ id: 1, n: 'a' }, { id: 2, n: 'b' }];
  const mio = [{ id: 1, n: 'A (modificato da me)' }, { id: 2, n: 'b' }];
  const sito = [{ id: 1, n: 'a' }, { id: 2, n: 'b' }, { id: 3, n: 'nuovo sul sito' }];
  const conf = []; const u = F.unisci3(base, mio, sito, '', conf);
  t(JSON.stringify(u) === JSON.stringify([{ id: 1, n: 'A (modificato da me)' }, { id: 2, n: 'b' }, { id: 3, n: 'nuovo sul sito' }]) && !conf.length,
    'pubblicando: la tua modifica e i prodotti nuovi del sito restano entrambi (unione prodotto per prodotto)');
  const c2 = []; const u2 = F.unisci3(base, [{ id: 1, n: 'a' }], sito, '', c2);
  t(u2.length === 2 && u2.some(x => x.id === 3) && !u2.some(x => x.id === 2), 'un prodotto tolto da te resta tolto, quelli nuovi del sito arrivano');
  const vecchia = [{ id: 1, n: 'A' }, { id: 118, n: 'x' }];
  const ag = F.aggiungiNovitaSito(vecchia, [{ id: 1, n: 'a' }, { id: 118, n: 'x' }, { id: 119, n: 'nuovo' }]);
  t(ag.length === 3 && ag[0].n === 'A' && ag[2].id === 119, 'bozza vecchia: i prodotti creati dopo si aggiungono, le tue modifiche restano');
  const ob = F.aggiungiNovitaSito({ MAT_ART: { Legno: 1 }, MV: { a: 1 } }, { MAT_ART: { Legno: 2, Ardesia: 3 }, MV: { a: 1, b: 2 } });
  t(ob.MAT_ART.Legno === 1 && ob.MAT_ART.Ardesia === 3 && ob.MV.b === 2, 'bozza vecchia: materiali e foto nuove del sito si aggiungono');
  t(/DRAFT_BASE/.test(A2) && /localStorage\.setItem\(DRAFT_BASE/.test(A2) && /unisci3\(JSON\.parse\(basi\[f\]\),d\[f\],sito/.test(A2), 'la bozza ricorda da quale versione del sito parte e alla riapertura si unisce alle novità');
  const P2 = J('products');
  const doppioni = { 11: 123, 19: 121, 30: 123, 34: 119, 43: 122 };
  t(Object.entries(doppioni).every(([o, n]) => { const p = P2.find(x => x.id === +o); return p && p.hidden === true && p.sostituitoDa === n && !P2.find(x => x.id === n).hidden; }),
    'doppioni nascosti, ognuno collegato al prodotto nuovo');
  const stub = R('product/19/index.html');
  t(/rel="canonical" href="[^"]*\/product\/121-[a-z0-9-]+\/"/.test(stub) && /<base href="\.\.\/\.\.\/">/.test(stub) && /http-equiv="refresh" content="0; url=product\/121-[a-z0-9-]+\/"/.test(stub) && /noindex/.test(stub), 'il vecchio indirizzo /product/19/ porta a /product/121/ (canonical + refresh)');
  t(!/product\/19\//.test(R('sitemap.xml')), 'la sitemap non contiene i doppioni');
  t(/export function destinazione\(id\)/.test(R('assets/js/products.js')) && /id=destinazione\(id\)/.test(R('assets/js/products.js')), 'sito: un link al vecchio prodotto apre quello nuovo');
  t(/id="ep_sost"/.test(A2) && /pcarta-infos/.test(A2) && /SEO ✓/.test(A2), 'pannello: «sostituito da», varianti e SEO visibili sulle schede');
}

console.log('\n=== Maglie personalizzate (quadro e portachiavi) ===');
{
  const P3 = J('products'), C3 = J('content'), inv3 = new Set(J('immagini').file);
  for (const id of [128, 129]) {
    const x = P3.find(p => p.id === id);
    const foto = x && [x.img, ...(x.gallery || [])];
    t(x && !x.hidden && VAR.haVarianti(x) && x.price === VAR.prezzoMin(x) && foto.every(f => existsSync(f) && inv3.has(f.slice(4)) && JSON.stringify(C3.MV[f]) === '[400,800]' && x.altFoto[f] && x.altFoto[f].it)
      && x.personalizzabile && x.seoTitolo && x.seoDescrizione, `#${id}: foto (3), varianti, descrizioni delle foto, SEO, personalizzazione`);
    /* niente marchi o nomi di terzi nei testi del prodotto */
    const testo = JSON.stringify([x.n, x.desc, x.keywords, x.seoTitolo, x.seoDescrizione, x.altFoto]).toLowerCase();
    t(!/puma|palermo|johnsen|pohjanpalo|serie a|fc\b/.test(testo), `#${id}: nessun marchio, club o calciatore nei testi`);
  }
}

console.log('\n=== Bundle portachiavi ===');
{
  const P4 = J('products'), k = P4.filter(x => x.cat === 'portachiavi-personalizzati' && x.opzioni);
  t(k.length >= 5 && k.every(x => x.mat === 'PETG' && VAR.haVarianti(x) && x.price === VAR.prezzoMin(x)), 'portachiavi: PETG, bundle e prezzo del pezzo singolo');
  const f = { cat: 'a', opzioni: [{ n: { it: '1' }, price: 5.99, pz: 1 }, { n: { it: '2' }, price: 9.99, pz: 2 }, { n: { it: '3' }, price: 13.99, pz: 3 }, { n: { it: '5' }, price: 19.99, pz: 5 }] };
  t(JSON.stringify([0, 1, 2, 3].map(i => VAR.risparmio(f, i))) === '[0,1.99,3.98,9.96]', 'risparmio dei bundle calcolato dal pezzo singolo');
  const g = [{ ...f, id: 1 }, { ...f, id: 2 }, { ...f, id: 3, hidden: true }, { ...f, id: 4, cat: 'b' }, { id: 5, cat: 'a', price: 5 }];
  t(VAR.modelliBundle(g[1], g).map(x => x.id).join() === '2,1', 'modelli: il prodotto aperto per primo, mai nascosti, altre categorie o altri listini');
  t(VAR.modelliBundle(g[4], g).length === 0, 'senza bundle nessun modello da scegliere');
  let n = structuredClone(f); VAR.normalizza(n);
  t(n.opzioni[2].pz === 3 && !('pz' in (VAR.normalizza(n = { opzioni: [{ n: { it: 'x' }, price: 1 }] }), n.opzioni[0])), 'healData conserva i pezzi e non li inventa');
  const CM4 = await import('../assets/js/commerce.js');
  const pk = { ...f, id: 9, n: { it: 'K' }, price: 5.99 };
  const ricarica = conf => CM4.deserializza(JSON.stringify(CM4.serializza([CM4.daProdotto(pk, { unitario: 13.99, conf })])), { P: [pk] });
  t(ricarica({ v: '3' })[0].unitario === 13.99 && ricarica({ v: 'tolto' }).length === 0, 'carrello: ricaricando la pagina il bundle tiene il suo prezzo');
  const A4 = R('admin.html');
  t(/data-vpz/.test(A4) && (A4.match(/o\.pz=pz/g) || []).length === 2, 'pannello: i pezzi si modificano e restano alla pubblicazione');
}

console.log(`\n=========== VARIANTI E FOTO: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
