/* PAGINA BUSINESS DAL PANNELLO + «INGLY CREATIVITÀ» (2026-12-01):
   le immagini della pagina Business si vedono e si cambiano dal pannello;
   nuova sezione di riquadri per corsi di gruppo, scuole, gruppi e macchine. */
import { readFileSync } from 'fs';
import * as B from '../assets/js/business-ui.js';
import * as MAPPA from '../assets/js/admin/mappa-immagini-dati.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const C = J('content'), CFG = J('config');

console.log('\n=== Dati ===');
t(C.ATTIVITA && C.ATTIVITA.attivo === true && C.ATTIVITA.schede.length === 4, 'content.json: sezione «INGLY Creatività» con 4 riquadri');
t(['corsi-di-gruppo', 'scuole', 'gruppi', 'macchine'].every(id => C.ATTIVITA.schede.some(s => s.id === id)), 'corsi di gruppo, scuole, gruppi, macchine');
t(C.ATTIVITA.schede.every(s => s.titolo.it && s.titolo.en && s.testo.it && s.testo.en), 'ogni riquadro ha titolo e testo in italiano e inglese');
t(!/\d+\s*(€|euro|ore|minuti|h\b)/i.test(JSON.stringify(C.ATTIVITA)), 'nessun prezzo o durata inventati nei testi');
t(B.ILLUSTRAZIONI_SERVIZI.length === C.BIZ.length && B.ILLUSTRAZIONI_SETTORI.every(id => C.VERTICALI.some(v => v.id === id)), 'illustrazioni di partenza per servizi e settori');

console.log('\n=== Sito: foto sicure ===');
t(B.valida('img/port-1.webp') && !B.valida('javascript:alert(1)') && !B.valida('https://x.y/a.webp') && !B.valida('img/../a.webp'), 'solo foto locali img/…');
const mv = { 'img/port-1.webp': [400, 800] };
t(B.srcsetDi('img/port-1.webp', mv).includes('port-1-400.webp') && B.srcsetDi('img/nuova.webp', mv) === '', 'srcset solo con varianti che esistono (regola 2)');
t(/src="\/img\/port-1\.webp\?v=0"/.test(B.imgFoto('img/port-1.webp', 'x', { base: '' })), 'percorso dalla radice: funziona anche in /business/<settore>');
t(B.imgFoto('img/a.webp', '"><script>', {}).includes('&quot;&gt;&lt;script&gt;'), 'testi scritti nel pannello trattati come testo');
const ill = (i, tt) => '[ill ' + i + ']';
t(B.coperturaServizio(['🏷️', { it: 'A' }, { it: '' }], 0, { illustrazione: ill }) === '[ill 0]', 'servizio senza foto: resta l\'illustrazione');
t(/ingly-biz-cover--foto/.test(B.coperturaServizio(['🏷️', { it: 'A' }, { it: '' }, 'img/port-1.webp'], 0, { illustrazione: ill })), 'servizio con foto: la foto');
t(B.coperturaServizio(['🏷️', { it: 'A' }, { it: '' }, 'javascript:x'], 0, { illustrazione: ill }) === '[ill 0]', 'foto non valida: illustrazione, niente codice');

console.log('\n=== Sito: «Creare insieme» ===');
const h = B.htmlAttivita(C.ATTIVITA, { L: 'it', cfg: CFG });
t((h.match(/ingly-gruppi__card/g) || []).length === 4 && /Creare insieme\./.test(h), '4 riquadri e il titolo');
t((h.match(/ingly-gruppi__icona/g) || []).length === 4, 'senza foto: l\'icona, mai un buco');
t(/https:\/\/wa\.me\/\d+\?text=Ciao%20INGLY/.test(h) && /data-action="go" data-arg="quote"/.test(h), 'Chiedi su WhatsApp (messaggio già scritto) e Richiedi preventivo');
t(/Making things together\./.test(B.htmlAttivita(C.ATTIVITA, { L: 'en', cfg: CFG })), 'in inglese');
t(B.htmlAttivita({ ...C.ATTIVITA, attivo: false }, {}) === '', 'spenta dal pannello: sparisce');
t(B.htmlAttivita({ attivo: true, schede: [{ titolo: { it: '' } }] }, {}) === '', 'senza riquadri validi: niente sezione vuota');
const conFoto = JSON.parse(JSON.stringify(C.ATTIVITA)); conFoto.schede[0].img = 'img/port-1.webp';
t(/<img src="\/img\/port-1\.webp/.test(B.htmlAttivita(conFoto, { mv })), 'con foto: la foto del riquadro');
t(!/animation/.test(readFileSync('assets/js/business-ui.js', 'utf8').replace(/\/\*[^]*?\*\//g, '')), 'nessuna animazione sulle immagini (regola 1)');

console.log('\n=== Pannello: Immagini del sito → Business ===');
const S = MAPPA.slotDelSito({ BIZ: C.BIZ, VERT: C.VERTICALI, ATT: C.ATTIVITA, CONFIG: CFG });
const bz = S.filter(s => s.zona === 'business');
t(bz.length === 1 + C.BIZ.length + C.VERTICALI.length + C.ATTIVITA.schede.length, 'una scheda per foto in alto, servizi, settori, riquadri (' + bz.length + ')');
t(bz.find(s => s.chiave === 'bizhero').path === 'img/cat-b2b.webp' && bz.find(s => s.chiave === 'biz:0').path.includes('business-editorial'), 'mostra l\'immagine attuale (foto di partenza / illustrazione)');
const D = { BIZ: JSON.parse(JSON.stringify(C.BIZ)), VERT: JSON.parse(JSON.stringify(C.VERTICALI)), ATT: JSON.parse(JSON.stringify(C.ATTIVITA)), CONFIG: {} };
MAPPA.collega(D, bz.find(s => s.chiave === 'bizhero'), 'img/port-1.webp');
MAPPA.collega(D, bz.find(s => s.chiave === 'biz:2'), 'img/port-2.webp');
MAPPA.collega(D, bz.find(s => s.chiave === 'vert:hotel'), 'img/port-3.webp');
let attaccata = false; D.ATT_ATTACCA = () => { attaccata = true; };
MAPPA.collega(D, bz.find(s => s.chiave === 'att:1'), 'img/port-4.webp');
t(D.CONFIG.bizHero === 'img/port-1.webp' && D.BIZ[2][3] === 'img/port-2.webp' && D.VERT.find(v => v.id === 'hotel').img === 'img/port-3.webp' && D.ATT.schede[1].img === 'img/port-4.webp' && attaccata,
  'libreria: foto in alto, servizio, settore, riquadro');
let svg = false; try { MAPPA.collega(D, bz.find(s => s.chiave === 'biz:0'), 'assets/images/business-editorial/x.svg'); } catch (e) { svg = true; }
t(svg, 'una foto di servizio deve essere una foto (img/…)');
t(MAPPA.percorsoNuovo(bz.find(s => s.chiave === 'att:0'), 'webp', []) === 'img/attivita-corsi-di-gruppo.webp' && MAPPA.percorsoNuovo(bz.find(s => s.chiave === 'bizhero'), 'webp', []) === 'img/business-foto.webp',
  'caricando: file nuovi con nomi chiari, senza sovrascrivere foto dei prodotti');

console.log('\n=== Collegamento ===');
const A = readFileSync('admin.html', 'utf8'), UI = readFileSync('assets/js/admin/business-pannello.js', 'utf8');
const MAIN = readFileSync('assets/js/main.js', 'utf8'), IDX = readFileSync('index.html', 'utf8');
t(/<div id="bizFoto"><\/div>/.test(A) && /business-pannello\.js"><\/script>/.test(A) && /window\.BUSINESS_MOD = BZM/.test(A), 'pannello: scheda Business caricata');
t(/data-bz-sost/.test(UI) && /data-bz-lib/.test(UI) && /data-bz-togli/.test(UI) && /addEventListener\('drop'/.test(UI) && /bzAttNuova/.test(UI) && /data-bz-del/.test(UI) && /data-bz-sposta/.test(UI),
  'pannello: sostituisci, libreria, togli, trascina, aggiungi, elimina, sposta');
t(/function attScrittura\(\)/.test(UI) && /function attLettura\(\)/.test(UI), 'pannello: aprire la sezione non crea modifiche fantasma');
t(!/token/i.test(UI) && !/api\.github/.test(UI), 'nessun token né chiamata a GitHub');
t(/<div id="bizGruppi"><\/div>/.test(IDX) && /BIZUI\.htmlAttivita/.test(MAIN) && /BIZUI\.applicaHero/.test(MAIN) && /fotoSettore\(v\)/.test(MAIN), 'sito: foto e sezione collegate alla pagina Business');
t(/#page-business>\.phero>#bizGruppi\{grid-column:1\/-1/.test(readFileSync('assets/css/pages.css', 'utf8')), 'sito: la sezione occupa tutta la larghezza');
t(/ATTIVITA non valida/.test(readFileSync('assets/js/data-loader.js', 'utf8')), 'healData: dati rotti non rompono la pagina');

console.log(`\n=========== BUSINESS NEL PANNELLO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
