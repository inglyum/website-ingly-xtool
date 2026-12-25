/* Bozze di progetti di terzi: bloccate finché i diritti non sono confermati (meccanismo; catalogo reale senza bozze). */
import { readFileSync } from 'node:fs';
import { bloccataDiritti, applicaCatalogo, visibilita } from '../assets/js/catalogo-stato.js';
import { generaSito } from '../assets/js/prerender-sito.js';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const P = J('data/products.json'), CATS = J('data/categories.json'), CFG = J('data/config.json');
const ad = readFileSync('admin.html', 'utf8'), dl = readFileSync('assets/js/data-loader.js', 'utf8');
let ok = 0, ko = 0; const t = (n, c, x) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
/* 2026-12-21: i 21 progetti MakerWorld sono stati tolti dal catalogo. Resta il
   MECCANISMO di blocco: lo verifichiamo su bozze FINTE (id 99xx). */
const BASE_FINTA = { cat: 'accessori-xtool', sub: 1, mat: 'PLA', n: { it: 'Bozza di prova', en: 'Test draft' }, desc: { it: 'x', en: 'x' }, img: 'img/1.webp', bozzaDiritti: { ref: 'REF-TEST-1', autore: 'Autore di prova', licenza: 'Standard Digital File License', url: 'https://example.com/', stato: 'approvata', approvazione: 'Licenza commerciale di prova' } };
const B = [{ ...BASE_FINTA, id: 9990, hidden: false }];
/* 2026-12-25: il titolare ha chiesto di rimettere i progetti MakerWorld nel pannello.
   Ammessi SOLO come bozze bloccate: nascoste, senza prezzo, senza foto. */
const BZ = P.filter(p => p.bozzaDiritti);
t('bozze di terzi: tutte bloccate e nascoste', BZ.every(p => bloccataDiritti(p) && p.hidden === true));
t('bozze di terzi: senza foto nel sito (niente img/galleria)', BZ.every(p => !p.img && !(p.gallery || []).length));
t('bozze di terzi: autore, licenza e pagina originale indicati', BZ.every(p => p.bozzaDiritti.autore && p.bozzaDiritti.licenza && /^https:\/\/makerworld\.com\//.test(p.bozzaDiritti.url)));
t('nessun doppione con il catalogo esistente', new Set(P.map(p => p.id)).size === P.length);
/* il blocco è nei dati, non in un'etichetta */
const finta = { id: 999, hidden: false, cat: 'accessori-xtool', sub: 1, bozzaDiritti: { stato: 'da-verificare' } };
t('bloccataDiritti: da verificare → bloccata', bloccataDiritti(finta) === true);
t('approvata senza nota → ancora bloccata', bloccataDiritti({ bozzaDiritti: { stato: 'approvata', approvazione: '' } }) === true);
t('approvata con autorizzazione scritta → sbloccata', bloccataDiritti({ bozzaDiritti: { stato: 'approvata', approvazione: 'Licenza commerciale del 12/01/2027' } }) === false);
t('prodotti normali non toccati', bloccataDiritti({ id: 1 }) === false);
{ const D = { P: [JSON.parse(JSON.stringify(finta))], CATS: JSON.parse(JSON.stringify(CATS)), CONFIG: {} }; applicaCatalogo(D);
  t('se qualcuno la rende visibile a mano, il sito la nasconde lo stesso', D.P[0].hidden === true); }
t('healData nasconde le bozze bloccate (regola 8)', dl.includes('bloccataDiritti(p)&&!p.hidden'));
{ const fb = { ...B[0], id: 9998, hidden: true, bozzaDiritti: { ...B[0].bozzaDiritti, stato: 'da-verificare', approvazione: '' } };
  const v = visibilita({ P: [fb], CATS, CONFIG: CFG }); t('pannello: motivo «Bozza · diritti da verificare» per una bozza bloccata', (v.get(9998) || {}).motivo === 'Bozza · diritti da verificare'); }
/* pagine statiche e sitemap */
{ const finta2 = { ...B[0], id: 9999, hidden: false, bozzaDiritti: { ...B[0].bozzaDiritti, stato: 'da-verificare', approvazione: '' } };
  const guscio = readFileSync('index.html', 'utf8');
  const leggi = f => { try { return J(f); } catch (e) { return undefined; } };
  const { pagine } = generaSito({ cfg: CFG, prodotti: P.concat([finta2], B), categorie: CATS, contenuti: leggi('data/content.json'), testi: leggi('data/texts.json'), social: leggi('data/social.json') }, guscio);
  const file = Object.keys(pagine);
  t('una bozza bloccata non ha pagina statica, anche se resa visibile a mano', !file.includes('product/9999/index.html'));
  t('una bozza approvata e visibile ha la sua pagina', !!pagine['product/9990/index.html']);
}
t('pannello: niente «mostra» per le bozze bloccate (pulsante, azione multipla, scheda)', (ad.match(/bzBloccata\(/g) || []).length >= 6 && ad.includes("action==='show'){ if(bzBloccata"));
t('pannello: «Pubblica» bloccato se una bozza è visibile', ad.includes("err.push('Prodotto #'+p.id+': è una bozza di un progetto di terzi"));
t('pannello: approvazione solo con autorizzazione scritta', ad.includes('id="ep_bz_nota"') && ad.includes("fresh.bozzaDiritti.approvazione.length<10"));
t('nessun file 3MF/STL di terzi nel sito', !/REF-MW|makerworld/i.test(readFileSync('data/digitale.json', 'utf8')));
console.log(`\n=========== BOZZE DIRITTI: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
