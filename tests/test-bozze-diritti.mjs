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
t('approvate con licenza commerciale scritta (nota di almeno 10 caratteri)', B.every(p => p.bozzaDiritti.stato === 'approvata' && p.bozzaDiritti.approvazione.length >= 10 && !bloccataDiritti(p)));
t('si vende solo il pezzo stampato: nessuna opzione file STL', B.every(p => !p.opzioni && !/stl/i.test(JSON.stringify(p.n))));
t('nessuna foto dell\'autore: solo render INGLY in img/<id>.webp', B.every(p => p.img === 'img/' + p.id + '.webp' && !/makerworld|bblmw|bambulab/i.test(JSON.stringify([p.img, p.gallery || []]))));
t('prezzo presente e crediti all\'autore nella descrizione', B.every(p => p.price > 0 && p.desc.it.includes(p.bozzaDiritti.autore) && p.desc.it.includes('makerworld.com/en/models/')));
t('#169 e #173 nascosti: non entrano sul piatto 256 mm', [169, 173].every(id => B.find(p => p.id === id).hidden === true));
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
{ const fb = { ...B[0], id: 9998, hidden: true, bozzaDiritti: { ...B[0].bozzaDiritti, stato: 'da-verificare', approvazione: '' } };
  const v = visibilita({ P: [fb], CATS, CONFIG: CFG }); t('pannello: motivo «Bozza · diritti da verificare» per una bozza bloccata', (v.get(9998) || {}).motivo === 'Bozza · diritti da verificare'); }
/* pagine statiche e sitemap */
{ const finta2 = { ...B[0], id: 9999, hidden: false, bozzaDiritti: { ...B[0].bozzaDiritti, stato: 'da-verificare', approvazione: '' } };
  const guscio = readFileSync('index.html', 'utf8');
  const leggi = f => { try { return J(f); } catch (e) { return undefined; } };
  const { pagine } = generaSito({ cfg: CFG, prodotti: P.concat([finta2]), categorie: CATS, contenuti: leggi('data/content.json'), testi: leggi('data/texts.json'), social: leggi('data/social.json') }, guscio);
  const file = Object.keys(pagine);
  t('una bozza bloccata non ha pagina statica, anche se resa visibile a mano', !file.includes('product/9999/index.html'));
  t('le bozze approvate e visibili hanno la loro pagina', B.filter(p => !p.hidden).every(p => file.includes(`product/${p.id}/index.html`)));
}
{ const sm = readFileSync('sitemap.xml', 'utf8'); t('sitemap: approvate visibili presenti, nascoste assenti', B.every(p => sm.includes(`/product/${p.id}/`) === !p.hidden)); }
t('pannello: niente «mostra» per le bozze bloccate (pulsante, azione multipla, scheda)', (ad.match(/bzBloccata\(/g) || []).length >= 6 && ad.includes("action==='show'){ if(bzBloccata"));
t('pannello: «Pubblica» bloccato se una bozza è visibile', ad.includes("err.push('Prodotto #'+p.id+': è una bozza di un progetto di terzi"));
t('pannello: approvazione solo con autorizzazione scritta', ad.includes('id="ep_bz_nota"') && ad.includes("fresh.bozzaDiritti.approvazione.length<10"));
t('nessun file 3MF/STL di terzi nel sito', !/REF-MW|makerworld/i.test(readFileSync('data/digitale.json', 'utf8')));
console.log(`\n=========== BOZZE DIRITTI: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
