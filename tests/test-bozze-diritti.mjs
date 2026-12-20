/* Bozze di progetti di terzi (MakerWorld): importate ma bloccate finché i diritti non sono confermati. */
import { readFileSync } from 'node:fs';
import { bloccataDiritti, applicaCatalogo, visibilita } from '../assets/js/catalogo-stato.js';
import { generaSito } from '../assets/js/prerender-sito.js';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const P = J('data/products.json'), CATS = J('data/categories.json'), CFG = J('data/config.json');
const ad = readFileSync('admin.html', 'utf8'), dl = readFileSync('assets/js/data-loader.js', 'utf8');
let ok = 0, ko = 0; const t = (n, c, x) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n + (c || x === undefined ? '' : '  → ' + JSON.stringify(x))); };
const B = P.filter(p => p.bozzaDiritti);
t('21 bozze importate, ID REF-MW unici', B.length === 21 && new Set(B.map(p => p.bozzaDiritti.ref)).size === 21 && B.every(p => /^REF-MW-\d+$/.test(p.sku)));
t('slug unici', new Set(B.map(p => p.bozzaDiritti.slug)).size === 21);
t('tutte nascoste, senza prezzo, senza foto', B.every(p => p.hidden === true && p.price == null && !p.img && !(p.gallery || []).length));
t('autore, licenza e link MakerWorld conservati', B.every(p => p.bozzaDiritti.autore && p.bozzaDiritti.licenza && /^https:\/\/makerworld\.com\//.test(p.bozzaDiritti.url)));
t('descrizioni IT/EN distinte, con crediti', B.every(p => p.desc.it !== p.desc.en && p.desc.it.includes('MakerWorld') && p.desc.en.includes('MakerWorld')));
t('categoria accessori xTool e sottocategoria valida', B.every(p => { const c = CATS.find(x => x.id === p.cat); return c && p.sub >= 1 && p.sub <= c.sub.length; }));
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
{ const v = visibilita({ P: B.slice(0, 1), CATS, CONFIG: CFG }); t('pannello: motivo «Bozza · diritti da verificare»', (v.get(B[0].id) || {}).motivo === 'Bozza · diritti da verificare'); }
/* pagine statiche e sitemap */
{ const forzate = P.map(p => p.bozzaDiritti ? { ...p, hidden: false } : p);
  const guscio = readFileSync('index.html', 'utf8');
  const leggi = f => { try { return J(f); } catch (e) { return undefined; } };
  const { pagine } = generaSito({ cfg: CFG, prodotti: forzate, categorie: CATS, contenuti: leggi('data/content.json'), testi: leggi('data/texts.json'), social: leggi('data/social.json') }, guscio);
  const file = Object.keys(pagine);
  t('nessuna pagina statica per le bozze, anche se rese visibili a mano', B.every(p => !file.includes(`product/${p.id}/index.html`)));
  const tutto = Object.values(pagine).join('');
  t('nessuna bozza nei dati strutturati o nelle pagine', B.every(p => !tutto.includes(p.bozzaDiritti.ref) && !tutto.includes(p.n.it)));
}
{ const sm = readFileSync('sitemap.xml', 'utf8'); t('nessuna bozza nella sitemap', B.every(p => !sm.includes(`/product/${p.id}/`))); }
t('pannello: niente «mostra» per le bozze bloccate (pulsante, azione multipla, scheda)', (ad.match(/bzBloccata\(/g) || []).length >= 6 && ad.includes("action==='show'){ if(bzBloccata"));
t('pannello: «Pubblica» bloccato se una bozza è visibile', ad.includes("err.push('Prodotto #'+p.id+': è una bozza di un progetto di terzi"));
t('pannello: approvazione solo con autorizzazione scritta', ad.includes('id="ep_bz_nota"') && ad.includes("fresh.bozzaDiritti.approvazione.length<10"));
t('nessun file 3MF/STL di terzi nel sito', !/REF-MW|makerworld/i.test(readFileSync('data/digitale.json', 'utf8')));
console.log(`\n=========== BOZZE DIRITTI: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
