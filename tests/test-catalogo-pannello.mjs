/* Pannello: sottocategorie aggiungi/togli (con rinumerazione di sub, tag e
   macchine xTool), eliminazione prodotti dal modulo Prodotti 3D, nuovo
   prodotto con tutte le categorie / materiali / macchine / tag, regola del
   prezzo (nascosto = bozza senza prezzo ammessa). Richiesta del 25/12/2026. */
import { readFileSync } from 'node:fs';
import { aggiungiSottocategoria, eliminaSottocategoria, usoSottocategoria } from '../assets/js/admin/categorie-dati.js';
let ok = 0, ko = 0; const t = (n, c) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n); };
const clone = x => JSON.parse(JSON.stringify(x));
const CATS0 = [
  { id: 'acc', n: { it: 'Accessori xTool' }, sub: [{ it: 'O1' }, { it: 'F1' }, { it: 'X1' }, { it: 'Universali' }],
    macchine: [{ id: 'o1', sub: [1] }, { id: 'f1', sub: [2] }, { id: 'x1', sub: [3] }, { id: 'universale', sub: [4] }] },
  { id: 'casa', n: { it: 'Casa' }, sub: [{ it: 'A' }, { it: 'B' }] }];
const P0 = [{ id: 1, cat: 'acc', sub: 1 }, { id: 2, cat: 'acc', sub: 2 }, { id: 3, cat: 'acc', sub: 3, tags: ['acc/2', 'casa'] }, { id: 4, cat: 'casa', sub: 1, tags: ['acc/3', 'acc/2'] }];

{ const C = clone(CATS0);
  t('aggiungi: torna il numero nuovo', aggiungiSottocategoria(C, 'casa', { it: 'Cucina', en: 'Kitchen' }) === 3 && C[1].sub[2].en === 'Kitchen');
  t('aggiungi: inglese vuoto = italiano', aggiungiSottocategoria(C, 'casa', { it: 'Bagno' }) === 4 && C[1].sub[3].en === 'Bagno');
  let e = ''; try { aggiungiSottocategoria(C, 'casa', { it: 'cucina' }); } catch (x) { e = x.message; } t('aggiungi: niente doppioni (maiuscole ignorate)', /già/.test(e));
  e = ''; try { aggiungiSottocategoria(C, 'casa', { it: ' ' }); } catch (x) { e = x.message; } t('aggiungi: nome obbligatorio', /nome/.test(e)); }

{ const D = { CATS: clone(CATS0), P: clone(P0) };
  const u = usoSottocategoria(D.P, 'acc', 2); t('uso: 1 principale + 2 tag', u.principali === 1 && u.tag === 2);
  eliminaSottocategoria(D, 'acc', 2, { sposta: 1 });
  const P = Object.fromEntries(D.P.map(p => [p.id, p]));
  t('togli: restano 3 sottocategorie', D.CATS[0].sub.length === 3 && D.CATS[0].sub[1].it === 'X1');
  t('togli: il prodotto della sub tolta va nella sub scelta', P[2].sub === 1);
  t('togli: le sub dopo scalano di uno (3→2)', P[3].sub === 2);
  t('togli: il tag della sub tolta sparisce, gli altri restano', JSON.stringify(P[3].tags) === JSON.stringify(['casa']));
  t('togli: i tag dopo scalano (acc/3→acc/2)', JSON.stringify(P[4].tags) === JSON.stringify(['acc/2']));
  t('togli: macchine rinumerate (x1 3→2, universale 4→3, f1 vuota)', JSON.stringify(D.CATS[0].macchine.map(m => m.sub)) === JSON.stringify([[1], [], [2], [3]]));
  t('regola 3: nessun sub 0 o fuori intervallo', D.P.filter(p => p.cat === 'acc').every(p => p.sub >= 1 && p.sub <= 3)); }
{ const D = { CATS: clone(CATS0), P: clone(P0) }; eliminaSottocategoria(D, 'acc', 1);
  t('togli la prima: i prodotti vanno nella nuova prima (ex 2)', D.P[0].sub === 1 && D.P[1].sub === 1 && D.P[2].sub === 2); }
{ const D = { CATS: [{ id: 'x', sub: [{ it: 'Solo' }] }], P: [] }; let e = ''; try { eliminaSottocategoria(D, 'x', 1); } catch (x) { e = x.message; }
  t('togli: serve almeno una sottocategoria', /almeno/.test(e)); }

/* eliminazione dal modulo Prodotti 3D (funzione pura) */
globalThis.indexedDB = undefined;
const { eliminaProdotto } = await import('../assets/js/admin/hub3d-pannello.js');
{ const D = { P: [{ id: 1, rel: [2, 3] }, { id: 2, sostituitoDa: 3 }, { id: 3 }], CONFIG: { heroFeatured: [3, 1] } };
  t('elimina: il prodotto sparisce', eliminaProdotto(D, 3) === true && !D.P.some(p => p.id === 3));
  t('elimina: tolto da evidenza, correlati e «sostituito da»', JSON.stringify(D.CONFIG.heroFeatured) === '[1]' && JSON.stringify(D.P[0].rel) === '[2]' && D.P[1].sostituitoDa === undefined);
  t('elimina: id che non esiste → false, niente cambia', eliminaProdotto(D, 99) === false && D.P.length === 2); }

const H3 = readFileSync('assets/js/admin/hub3d-pannello.js', 'utf8'), AD = readFileSync('admin.html', 'utf8'), V = readFileSync('scripts/validate-data.mjs', 'utf8');
t('Prodotti 3D «Nel sito»: pulsante 🗑 Elimina su ogni scheda', /data-h3del="\$\{p\.id\}"/.test(H3) && /eliminaDalSito\(s, \+x\.dataset\.h3del\)/.test(H3));
t('Prodotti 3D: la vista si ridisegna dopo l\'eliminazione o la chiusura della scheda', /addEventListener\('ingly:catalogo'/.test(H3) && /ingly:modal-chiuso/.test(AD) && /CustomEvent\('ingly:catalogo'/.test(AD));
t('catalogo privato: «Elimina definitivamente» oltre ad «Archivia»', /id="h3elim"/.test(H3));
t('nuovo prodotto: tutte le categorie, non solo due', /s\.CATS\.filter\(c => !pref\.includes\(c\.id\) && !c\.go\)/.test(H3));
t('nuovo prodotto: materiali presi da MAT_ART (niente «PLA/PETG» fisso)', /materialiSito\(s\)/.test(H3) && !/'PLA\/PETG'\]/.test(H3));
t('nuovo prodotto: macchine xTool con sottocategoria automatica', /subPerMacchine\(mxLetti\(\)/.test(H3) && /if \(mx\.length\) p\.mx = mx/.test(H3));
t('nuovo prodotto: tag «Compare anche in…»', /if \(tags\.length\) p\.tags = tags\.slice\(\)/.test(H3));
t('nuovo prodotto e scheda: «＋ Nuova sottocategoria»', /id="h3nsnuova"/.test(H3) && /id="ep_subNuova"/.test(AD) && /aggiungiSottocategoria\(S\.CATS,cid/.test(AD));
t('nuovo prodotto: avviso se il nome esiste già', /Esiste già «/.test(H3));
t('Categorie → togli sottocategoria: rinumera sub, tag e macchine', /CATEGORIE_DATI\.eliminaSottocategoria\(S,c\.id,k\+1/.test(AD));
t('prezzo: nascosto senza prezzo ammesso, visibile senza prezzo bloccato (sito e pannello)', /!\(p\.price > 0\) && !p\.hidden && !bloccata/.test(V) && /!p\.hidden&&!\(p\.price>0\)\)err\.push/.test(AD) && /!\(prezzo>0\)&&!\$\('ep_hidden'\)\.checked/.test(AD));
console.log(`\n=========== CATALOGO NEL PANNELLO: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
