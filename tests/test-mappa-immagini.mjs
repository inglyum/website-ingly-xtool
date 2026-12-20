/* «IMMAGINI DEL SITO» nel pannello (2026-12-01): ogni immagine del sito nel
   suo posto, con l'immagine attuale, e la si cambia da lì. */
import { readFileSync } from 'fs';
import * as M from '../assets/js/admin/mappa-immagini-dati.js';
import { visibilita } from '../assets/js/catalogo-stato.js';
import * as TZ from '../assets/js/admin/testi-zone.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const inv = new Set(J('immagini').file);
const esiste = p => /^img\//.test(p) ? inv.has(p.slice(4)) : true;
const C = J('content');
const D = () => ({
  P: J('products'), CATS: J('categories'), PORT: C.PORT || [], CONFIG: J('config'),
  MAT: J('materiali').materiali, MAC: J('immagini-macchine').macchine, DIG: J('digitale').bundle,
  COR: J('corsi').corsi, SPONSORS: (C.SPONSORS || {}).lista || [],
  MOSAICO_BASE: ['img/port-1.webp'], IMMAGINI_MENU: { shop: 'img/port-22.webp' },
  FAMIGLIE: [{ id: 'shop', n: { it: 'Shop' } }], FISSE: M.immaginiFisse(readFileSync('index.html', 'utf8')), esiste,
});

console.log('\n=== Ogni posto del sito ha la sua scheda ===');
const d = D(), S = M.slotDelSito(d);
const zone = new Set(S.map(s => s.zona));
t(['home', 'menu', 'prodotti', 'categorie', 'portfolio', 'materiali', 'macchine', 'digitali', 'corsi', 'sponsor', 'fisse'].every(z => zone.has(z)),
  'tutte le zone: Home, menu, prodotti, categorie, portfolio, materiali, macchine, digitali, corsi, sponsor, fisse');
t(d.P.every(p => S.some(s => s.dest === 'p:' + p.id)), 'una scheda per ogni prodotto (' + d.P.length + ')');
t(d.P.reduce((n, p) => n + (p.gallery || []).length, 0) === S.filter(s => s.tipo === 'galleria').length, 'ogni foto della gallery è una scheda');
t(d.CATS.every(c => S.some(s => s.dest === 'c:' + c.id && s.path === (c.img || ''))), 'categorie con la loro copertina attuale');
t(S.filter(s => s.tipo === 'mosaico').length === (d.CONFIG.heroMosaico.foto || []).length, 'una scheda per ogni tessera del mosaico della Home');
t(S.find(s => s.dest === 'p:2').path === 'img/2.webp' && S.find(s => s.dest === 'p:2').stato === 'ok', 'prodotto #2: immagine attuale trovata');
t(S.some(s => s.tipo === 'dest' && s.dest.startsWith('p:') && s.stato === 'manca'), 'i prodotti senza foto risultano «mancanti»');
t(S.filter(s => s.zona === 'corsi').every(s => s.stato !== 'manca'), 'corsi con immagine automatica: non contano come mancanti');
const ip = S.findIndex(s => s.tipo === 'dest' && s.dest.startsWith('p:') && s.nascosto);
const vp = S.findIndex(s => s.tipo === 'dest' && s.dest.startsWith('p:') && !s.nascosto);
t(vp < ip, 'prima i prodotti visibili, poi i nascosti');
t(M.immaginiFisse('<img src="img/a.webp" alt="A"><img src="img/a-400.webp"><img src="https://x.y/z.png">').length === 1, 'immagini fisse: varianti e indirizzi esterni esclusi');
t(S.filter(s => s.zona === 'fisse').every(s => !S.some(x => x.zona !== 'fisse' && x.path === s.path)), 'immagini fisse: nessun doppione con gli altri posti');

console.log('\n=== Collegare una foto dalla libreria ===');
const d2 = D(), S2 = M.slotDelSito(d2);
t(/Mosaico/.test(M.collega(d2, S2.find(s => s.tipo === 'mosaico'), 'img/port-12.webp')) && d2.CONFIG.heroMosaico.foto[0] === 'img/port-12.webp', 'mosaico: la tessera cambia');
M.collega(d2, S2.find(s => s.dest === 'c:casa'), 'img/port-3.webp'); t(d2.CATS.find(c => c.id === 'casa').img === 'img/port-3.webp', 'categoria: la copertina cambia');
M.collega(d2, S2.find(s => s.dest === 'p:2'), 'img/port-4.webp'); t(d2.P.find(p => p.id === 2).img === 'img/port-4.webp', 'prodotto: la foto principale cambia');
const g = S2.find(s => s.tipo === 'galleria'); M.collega(d2, g, 'img/port-5.webp');
t(d2.P.find(p => p.id === g.prodotto).gallery[g.indice] === 'img/port-5.webp', 'gallery: la foto giusta cambia');
M.collega(d2, S2.find(s => s.tipo === 'menu'), 'img/port-6.webp'); t(d2.CONFIG.menuImmagini.shop === 'img/port-6.webp', 'menu: la foto della voce cambia');
M.collega(d2, S2.find(s => s.dest === 'about'), 'img/port-7.webp'); t(d2.CONFIG.aboutMedia.tipo === 'immagine' && d2.CONFIG.aboutMedia.src === 'img/port-7.webp', '«Chi siamo»: da video a immagine');
let rifiuto = false; try { M.collega(d2, S2.find(s => s.dest === 'p:2'), 'javascript:alert(1)'); } catch (e) { rifiuto = true; }
t(rifiuto, 'percorsi non validi rifiutati');
let fissa = false; try { M.collega(d2, { tipo: 'fissa', path: 'img/a.webp' }, 'img/b.webp'); } catch (e) { fissa = true; }
t(fissa, 'immagini fisse: solo sostituendo il file');

console.log('\n=== Nomi dei file nuovi ===');
t(M.percorsoNuovo({ tipo: 'mosaico', indice: 2 }, 'webp', ['img/mosaico-3.webp']) === 'img/mosaico-3-2.webp', 'mosaico: nome nuovo senza sovrascrivere');
t(M.percorsoNuovo({ tipo: 'galleria', path: 'img/4-g1.webp' }) === 'img/4-g1.webp', 'gallery: stesso file');
t(M.percorsoNuovo({ tipo: 'sponsor', indice: 0 }, 'svg') === 'img/sponsor-1.svg', 'sponsor: logo nel suo file');

console.log('\n=== Filtri ===');
t(M.filtra(S, { vista: 'manca' }).every(s => s.stato === 'manca'), '«Da sistemare» mostra solo le mancanti');
t(M.filtra(S, { testo: 'lampada luna' }).some(s => s.dest === 'p:2'), 'la ricerca trova i prodotti per nome');
t(M.filtra(S, { vista: 'bozza', inBozza: p => p === 'img/2.webp' }).length >= 1, '«Cambiate» mostra le immagini in bozza');

console.log('\n=== Collegamento al pannello ===');
const A = readFileSync('admin.html', 'utf8');
const U = readFileSync('assets/js/admin/mappa-immagini.js', 'utf8');
t(/\['mappa','🗺','Immagini del sito'\]/.test(A) && /<section class="view" id="v-mappa"><\/section>/.test(A), 'voce «Immagini del sito» nel menu del pannello');
t(/<script src="assets\/js\/admin\/mappa-immagini\.js"><\/script>/.test(A) && /window\.MAPPA_DATI = MAPPA/.test(A), 'modulo caricato dal pannello');
t(/async function applicaDestinazione\(s\)/.test(A) && /await applicaDestinazione\(s\)/.test(A), 'una sola logica di assegnazione (Media Library e mappa)');
t(/applicaDestinazione\(\{ dest: s\.dest/.test(U), 'la mappa usa la stessa logica della Media Library');
t(/mpConferma/.test(U) && /Ora<\/figcaption>/.test(U) && /Nuova ·/.test(U), 'confronto «Ora / Nuova» prima di confermare');
t(/addEventListener\('drop'/.test(U), 'si può trascinare una foto sulla scheda');
t(/compare anche in/.test(U), 'avviso se lo stesso file è usato in altri posti');
t(!/fetch\([^)]*api\.github/.test(U) && !/token/i.test(U), 'nessuna chiamata a GitHub né token nel modulo');

console.log('\n=== Prodotti: quelli che lo Shop mostra davvero ===');
const PV = J('products'), V = visibilita({ P: PV, CATS: J('categories'), CONFIG: J('config'), MV: C.MV });
const online = [...V.values()].filter(v => v.online).length;
t(online > 0 && online < PV.length, 'il pannello conta i prodotti online come lo Shop (' + online + ' su ' + PV.length + ')');
t([...V.values()].filter(v => !v.online).every(v => ['Manca la foto', 'Nascosto da te', 'Categoria spenta', 'Catalogo in aggiornamento', 'Bozza · diritti da verificare'].includes(v.motivo)), 'ogni prodotto non visibile ha il suo motivo');
t(PV.filter(p => !p.hidden).length === J('products').filter(p => !p.hidden).length, 'il calcolo non modifica i dati veri');
const senzaImg = J('products'); const p2 = senzaImg.find(p => p.id === 2); delete p2.img;
t(visibilita({ P: senzaImg, CATS: J('categories'), CONFIG: J('config'), MV: C.MV }).get(2).online === false, 'senza p.img il sito nasconde il prodotto (per questo il pannello non lo cancella più)');
/* 2026-12-13: l'unico «delete p.img» è quando togli TU l'ultima foto (con conferma), mai caricando */
t((A.match(/delete p\.img/g) || []).length === 1 && /else\{delete p\.img;delete p\.gallery\}/.test(A) && /È l\\'unica foto: senza foto il prodotto non compare nello Shop/.test(A), 'il pannello non cancella mai p.img caricando una foto (solo togliendo l\'ultima, con conferma)');
t(/data-pvista="griglia"/.test(A) && /pcarta-foto/.test(A) && /data-pfilt="online"/.test(A), 'Prodotti: vista «Vetrina» con foto e filtro «online nello Shop»');
t(/<option value="online" selected>Online nello Shop<\/option>/.test(A), 'Prodotti apre sui prodotti online');
t(/ep-stato/.test(A) && /🖼 Foto del prodotto/.test(A), 'scheda prodotto: stato e foto in cima');

console.log('\n=== Testi divisi per zona ===');
const TX = J('texts');
const gr = TZ.perZona(Object.keys(TX.it));
t(!gr.some(g => g.id === 'altro'), 'ogni testo del sito trova la sua zona (' + Object.keys(TX.it).length + ')');
t(TZ.zonaDi('heroH1') === 'apertura' && TZ.zonaDi('crtH') === 'carrello' && TZ.zonaDi('ftDesc') === 'footer', 'zone giuste per apertura, carrello, piè di pagina');
t(TZ.testoVisibile('<span class="w">Ciao</span> <b>mondo</b>') === 'Ciao mondo', 'il testo si mostra senza codice HTML');
t(/id="tZone"/.test(A) && /window\.TESTI_ZONE = TZ/.test(A), 'sezione Testi collegata alle zone');

console.log('\n=== «Cosa vuoi cambiare oggi?» ===');
const HB = readFileSync('assets/js/admin/hub-sito.js', 'utf8');
t(/id="dashSito"/.test(A) && /hub-sito\.js/.test(A), 'riquadri in cima alla Dashboard');
t(['prod', 'mappa', 'texts', 'bg', 'hero', 'cats', 'themes', 'contacts', 'pub'].every(v => HB.includes("id: '" + v + "'")), 'prodotti, immagini, testi, sfondo, Home, categorie, temi, contatti, pubblica');

console.log(`\n=========== IMMAGINI DEL SITO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
