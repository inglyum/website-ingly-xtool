/* «Trova la tua macchina» + dime originali INGLY (prodotti 139–152). */
import { readFileSync, existsSync } from 'fs';
import { schedeMacchine, htmlMacchine, hrefMacchina, disegno, htmlXtoolAgg, CAT_MX } from '../assets/js/macchine-xtool.js';
import { applicaCatalogo, statoXtool } from '../assets/js/catalogo-stato.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔', m); } else { ko++; console.log('  ✘', m); } };
const R = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url), 'utf8'));
const CATS = R('data/categories.json'), P = R('data/products.json'), K = R('data/content.json'), TX = R('data/texts.json');
const cat = CATS.find(c => c.id === CAT_MX);

console.log('\n=== Dati della categoria ===');
t(cat && cat.sub.length === 6, '6 sottocategorie: O1, F1/F2, Ultra, P3, X1, universali');
t(cat.sub[1].it.includes('F1') && cat.sub[2].it.includes('Ultra') && cat.sub[3].it === 'P3', 'ordine delle famiglie di macchine');
t(Array.isArray(cat.macchine) && cat.macchine.length >= 6, 'elenco macchine presente');
t(cat.macchine.every(m => m.id && m.n && m.nota && m.nota.it && m.nota.en && m.sub.every(i => i >= 1 && i <= cat.sub.length)), 'ogni macchina ha nome, nota IT/EN e sottocategorie valide');
t(P.find(p => p.id === 134).sub === 4, 'il porta-ugelli P3 (#134) segue la sua sottocategoria (ora 4)');

console.log('\n=== Schede: tutte le macchine, anche senza prodotti ===');
const S0 = schedeMacchine({ CATS, P }, 'it');
t(S0.length === cat.macchine.length && ['m2', 'wonderpress'].every(id => S0.some(m => m.id === id && m.conta === 0)), 'tutte le macchine compaiono (M2 e WonderPress senza prodotti: «in arrivo»)');
t(cat.macchine.every(m => m.img && existsSync(new URL('../' + m.img, import.meta.url))), 'ogni macchina ha la sua foto e il file esiste');
t(Object.keys(K.MV).filter(k => k.startsWith('img/mx-')).every(k => K.MV[k].every(w => existsSync(new URL('../' + k.replace(/\.webp$/, '-' + w + '.webp'), import.meta.url)))), 'varianti MV delle foto macchine tutte presenti (regola 2)');
const vivi = P.map(p => (p.cat === CAT_MX ? Object.assign({}, p, { hidden: false }) : p));
const S = schedeMacchine({ CATS, P: vivi }, 'it'), by = id => S.find(m => m.id === id);
const conta = subs => vivi.filter(p => p.cat === CAT_MX && !p.hidden && subs.includes(p.sub)).length;
t(by('f1') && by('f1').conta === conta([2]) && by('f1').conta >= 5, 'F1: conta i prodotti della famiglia F1 · F1 Lite · F2');
t(by('f2-ultra') && by('f2-ultra').conta === conta([3]) && by('f2-ultra').conta >= 5, 'F2 Ultra: conta la famiglia Ultra');
t(by('p3') && by('p3').conta === conta([4, 6]), 'P3: famiglia P3 + universali');
t(by('omni-o1') && by('omni-o1').conta === conta([1]), 'O1 Omni: solo la sua sottocategoria');
t(schedeMacchine({ CATS: [{ id: CAT_MX, sub: [{}], macchine: [{ id: 'x', n: 'X', sub: [9], img: 'javascript:x' }] }], P: [] }).every(m => m.conta === 0 && !m.sub.length && !m.img), 'sottocategoria inesistente → 0 prodotti; percorso foto non valido scartato');
t(schedeMacchine({}).length === 0 && schedeMacchine({ CATS: [{ id: CAT_MX, sub: [] }] }).length === 0, 'senza dati non si rompe');

console.log('\n=== HTML ===');
t(hrefMacchina({ sub: [4, 6] }, '/') === '/shop?cat=accessori-xtool&sub=4,6', 'link allo Shop filtrato');
const T = k => TX.it[k] || k;
const MVK = K.MV, WA = 'https://wa.me/393296904627';
const h = htmlMacchine(S, { T, base: '/', attive: [2], mv: MVK, wa: WA });
const conProd = S.filter(m => m.conta > 0), senza = S.filter(m => !m.conta);
t(h.includes('Trova la tua macchina') && h.includes('aria-labelledby="mxH"'), 'titolo e sezione accessibile');
t((h.match(/data-action="mx-macchina"/g) || []).length === conProd.length && h.includes('data-v="4,6"'), 'ogni scheda con prodotti filtra lo Shop sul posto (azione mx-macchina)');
t(senza.length >= 2 && (h.match(/mx-card--presto" href="https:\/\/wa\.me\//g) || []).length === senza.length, 'macchine senza prodotti → WhatsApp «Accessori in arrivo»');
t(htmlMacchine(senza, { T }) === '', 'senza numero WhatsApp le schede vuote non compaiono');
t((h.match(/aria-current="true"/g) || []).length === 2, 'F1 e F2 (sub 2) risultano attive');
t((h.match(/<img src="img\/mx-[a-z0-9-]+\.webp"/g) || []).length === S.length && /srcset="img\/mx-p3-400\.webp 400w"/.test(h) && !/mx-f1-400/.test(h), 'foto macchine locali; srcset solo per le varianti esistenti');
t(/<img [^>]*alt=""/.test(h), 'foto decorative (il nome è già nel testo)');
t(htmlMacchine([{ id: 'a', n: 'A', sub: [1], forma: 'f', colore: 'verde', conta: 1, img: '' }], { T }).includes('<svg'), 'senza foto: disegno INGLY di riserva');
t(htmlMacchine([{ id: 'a', n: '<b>', nota: '"x"', sub: [1], forma: 'f', colore: 'verde', conta: 1 }], { T }).includes('&lt;b&gt;'), 'i testi sono protetti (escape)');
t(htmlMacchine([], { T }) === '', 'nessuna scheda → nessun blocco');
t(['mxPresto', 'mxPrestoWa'].every(k => TX.it[k] && TX.en[k]), 'testi «in arrivo» IT/EN');
t(['f', 'ultra', 'uv', 'co2', 'boh'].every(f => /^<svg[^>]+aria-hidden="true"/.test(disegno(f))), 'disegni decorativi (aria-hidden) per ogni forma');
t(['mxKick', 'mxH', 'mxIntro', 'mxProdotto', 'mxProdotti'].every(k => TX.it[k] && TX.en[k]), 'testi IT/EN in texts.json');

console.log('\n=== Dime originali 139–152 ===');
const N = P.filter(p => p.id >= 139 && p.id <= 152);
t(N.length === 14, '14 prodotti nuovi');
t(N.every(p => p.hidden === false), 'pubblicati 139–152 (anche l\'organizer attrezzi 152)');
t(N.every(p => K.MV[p.img] && K.MV[p.img].join() === '400,800'), 'foto con varianti 400/800 nella mappa MV');
t(N.every(p => p.imgIndicativa === true && /Render 3D/.test(p.altFoto[p.img].it)), 'foto segnate come render indicativi');
t(N.every(p => p.opzioni.some(o => /STL/.test(o.n.it)) && p.opzioni.some(o => /Stampat/.test(o.n.it))), 'ogni prodotto: versione stampata e file STL');
t(N.every(p => p.price === Math.min(...p.opzioni.map(o => o.price))), 'prezzo = versione più economica');
t(N.every(p => p.desc.it.includes('Progetto originale INGLY DESIGN') && p.desc.en.includes('Original INGLY DESIGN')), 'dichiarati progetti originali');
t(N.filter(p => p.cat === CAT_MX).every(p => p.desc.it.includes('non è un ricambio originale') || p.id === 150), 'nota «compatibile, non originale» sugli accessori xTool');
t(N.every(p => p.misure.some(m => /Ingombro|Supporto|Perni|Pettine/.test(m[0])) && p.keywords.length >= 8), 'misure e parole chiave presenti');
t(N.every(p => !/makerworld|printables|thingiverse/i.test(JSON.stringify(p))), 'nessun riferimento a file di terzi');

console.log('\n=== Interruttore «Accessori per xTool» (pannello) ===');
const CFG = R('data/config.json');
t(CFG.accessoriXtool && CFG.accessoriXtool.stato === 'attivo', 'config: sezione accesa di default');
t(statoXtool({}).stato === 'attivo' && statoXtool({ accessoriXtool: { stato: 'boh' } }).stato === 'attivo', 'stato sconosciuto o assente → attivo');
t(statoXtool({ accessoriXtool: { stato: 'aggiornamento' } }, 'en').titolo.length > 5, 'titolo predefinito anche in inglese');
const prova = stato => applicaCatalogo({ CONFIG: { accessoriXtool: { stato } }, CATS: JSON.parse(JSON.stringify(CATS)), P: JSON.parse(JSON.stringify(P)), MV: K.MV });
const vis = D => D.P.filter(p => p.cat === CAT_MX && !p.hidden).length;
const altri = D => D.P.filter(p => p.cat !== CAT_MX && !p.hidden).length;
const A = prova('attivo'), G = prova('aggiornamento'), O = prova('spento');
t(vis(A) >= 15 && A.CATS.some(c => c.id === CAT_MX) && A.CATALOGO.xtool === 'attivo', 'attivo: categoria e dime visibili (' + vis(A) + ')');
t(vis(G) === 0 && G.CATS.some(c => c.id === CAT_MX) && G.CATALOGO.xtool === 'aggiornamento', 'in aggiornamento: categoria resta, dime nascoste');
t(vis(O) === 0 && !O.CATS.some(c => c.id === CAT_MX) && O.CATALOGO.xtool === 'spento', 'spento: categoria e dime spariscono');
t(altri(A) === altri(G) && altri(A) === altri(O), 'il resto del catalogo non cambia (' + altri(A) + ' prodotti)');
const avv = htmlXtoolAgg(statoXtool({ accessoriXtool: { stato: 'aggiornamento', titolo: { it: 'Titolo <b>prova</b>' } } }), { T, wa: 'https://wa.me/393296904627' });
t(/aria-labelledby="mxAggH"/.test(avv) && /href="https:\/\/wa\.me\/393296904627\?text=/.test(avv), 'avviso con titolo accessibile e pulsante WhatsApp');
t(!/<b>prova/.test(avv), 'testi del pannello escapati');
t(['mxAggStato', 'mxAggWa', 'mxAggWaMsg'].every(k => TX.it[k] && TX.en[k]), 'testi avviso IT/EN');
const ADM = readFileSync(new URL('../admin.html', import.meta.url), 'utf8');
t(['attivo', 'aggiornamento', 'spento'].every(v => ADM.includes('name="xtStato" value="' + v + '"')) && ADM.includes('id="xtStatoSave"') && /accessoriXtool=\{stato:v/.test(ADM), 'pannello: interruttore a tre stati che salva config.accessoriXtool');
t(ADM.includes('id="xtMacList"') && ADM.includes('id="xtMacAdd"') && /caricaImmagineCollezione\(f,'img\/mx-'\+id\)/.test(ADM), 'pannello: editor macchine (foto, aggiungi, elimina)');

console.log(`\n=========== MACCHINE XTOOL: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
