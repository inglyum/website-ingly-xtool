/* 2026-12-21 — «Pubblica» dal pannello affidabile + Shop senza scatti.
   - niente confirm() del browser nella pubblicazione (nelle app sul telefono
     rispondeva «Annulla» da solo e la pubblicazione si fermava in silenzio)
   - senza token: finestra che porta alle Impostazioni, non un messaggio che sparisce
   - le pagine generate dal pannello hanno le foto ufficiali delle macchine
   - i numeri dei prodotti eliminati non si riusano
   - avviso «Catalogo in vetrina» e modalità raccolta già nelle pagine statiche */
import { readFileSync } from 'node:fs';
import { htmlAvvisoVetrina, asideAvvisoVetrina, statoCatalogo } from '../assets/js/catalogo-stato.js';
import { generaSito } from '../assets/js/prerender-sito.js';
let ok = 0, ko = 0; const t = (c, m) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + m); };
const ad = readFileSync('admin.html', 'utf8');
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const pub = ad.slice(ad.indexOf("$('pubGo').onclick=async()=>{"), ad.indexOf('const sleep=ms=>new Promise'));

console.log('\n=== Pubblica dal pannello ===');
t(pub.length > 1000, 'trovato il gestore di «Pubblica»');
t(!/\bconfirm\(/.test(pub), 'nessuna finestra confirm() del browser durante la pubblicazione');
t((pub.match(/await chiedi\(/g) || []).length >= 2 && /function chiedi\(testo/.test(ad), 'le domande (dati più recenti, modifiche da due parti) usano la finestra del pannello');
t(!/avvisi non bloccanti:\\n/.test(pub), 'gli avvisi non bloccanti non fermano più la pubblicazione (sono già elencati nella pagina)');
t(/Manca il collegamento a GitHub/.test(pub) && /id="ntGo"/.test(pub) && /go\('set'\)/.test(pub), 'senza token: finestra con «Vai a Impostazioni»');
t(/immaginiMacchine:S\.IMGMAC/.test(ad), 'pagine statiche dal pannello con le foto ufficiali delle macchine');

console.log('\n=== Numeri dei prodotti ===');
const cfg = J('data/config.json'), P = J('data/products.json');
t(+cfg.ultimoIdProdotto >= 181, 'config.ultimoIdProdotto ricorda il numero più alto usato (' + cfg.ultimoIdProdotto + ')');
t(/function nuovoIdProdotto\(\)\{const id=Math\.max\(\+\(S\.CONFIG&&S\.CONFIG\.ultimoIdProdotto\)/.test(ad), 'il pannello calcola i numeri nuovi da ultimoIdProdotto');
t(/\$\('pNew'\)\.onclick=\(\)=>\{const id=nuovoIdProdotto\(\)/.test(ad) && /ep_dup'\)\.onclick=\(\)=>\{const nid=nuovoIdProdotto\(\)/.test(ad), '«Nuovo prodotto» e «Duplica» non riusano i numeri eliminati');
t(P.filter(p => p.id >= 130 && p.id <= 181).every(p => p.bozzaDiritti && p.hidden && !p.img), 'prodotti #130–#181: solo bozze MakerWorld bloccate, nascoste e senza foto');

console.log('\n=== Shop senza scatti ===');
const s = statoCatalogo({ catalogo: { stato: 'vetrina' } });
const T = k => ({ vetrinaTitolo: 'Catalogo in vetrina.', vetrinaTesto: 'Prezzi <su> richiesta', catAggWa: 'WhatsApp', catAggQuote: 'Preventivo', vetrinaEtichetta: 'Come ordinare', catAggWaMsg: 'Ciao' }[k] || k);
const h = htmlAvvisoVetrina(s, { T, wa: 'https://wa.me/39000' });
t(h.includes('cat-vetrina__in') && h.includes('Prezzi &lt;su&gt; richiesta') && h.includes('https://wa.me/39000?text=Ciao'), 'avviso: testo protetto e link WhatsApp');
t(/^<aside id="catVetrina" class="cat-vetrina" aria-label="Come ordinare">/.test(asideAvvisoVetrina(s, { T })), 'avviso completo con etichetta accessibile');
const pr = readFileSync('assets/js/products.js', 'utf8');
t(/htmlAvvisoVetrina\(s,\{T,wa:/.test(pr) && /if\(box\.innerHTML!==html\) box\.innerHTML=html;/.test(pr), 'il sito usa lo stesso avviso e non lo ridisegna se è uguale');
const guscio = readFileSync('index.html', 'utf8');
const leggi = f => { try { return J(f); } catch (e) { return undefined; } };
const base = { prodotti: P, categorie: J('data/categories.json'), contenuti: leggi('data/content.json'), testi: leggi('data/texts.json'), collezioni: leggi('data/collezioni.json') };
const V = generaSito(Object.assign({ cfg: Object.assign({}, cfg, { catalogo: Object.assign({}, cfg.catalogo, { stato: 'vetrina' }) }) }, base), guscio).pagine;
const N = generaSito(Object.assign({ cfg: Object.assign({}, cfg, { catalogo: Object.assign({}, cfg.catalogo, { stato: 'attivo' }) }) }, base), guscio).pagine;
t(/id="page-shop"><aside id="catVetrina"/.test(V['shop/index.html'] || ''), 'catalogo in vetrina: l\'avviso è già nella pagina /shop/');
t(!/id="catVetrina"/.test(N['shop/index.html'] || 'x'), 'catalogo normale: nessun avviso');
const coll = Object.keys(V).filter(f => f.startsWith('collezioni/'));
t(coll.length > 0 && coll.every(f => V[f].includes('<section class="page active coll-attiva" id="page-shop">')), 'pagine raccolta: lo Shop nasce in modalità raccolta (' + coll.length + ' pagine)');
t(!/coll-attiva/.test(V['shop/index.html']), '/shop/ resta lo Shop generale');

console.log('\n=== Categoria «Accessori per xTool» vuota ===');
t(/return !!agg\|\|vuota;/.test(pr) && /!SCHEDE_MX\.some\(m=>m\.conta>0\)/.test(pr), 'senza accessori: solo le schede «in arrivo · chiedici», niente «nessun risultato»');
const TX = J('data/texts.json');
t(!/STL/.test(TX.it.mxIntro) && !/STL/.test(TX.en.mxIntro), 'il testo delle macchine non promette più file STL');
t(J('data/categories.json').some(c => c.id === 'accessori-xtool') && J('data/categories.json').some(c => c.id === 'stampa-3d'), 'le categorie «Accessori per xTool» e «Stampa 3D» restano');

console.log(`\n=========== PUBBLICA E FLUIDITÀ: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
