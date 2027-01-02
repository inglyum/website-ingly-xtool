/* Pubblicazione veloce e precisa: solo file cambiati, testi in un'unica
   richiesta, stesso generatore di pagine del build, stato in 3 passi. */
import { readFileSync } from 'node:fs';
import { generaSito, CARTELLE_GENERATE } from '../assets/js/prerender-sito.js';
const s = readFileSync('admin.html', 'utf8');
let ok = 0, ko = 0; const t = (n, c) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n); };
t('legge una volta l\'elenco dei file su GitHub', s.includes('?recursive=1'));
t('impronta git calcolata nel browser (SHA-1 "blob <n>\\0")', s.includes("crypto.subtle.digest('SHA-1'") && s.includes("'blob '+bytes.length"));
t('i file identici si saltano', /remoti\.get\(p\)===sha\)\{saltati\+\+;continue\}/.test(s));
t('i testi viaggiano dentro l\'albero (niente invio separato)', s.includes("type:'blob',content:f.text"));
t('le immagini si inviano 4 alla volta', s.includes('Math.min(4,coda.length)'));
t('pagine orfane rimosse', s.includes('CARTELLE_GENERATE.some'));
t('Admin usa lo stesso generatore del build', s.includes("import('./assets/js/prerender-sito.js')") && !s.includes('P.corpoProdotto(pr,'));
t('stato semplice in 3 passi', s.includes('function statoPub') && s.includes('id="pubStato"'));
t('niente più «tentativo N»', !s.includes("' — tentativo '"));
t('nota del commit automatica', s.includes("const auto='Aggiornamento '"));
t('anteprima nel pannello Pubblica', s.includes('id="pubPrev"'));
t('dettagli tecnici chiusi di default', /<details class="card" id="pubTec">/.test(s));
/* il generatore non modifica i dati che riceve */
const L = f => JSON.parse(readFileSync(f, 'utf8'));
const dati = { cfg: L('data/config.json'), prodotti: L('data/products.json'), categorie: L('data/categories.json'), contenuti: L('data/content.json'), testi: L('data/texts.json'), materiali: L('data/materiali.json'), tecnologie: L('data/tecnologie.json'), macchine: L('data/macchine.json'), corsi: L('data/corsi.json') };
const prima = JSON.stringify(dati);
dati.cfg.catalogo = { categorieNascoste: [dati.categorie[0].id] };
const r = generaSito(dati, readFileSync('index.html', 'utf8'));
t('genera pagine senza problemi', Object.keys(r.pagine).length > 50 && !r.problemi.length);
t('non modifica i dati ricevuti', dati.categorie.length === JSON.parse(prima).categorie.length && !dati.prodotti.some(p => p.hidden && !JSON.parse(prima).prodotti.find(q => q.id === p.id).hidden));
t('categoria nascosta: niente pagine per i suoi prodotti', !dati.prodotti.filter(p => p.cat === dati.categorie[0].id).some(p => r.pagine['product/' + p.id + '/index.html']));
t('la scheda prodotto contiene le domande frequenti', Object.entries(r.pagine).some(([k, v]) => k.startsWith('product/') && v.includes('Domande frequenti')));
t('cartelle generate dichiarate', CARTELLE_GENERATE.includes('product/'));
/* 2027-01-02: 403 da «troppi invii» scambiato per permessi insufficienti */
const pezzo = s.slice(s.indexOf('async function gh(path,opt)'), s.indexOf('/* impronte delle foto già arrivate'));
const hint = s.match(/function ghErrHint\(e\)\{[\s\S]*?\n return m\}/)[0];
const mondo = (risposte, tok = 'x') => {
  let ora = 0; const chiamate = [];
  const f = async () => { chiamate.push(ora); ora += 10; const r = risposte(chiamate.length); return { ok: r.s < 300, status: r.s, headers: { get: n => (r.h || {})[n] ?? null }, text: async () => r.b || '', json: async () => ({ sha: 'a' }) } };
  const fatto = new Function('fetch', 'API', 'ghH', 'sleep', 'Date', 'SET', 'token', pezzo + hint + ';return {ghScrivi,ghErrHint,GH_RITMO}')(f, () => '', () => ({}), async ms => { ora += ms }, { now: () => ora }, { owner: 'o', repo: 'r' }, () => tok);
  return { ...fatto, chiamate, get ora() { return ora } };
};
{
  const m = mondo(() => ({ s: 201 }));
  for (let i = 0; i < 300; i++) await m.ghScrivi('/git/blobs', {});
  const c = m.chiamate; let peggio = 0; for (let i = 0; i < c.length; i++) peggio = Math.max(peggio, c.filter(x => x >= c[i] && x < c[i] + 60000).length);
  t('300 foto: mai più di 70 invii al minuto', c.length === 300 && peggio <= 70);
  const l = mondo(n => n === 3 ? { s: 403, h: { 'retry-after': '40' }, b: 'You have exceeded a secondary rate limit' } : { s: 201 });
  for (let i = 0; i < 5; i++) await l.ghScrivi('/git/blobs', {});
  t('limite di GitHub: aspetta quanto chiede e riprende', l.chiamate.length === 6 && l.chiamate[3] - l.chiamate[2] >= 40000);
  const er = async r => { const w = mondo(() => r); try { await w.ghScrivi('/git/blobs', {}) } catch (e) { return w.ghErrHint(e) } };
  t('limite lungo: dice che il token va bene', /^Il token va bene/.test(await er({ s: 403, h: { 'retry-after': '1800' }, b: 'secondary rate limit' })) && /30 minuti/.test(await er({ s: 403, h: { 'retry-after': '1800' } })));
  t('permessi davvero mancanti: lo dice', /^Permessi insufficienti/.test(await er({ s: 403, b: '{"message":"Resource not accessible by personal access token"}' })));
  t('altro rifiuto: riporta le parole di GitHub', /«Repository was archived/.test(await er({ s: 403, b: '{"message":"Repository was archived so is read-only."}' })));
}
t('le foto già inviate non si rispediscono', s.includes('giaSu.has(sha)') && s.includes("segnaInviate(null)"));
t('le foto in bozza resistono alla ricarica', s.includes('await ripristinaMedia()') && s.includes("indexedDB.open('ingly_admin'"));
t('«Controlla ora» prova davvero a scrivere', s.includes('prova di scrittura INGLY'));
console.log(`\n=========== PUBBLICAZIONE VELOCE: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
