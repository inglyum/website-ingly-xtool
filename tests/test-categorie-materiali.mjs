/* CATEGORIE E MATERIALI DAL PANNELLO + FOTO PRODOTTO (2026-12-13)
   - le foto caricate dal pannello devono finire nell'elenco delle immagini
     (prima restavano invisibili sul sito);
   - categorie e materiali dei prodotti si aggiungono e si tolgono in sicurezza;
   - le foto del prodotto si gestiscono in una striscia sola. */
import { readFileSync } from 'fs';
import * as CD from '../assets/js/admin/categorie-dati.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const clone = x => JSON.parse(JSON.stringify(x));
const A = readFileSync('admin.html', 'utf8');

console.log('\n=== Foto caricate dal pannello: visibili sul sito ===');
t(/m\.path\|\|m\.nome\|\|m\.name/.test(A), 'l\'elenco delle foto legge il percorso vero della foto (m.path)');
t(/if\(\(MEDIA\.length\|\|DELETES\.length\)&&[^\n]*\{\s*const el=elencoImmagini\(\);S\.IMG=/.test(A), 'pubblicando foto, data/immagini.json si aggiorna');
const U = readFileSync('assets/js/utils.js', 'utf8');
t(/hasOwnProperty\.call\(mv, src\)/.test(U), 'sito: una foto con la sua voce nelle varianti (MV) si mostra anche se l\'elenco è vecchio');
const inv = new Set(J('immagini').file), P = J('products');
const mancanti = P.flatMap(p => [p.img, ...(p.gallery || [])]).filter(Boolean).filter(x => /^img\//.test(x))
  .filter(x => { try { readFileSync(x); return !inv.has(x.slice(4)); } catch (_) { return false; } });
t(mancanti.length === 0, 'ogni foto di prodotto presente nel sito è nell\'elenco' + (mancanti.length ? ': ' + mancanti.join(', ') : ''));

console.log('\n=== Foto del prodotto in una striscia ===');
t(/function fotoProd\(p,/.test(A) && /class="fotoprod" id="ep_gal"/.test(A), 'striscia unica: principale + gallery');
t(/data-fpmain=/.test(A) && /data-fpmv=/.test(A) && /data-fpx=/.test(A) && /addEventListener\('dragstart'/.test(A) && /aggiungiFoto\(ev\.dataTransfer\.files\)/.test(A), '★ rendi principale, sposta, togli, trascina per riordinare, trascina file');
t(/inp\.multiple=true/.test(A) && /id="ep_up"/.test(A) && /id="ep_lib"/.test(A), 'più foto insieme, ritaglio della principale, libreria');
t(/pcarta-nfoto/.test(A), 'vetrina prodotti: quante foto ha ogni prodotto');

console.log('\n=== Categorie ===');
const D = () => ({ CATS: clone(J('categories')), P: clone(J('products')), CONFIG: clone(J('config')), C: clone(J('content')), MAT: clone(J('materiali').materiali) });
const d1 = D();
const n = CD.nuovaCategoria(d1.CATS, { it: 'Matrimoni & Eventi', en: 'Weddings' });
t(n.id === 'matrimoni-eventi' && n.sub.length === 1 && n.n.en === 'Weddings', 'nuova categoria: id pulito e una sottocategoria (regola 3)');
let dup = false; try { CD.nuovaCategoria(d1.CATS, { it: d1.CATS[0].n.it }); } catch (e) { dup = true; }
t(dup, 'nome già usato: rifiutato');
const conProdotti = d1.CATS.find(c => d1.P.some(p => p.cat === c.id));
let bloc = false; try { CD.eliminaCategoria(d1, conProdotti.id); } catch (e) { bloc = true; }
t(bloc && d1.CATS.some(c => c.id === conProdotti.id), 'categoria con prodotti: non si elimina senza spostarli');
const dest = d1.CATS.find(c => c.id !== conProdotti.id).id, nP = d1.P.filter(p => p.cat === conProdotti.id).length;
const r = CD.eliminaCategoria(d1, conProdotti.id, { sposta: dest });
t(r.spostati === nP && !d1.P.some(p => p.cat === conProdotti.id) && d1.P.filter(p => p.cat === dest).every(p => p.sub >= 1), 'spostati i prodotti (sottocategoria valida), poi eliminata');
const d2 = D(), id2 = d2.CATS[0].id;
CD.impostaVisibile(d2, id2, false); t(!CD.visibileNelloShop(d2.CONFIG, id2), 'nascondi dallo Shop');
CD.impostaVisibile(d2, id2, true); t(CD.visibileNelloShop(d2.CONFIG, id2), 'rimetti nello Shop');
let tutte = false; try { d2.CATS.forEach(c => CD.impostaVisibile(d2, c.id, false)); } catch (e) { tutte = true; }
t(tutte, 'almeno una categoria resta visibile');

console.log('\n=== Materiali dei prodotti ===');
const d3 = D();
const k = CD.nuovoMateriale(d3.C, { it: 'Sughero', en: 'Cork', a: '#d9c7a8', b: '#a88a62' });
t(k === 'Sughero' && d3.C.MAT_ART.Sughero.bg.includes('#a88a62') && d3.C.MATN.Sughero.en === 'Cork', 'nuovo materiale: colori e nome IT/EN');
let md = false; try { CD.nuovoMateriale(d3.C, { it: 'legno' }); } catch (e) { md = true; }
t(md, 'materiale già esistente: rifiutato');
const nLegno = d3.P.filter(p => p.mat === 'Legno').length;
CD.rinominaMateriale(d3, 'Legno', { it: 'Legno naturale', en: 'Natural wood' });
t(!d3.C.MAT_ART.Legno && d3.C.MAT_ART['Legno naturale'] && d3.P.filter(p => p.mat === 'Legno naturale').length === nLegno && d3.MAT.some(m => m.cat === 'Legno naturale'),
  'rinomina: aggiornati prodotti, colori, nome e pagina del Material Lab');
t(Object.keys(d3.C.MAT_ART).indexOf('Legno naturale') === 0, 'rinomina: l\'ordine dei materiali resta lo stesso');
let mb = false; try { CD.eliminaMateriale(d3, 'Legno naturale'); } catch (e) { mb = true; }
t(mb, 'materiale usato: non si elimina senza spostare i prodotti (regola 7)');
CD.eliminaMateriale(d3, 'Legno naturale', { sposta: 'MDF' });
t(!d3.C.MAT_ART['Legno naturale'] && d3.P.every(p => d3.C.MAT_ART[p.mat]), 'eliminato: ogni prodotto ha ancora un materiale valido');
let fr = false; try { CD.eliminaMateriale(d3, 'File'); } catch (e) { fr = true; }
t(fr && CD.materiali(d3.C, d3.P).every(m => m.chiave !== 'File'), '«File digitale» protetto e non mostrato');
CD.coloriMateriale(d3.C, 'MDF', '#111111', '#222222');
t(d3.C.MAT_ART.MDF.bg === 'linear-gradient(140deg,#111111,#222222)', 'colori della scheda');

console.log('\n=== Collegamento al pannello ===');
const UI = readFileSync('assets/js/admin/categorie-pannello.js', 'utf8');
t(/if\(window\.__inglyCategorie&&window\.__inglyCategorie\.render\(\)\)return;/.test(A) && /categorie-pannello\.js"><\/script>/.test(A) && /window\.CATEGORIE_DATI = CTD/.test(A), 'Categorie e materiali caricati nel pannello');
t(/cmNuovaCat/.test(UI) && /data-cmdel/.test(UI) && /data-cmvis/.test(UI) && /cmNuovoMat/.test(UI) && /data-cmren/.test(UI) && /data-cmmdel/.test(UI), 'aggiungi/elimina/nascondi categorie, aggiungi/rinomina/elimina materiali');
t(!/token/i.test(UI) && !/api\.github/.test(UI), 'nessun token né chiamata a GitHub');

console.log(`\n=========== CATEGORIE, MATERIALI E FOTO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
