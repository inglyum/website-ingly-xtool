/* 2026-12-22 — sezione «Prima → Dopo» (home e Personalizza) e confronto nella scheda progetto.
   Gli esempi sono i lavori del Portfolio con foto «prima» e «dopo». */
import { readFileSync, existsSync } from 'node:fs';
import { esempiPD, htmlPrimaDopo, htmlConfronto, testiPD, sezioniPrimaDopoInPagina, firmaPrimaDopo, POS0, copiaSezioniPrimaDopo } from '../assets/js/prima-dopo.js';
let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + m); };
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const C = J('data/content.json');

console.log('\n=== Esempi dal Portfolio ===');
const PF = [
  ['✨', { it: 'Solo copertina' }, '', 'img/a.webp'],
  ['✨', { it: 'Manca il dopo', en: 'x' }, '', '', '', { prima: 'img/p.webp' }],
  ['✨', { it: 'Uv', en: 'Uv' }, '', '', '', { prima: 'img/p.webp', dopo: 'img/d.webp', tecnica: 'uv' }],
  ['✨', { it: 'Nascosto' }, '', '', '', { prima: 'img/p.webp', dopo: 'img/d.webp', inHome: false }],
  ['✨', { it: 'Percorso strano' }, '', '', '', { prima: '../x.webp', dopo: 'img/d.webp' }],
  ['✨', { it: 'Tecnica sconosciuta' }, '', '', '', { prima: 'img/p.webp', dopo: 'img/d.webp', tecnica: 'boh' }],
];
const es = esempiPD(PF);
t(es.length === 2 && es[0].indice === 2 && es[1].indice === 5, 'solo i lavori con prima e dopo validi, non nascosti (' + es.map(e => e.indice) + ')');
t(es[0].tecnica === 'uv' && es[1].tecnica === 'laser', 'tecnica: UV riconosciuta, sconosciuta → incisione laser');
t(esempiPD(PF, { esiste: p => p !== 'img/d.webp' }).length === 0, 'una foto che non esiste toglie l\'esempio');
t(htmlPrimaDopo([]) === '' && htmlPrimaDopo(PF, { testi: { attivo: false } }) === '', 'nessun esempio o sezione spenta → niente');

console.log('\n=== Markup ===');
const h = htmlPrimaDopo(PF, { mv: { 'img/p.webp': [400, 800], 'img/d.webp': [400] } });
t(/<h2 id="primaDopoTitolo">/.test(h) && /Da oggetto semplice/.test(h) && /a pezzo unico\./.test(h), 'titolo con parole chiave (oggetto semplice → pezzo unico)');
t(/Incisione laser/.test(h) && /Stampa UV/.test(h), 'parla di incisione laser e di stampa UV');
t(/srcset="img\/p-400\.webp 400w, img\/p-800\.webp 800w, img\/p\.webp 1200w"/.test(h) && /srcset="img\/d-400\.webp 400w, img\/d\.webp 1200w"/.test(h), 'srcset solo con le varianti che esistono (regola 2)');
t(!/\breveal\b/.test(h), 'nessuna classe .reveal (regola 12)');
t(/type="range"[^>]*aria-label="Confronta prima e dopo/.test(h), 'confronto usabile da tastiera, con etichetta');
t(/data-action="pd-esempio"/.test(h) && (h.match(/data-action="pd-esempio"/g) || []).length === 2, 'più esempi → pulsanti per cambiarli');
t(/href="quote" data-nav="quote"/.test(h) && /wa\.me\/393296904627\?text=/.test(h), 'inviti all\'azione: preventivo e WhatsApp');
t(/alt="Prima: Uv, l'oggetto liscio/.test(h.replace(/&#39;/g, "'")) && /alt="Dopo: Uv, personalizzato con stampa uv/.test(h), 'testo alternativo descrittivo per le due foto');
t(new RegExp('--pos:' + POS0 + '%').test(h) && POS0 > 0 && POS0 < 50, 'la linea parte a un terzo: il «dopo» si vede bene');
t(/<script|on\w+=/.test(htmlConfronto({ titolo: { it: '<script>x</script>' }, prima: 'img/p.webp', dopo: 'img/d.webp' }).replace(/onerror|onload/g, '')) === false, 'il titolo è testo, mai codice');
t(testiPD({ titolo: { it: 'Nuovo' } }).titolo.en === 'Nuovo' && testiPD({}).enfasi.it === 'a pezzo unico.', 'testi di base sostituibili da content.json → PRIMADOPO');

console.log('\n=== Nella pagina ===');
const pagina = '<section class="prima-dopo" id="primaDopo" hidden></section><!--/primaDopo--> x <section class="prima-dopo" id="primaDopoPers" hidden></section><!--/primaDopoPers-->';
const out = sezioniPrimaDopoInPagina(pagina, PF, {});
t((out.match(/class="pd__confronto"/g) || []).length === 2 && out.includes('data-firma="' + firmaPrimaDopo(PF) + '"') && !/ hidden>/.test(out), 'la build scrive le due sezioni (home e Personalizza) con la firma');
t(sezioniPrimaDopoInPagina(out, PF, {}) === out, 'riscrivere due volte non cambia niente');
const idx = readFileSync('index.html', 'utf8');
const primo = esempiPD(C.PORT || [])[0];
t(/<section class="prima-dopo" id="primaDopo"[^>]*data-firma=/.test(idx) && !!primo && idx.includes(primo.dopo.replace(/\.webp$/, '')), 'index.html: sezione già scritta (leggibile da Google), con le foto del primo lavoro');
t(existsSync('personalizza/index.html') && readFileSync('personalizza/index.html', 'utf8').includes('id="primaDopoPers"'), 'pagina statica /personalizza/ con la sezione');

console.log('\n=== Dati ===');
const pd = esempiPD(C.PORT, { esiste: existsSync });
t(pd.length >= 1 && pd.some(e => /Incanto di Luna/.test(e.titolo.it)), 'la scatola «Incanto di Luna» è un esempio vero del Portfolio');
const D = C.PORT.find(x => x[5] && x[5].dopo === 'img/proj-16-dopo.webp')[5];
t([D.prima, D.dopo, ...(D.foto || [])].every(p => existsSync(p) && (C.MV[p] || []).every(w => existsSync(p.replace('.webp', '-' + w + '.webp')))), 'foto e varianti dichiarate esistono');

console.log('\n=== Sito e pannello ===');
const main = readFileSync('assets/js/main.js', 'utf8'), prod = readFileSync('assets/js/products.js', 'utf8'), ad = readFileSync('admin.html', 'utf8');
t(/'pd-esempio':el=>PD\.mostraEsempio/.test(main) && /'pd-progetto':el=>prod\.openProject/.test(main), 'azioni nella mappa centrale di main.js');
t(/PD\.applicaPrimaDopo\(window\.INGLY\.PORT/.test(main), 'il sito ridisegna la sezione se il pannello cambia i lavori');
t(/proj-ba proj-ba--pd">\$\{htmlConfronto\(/.test(prod), 'scheda progetto: stesso confronto trascinabile');
t(/id="pj_pdt"/.test(ad) && /id="pj_pdh"/.test(ad) && /id="pj_pdi"/.test(ad) && /d\.tecnica=pdt/.test(ad) && /d\.inHome=false/.test(ad) && /d\.didascalia=\{it:pdi/.test(ad), 'pannello Portfolio: tecnica, presenza nella sezione e didascalia, salvate');
const css = readFileSync('assets/css/prima-dopo.css', 'utf8');
t(!/img[^{]*\{[^}]*animation/.test(css), 'nessuna animazione sulle foto (regola 1)');
t(readFileSync('assets/css/ingly.css', 'utf8').includes('.pd__confronto{'), 'stile nel foglio unico del sito');

console.log('\n=== Laser Reveal (effetti) ===');
const js = readFileSync('assets/js/prima-dopo.js', 'utf8');
t(/pd__suggerimento/.test(h) && /Trascina/.test(h), 'invito «Trascina» sulla maniglia finché nessuno tocca');
t(/function daScorrimento\(box\)/.test(js) && /s\.scorre = |scorre: !!box\.closest\('\.prima-dopo'\)/.test(js), 'nella sezione la linea segue lo scorrimento; nella scheda progetto passata a tempo');
t(/function emetti\(s, delta\)/.test(js) && /MAX_SCINTILLE/.test(js) && /\? 90 : 200/.test(js), 'scintille dalla testina laser, con un tetto (più basso sui telefoni)');
t(/const riduci = \(\) =>/.test(js) && /if \(riduci\(\)\) \{ s\.meta = null; imposta\(box, a\)/.test(js) && /if \(!riduci\(\)\) \{\s*tela\(box, s\)/.test(js), '«riduci movimento»: niente scintille né corse, la linea va dove la porti');
t(/prefers-reduced-motion:reduce\)\{[^]*\.pd__confronto\{transform:none\}[^]*animation:none/.test(css), 'CSS: con «riduci movimento» niente inclinazione né maniglia che respira');
t(/1\) prima TUTTE le letture/.test(js) && !/imposta\(box, nuovo\);\s*\}?\s*if \(!riduci\(\)\) \{\s*tela\(box, s\);[^}]*clientWidth/.test(js), 'un fotogramma: prima le misure, poi le scritture (niente ricalcoli forzati)');
t(/e\.dopo\.style\.clipPath = /.test(js) && /e\.linea\.style\.transform = 'translateX\('/.test(js) && !/box\.style\.setProperty\('--calore'/.test(js), 'a ogni fotogramma si scrive solo su ritaglio, linea ed etichette');
t(!/filter\s*:\s*blur/.test(css) && !/mix-blend-mode/.test(css.replace(/\.pd__confronto\.pd--sopra::after\{[^}]*\}/, '')), 'niente sfocature né fusioni costose durante il movimento');
t(/\.pd__scintille\{[^}]*pointer-events:none/.test(css) && /setAttribute\('aria-hidden', 'true'\)/.test(js), 'le scintille non bloccano il dito e non disturbano i lettori di schermo');

console.log('\n=== Pannello: pagina «Prima → Dopo» e pubblicazione sincronizzata ===');
t(/\['pd','↔️','Prima → Dopo'\]/.test(ad) && /pd:renderPD,/.test(ad) && /id="v-pd"><div id="pdAdmin">/.test(ad), 'pannello: voce «Prima → Dopo» nel menu, con la sua pagina');
t(/async function renderPD\(\)/.test(ad) && /PDM\.htmlConfronto\(e,/.test(ad) && /PDM\.initPrimaDopo\(document\)/.test(ad), 'pannello: mostra il confronto vero del sito (stesso modulo), trascinabile');
t(/data-pd-up=/.test(ad) && /data-pd-lib=/.test(ad) && /data-pd-swap=/.test(ad) && /data-pd-mv=/.test(ad) && /data-pd-del=/.test(ad), 'pannello: cambia PRIMA/DOPO (foto o libreria), scambia, ordina, togli');
t((ad.match(/pickImage\(pdNomeFoto\([^\n]*'prodotto'\)/g) || []).length === 3 && !/proj-'\+\(i\+1\)\+'-(prima|dopo)',[^\n]*'portfolio'\)/.test(ad), 'foto PRIMA/DOPO ritagliate quadrate come il confronto (pagina dedicata e scheda Portfolio)');
t(/const pdNomeFoto=\(i,campo\)=>'img\/proj-'\+\(i\+1\)\+'-'\+campo\+'-'\+Date\.now\(\)/.test(ad), 'ogni foto nuova ha un nome nuovo: nessuna cache mostra quella vecchia');
t(/data-pd-t=/.test(ad) && /S\.C\.PRIMADOPO=o;else delete S\.C\.PRIMADOPO/.test(ad), 'pannello: testi della sezione (vuoto = testo di serie) e interruttore on/off');
t(/if\(D\.prima\)set\.add\(D\.prima\);if\(D\.dopo\)set\.add\(D\.dopo\)/.test(ad), 'Media Library: le foto prima/dopo e del progetto risultano «in uso» (non proposte da eliminare)');
t(/for\(const k in D\)if\(!GESTITI\.includes\(k\)/.test(ad), 'scheda Portfolio: salvando conserva ordinePD e gli altri campi che non mostra');
t(/async function conPrimaDopo\(html\)/.test(ad) && /const guscio=await conPrimaDopo\(vecchio\)/.test(ad), 'pubblicazione: pagine statiche (Personalizza…) con la sezione aggiornata');
t(/contents\/index\.html\?ref='\+head/.test(ad) && /files\['index\.html'\]=\{text:nuova\}/.test(ad) && /p==='index\.html'\),\.\.\.dels\]/.test(ad), 'pubblicazione: home riscritta dallo stesso commit, e si ferma se qualcuno la cambia nel frattempo');
{
  const P2 = JSON.parse(JSON.stringify(PF));
  const conOrd = P2.map(x => x).concat([['✨', { it: 'Z', en: 'Z' }, '', 'img/z.webp', '', { prima: 'img/zp.webp', dopo: 'img/zd.webp', ordinePD: 1 }]]);
  const ord = esempiPD(conOrd).map(e => e.indice);
  t(ord[0] === conOrd.length - 1 && !('ordine' in esempiPD(conOrd)[0]), 'ordine scelto nel pannello (ordinePD) rispettato sul sito');
  t(JSON.stringify(esempiPD(PF).map(e => e.indice)) === JSON.stringify(es.map(e => e.indice)), 'senza ordinePD resta l\'ordine del Portfolio');
}

{
  const vecchia = sezioniPrimaDopoInPagina(pagina, PF, {}), nuova = sezioniPrimaDopoInPagina(pagina, PF.slice(0, 1), {});
  t(vecchia !== nuova && copiaSezioniPrimaDopo(vecchia, nuova) === vecchia, 'pubblicazione: le pagine che non mostrano la sezione restano identiche (niente riscritture inutili)');
  t(/r\.pagine\[p\]=copiaSezioniPrimaDopo\(vecchio,r\.pagine\[p\]\)/.test(ad) && /p!=='personalizza\/index\.html'/.test(ad), 'pannello: riscrive la sezione solo in home e Personalizza');
}
console.log(`\n=========== PRIMA E DOPO: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
