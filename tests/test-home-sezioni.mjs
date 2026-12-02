/* HOME: «MATERIALI, IDEE E INFINITE POSSIBILITÀ» E FOTO «INGLY DESIGN × xTool»
   DAL PANNELLO (2026-12-02): prima erano scritte a mano nella pagina. */
import { readFileSync } from 'fs';
import * as H from '../assets/js/home-sezioni.js';
import * as MAPPA from '../assets/js/admin/mappa-immagini-dati.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const C = J('content'), CFG = J('config'), IDX = readFileSync('index.html', 'utf8');
const MAT = J('materiali').materiali;

console.log('\n=== Dati ===');
t(C.MONDI && C.MONDI.attivo === true && C.MONDI.schede.length === 6, 'content.json: «Materiali, idee…» con 6 riquadri');
t(C.MONDI.schede.every(s => s.titolo.it && s.titolo.en && s.sotto.it && s.sotto.en && H.valida(s.img)), 'ogni riquadro: titolo, riga sotto IT/EN e foto');
const dalMateriale = C.MONDI.schede.filter(s => /^img\/material-/.test(s.img));
t(dalMateriale.every(s => s.repertorio === false && MAT.some(m => m.img === s.img && m.assetKind === 'ingly-original')),
  'le foto dei materiali sono quelle caricate dal titolare: non segnate «di repertorio»');
t(C.MONDI.schede.filter(s => s.repertorio).every(s => /fotografia di repertorio/.test(s.alt.it)), 'le foto di repertorio lo dicono nel testo alternativo');
t(!/pannello|admin/i.test(JSON.stringify(C.MONDI.nota)), 'la nota per i clienti non parla del pannello');

console.log('\n=== Sito: la sezione segue i dati ===');
const sez = (IDX.match(/<section class="maison-worlds"[^]*?<\/section>/) || [''])[0];
t(/data-firma="/.test(sez) && sez.includes('Materiali, idee e') && (sez.match(/class="maison-world"/g) || []).length === 6, 'la pagina è scritta dai dati (6 riquadri, firma)');
t(!/si sostituiscono dal pannello/.test(IDX), 'via la frase interna «si sostituiscono dal pannello Admin»');
t(sez.includes('class="ingly-stock-disclaimer"'), 'la nota compare: due foto sono ancora di repertorio');
const tutteTue = JSON.parse(JSON.stringify(C.MONDI)); tutteTue.schede.forEach(s => { s.repertorio = false; });
t(!H.htmlMondi(tutteTue).includes('ingly-stock-disclaimer'), 'senza foto di repertorio la nota sparisce');
const h = H.htmlMondi(C.MONDI, { L: 'en' });
t(/Materials, ideas and/.test(h) && /data-maison-it="Legno" data-maison-en="Wood">Wood</.test(h), 'in inglese, e il cambio lingua della pagina continua a funzionare');
const mv = { 'img/port-1.webp': [400, 800] };
const prova = JSON.parse(JSON.stringify(C.MONDI)); prova.schede[0].img = 'img/port-1.webp'; prova.schede[1].img = 'javascript:alert(1)'; prova.schede[2].link = 'https://evil.example';
const hp = H.htmlMondi(prova, { mv });
t(/srcset="img\/port-1-400\.webp 400w, img\/port-1-800\.webp 800w/.test(hp), 'srcset solo con varianti che esistono (regola 2)');
t(!/javascript:/.test(hp) && (hp.match(/maison-world--missing/g) || []).length === 1, 'foto non valida: riquadro senza foto, niente codice');
t(!/evil\.example/.test(hp), 'link solo verso pagine del sito');
t(H.htmlMondi({ ...C.MONDI, attivo: false }) === '' && /hidden/.test(H.sezioneMondiInPagina(IDX, { ...C.MONDI, attivo: false })), 'spenta dal pannello: sparisce');
t(H.firmaMondi(C.MONDI) === H.firmaMondi(JSON.parse(JSON.stringify(C.MONDI))) && H.firmaMondi(C.MONDI) !== H.firmaMondi(prova), 'si ridisegna solo se i dati cambiano');
t(H.htmlMondi({ schede: [{ titolo: { it: '<b>x</b>' }, img: 'img/a.webp', link: 'shop' }] }).includes('&lt;b&gt;x&lt;/b&gt;'), 'testi scritti nel pannello trattati come testo');
t(!/animation/.test(readFileSync('assets/js/home-sezioni.js', 'utf8').replace(/\/\*[^]*?\*\//g, '')), 'nessuna animazione sulle immagini (regola 1)');

console.log('\n=== Sito: foto della sezione xTool ===');
const X = H.fotoXtoolInPagina(IDX);
t(X.host.path === 'img/giuseppe-inglima-host-480.webp' && X.macchine.length === 7 && X.macchine[0].titolo === 'xTool P3', 'trovate foto host e 7 macchine nella pagina');
const A = readFileSync('assets/js/main.js', 'utf8');
t(/HOMESEZ\.applicaMondi\(window\.INGLY\.MONDI,L\)/.test(A) && /HOMESEZ\.applicaXtool\(CONFIG,L\)/.test(A), 'il sito applica i dati del pannello');
t(/sezioneMondiInPagina/.test(readFileSync('scripts/build.mjs', 'utf8')), 'la pagina viene riscritta dai dati a ogni build');
t(/MONDI non valida/.test(readFileSync('assets/js/data-loader.js', 'utf8')), 'healData: dati rotti non rompono la Home');

console.log('\n=== Pannello ===');
const S = MAPPA.slotDelSito({ MONDI: C.MONDI, HX: X, CONFIG: CFG });
t(S.filter(s => s.tipo === 'mondo').length === 6 && S.filter(s => s.tipo === 'hx').length === 7 && S.some(s => s.tipo === 'hxhost'), 'Immagini del sito: i riquadri e le foto xTool sono nella zona Home');
t(!S.some(s => s.zona === 'fisse' && s.path === 'img/giuseppe-inglima-host-480.webp'), 'la foto host non è più «fissa»: si cambia senza sovrascrivere il file');
const D = { MONDI: JSON.parse(JSON.stringify(C.MONDI)), CONFIG: {} }; let att = false; D.MONDI_ATTACCA = () => { att = true; };
MAPPA.collega(D, S.find(s => s.chiave === 'mondo:5'), 'img/port-2.webp');
MAPPA.collega(D, S.find(s => s.chiave === 'hx:host'), 'img/port-3.webp');
MAPPA.collega(D, S.find(s => s.chiave === 'hx:2'), 'img/port-4.webp');
t(D.MONDI.schede[5].img === 'img/port-2.webp' && D.MONDI.schede[5].repertorio === false && att, 'libreria: foto del riquadro (non più «di repertorio»)');
t(D.CONFIG.homeXtool.host === 'img/port-3.webp' && D.CONFIG.homeXtool.macchine[2] === 'img/port-4.webp', 'libreria: foto host e foto di una macchina');
t(MAPPA.percorsoNuovo(S.find(s => s.chiave === 'mondo:0'), 'webp', []) === 'img/mondo-legno.webp', 'caricando: file nuovo, non sovrascrive la foto del materiale');
const AD = readFileSync('admin.html', 'utf8'), UI = readFileSync('assets/js/admin/home-sezioni-pannello.js', 'utf8');
t(/<div id="homeSezioni"><\/div>/.test(AD) && /home-sezioni-pannello\.js"><\/script>/.test(AD) && /window\.HOME_MOD = HSM/.test(AD), 'Home & Hero: scheda caricata');
t(/data-hs-sost/.test(UI) && /data-hs-lib/.test(UI) && /hsMondoNuovo/.test(UI) && /data-hs-del/.test(UI) && /data-hs-sposta/.test(UI) && /data-hs-link/.test(UI) && /data-hs-reset/.test(UI) && /addEventListener\('drop'/.test(UI),
  'sostituisci, libreria, trascina, aggiungi, elimina, sposta, pagina di arrivo, ↺');
t(/function mondiScrittura\(\)/.test(UI) && /function mondiLettura\(\)/.test(UI), 'aprire la scheda non crea modifiche fantasma');
t(!/token/i.test(UI) && !/api\.github/.test(UI), 'nessun token né chiamata a GitHub');

console.log(`\n=========== HOME DAL PANNELLO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
