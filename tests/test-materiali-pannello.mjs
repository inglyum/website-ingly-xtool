/* LAB → MATERIALI NEL PANNELLO (2026-12-01): le foto dei materiali si vedono
   e si cambiano dal pannello; si aggiungono e si tolgono materiali. */
import { readFileSync } from 'fs';
import * as MD from '../assets/js/admin/materiali-dati.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const MAT = () => J('materiali').materiali;

console.log('\n=== Online, nuovo materiale, eliminazione ===');
const L = MAT();
t(L.every(MD.online), 'i materiali di adesso risultano tutti online (' + L.length + ')');
t(!MD.online({ id: 'x', stato: 'bozza' }) && !MD.online({ id: 'x', stato: 'archiviato' }) && MD.online({ id: 'x', stato: 'pubblicato' }),
  'bozza e archiviato non sono sul sito (stessa regola di lab.js)');
t(MD.slug('Bambù e Sughero!') === 'bambu-e-sughero', 'identificativo pulito dal nome');
const n = MD.nuovoMateriale(L, { it: 'Sughero', en: 'Cork' });
t(n.id === 'sughero' && n.cat === 'Sughero' && n.stato === 'bozza' && n.n.en === 'Cork', 'nuovo materiale: id stabile, in bozza');
let doppio = false; try { MD.nuovoMateriale(L, { it: 'legno' }); } catch (e) { doppio = true; }
t(doppio, 'nome già usato: rifiutato');
let vuoto = false; try { MD.nuovoMateriale(L, { it: '  ' }); } catch (e) { vuoto = true; }
t(vuoto, 'nome vuoto: rifiutato');
t(MD.nuovoMateriale([...L, { id: 'sughero', n: { it: 'Altro' } }], { it: 'Sughero' }).id === 'sughero-2', 'id già preso: ne crea uno nuovo');

const D = { MAT: MAT(), P: J('products'), TEC: J('tecnologie').tecnologie };
const u = MD.usiDi(D, D.MAT.find(m => m.id === 'legno'));
t(u.prodotti.length > 0 && u.tecnologie.length > 0, 'usi del legno: prodotti e tecnologie');
let bloccato = false; try { MD.elimina(D, 'legno'); } catch (e) { bloccato = /Togli dal sito/.test(e.message); }
t(bloccato && D.MAT.some(m => m.id === 'legno'), 'un materiale usato dai prodotti non si elimina (si propone «Togli dal sito»)');
const libero = D.MAT.find(m => !D.P.some(p => p.mat === m.cat));
if (libero) {
  MD.elimina(D, libero.id);
  t(!D.MAT.some(m => m.id === libero.id) && D.TEC.every(x => !(x.materiali || []).includes(libero.id)),
    'eliminato «' + libero.id + '»: tolto anche dalle tecnologie');
} else t(true, 'nessun materiale senza prodotti da provare');
t(MD.colori({ grad: '#e8d5b0,#c9a876' }).join() === '#e8d5b0,#c9a876' && MD.colori({ grad: 'rosso' }).length === 2, 'colori di riserva sempre validi');

console.log('\n=== Collegamento al pannello e al sito ===');
const A = readFileSync('admin.html', 'utf8');
const UI = readFileSync('assets/js/admin/materiali-pannello.js', 'utf8');
const MI = readFileSync('assets/js/admin/mappa-immagini.js', 'utf8');
t(/<script src="assets\/js\/admin\/materiali-pannello\.js"><\/script>/.test(A) && /window\.MATERIALI_DATI = MATD/.test(A), 'scheda Materiali caricata dal pannello');
t(/if\(window\.__inglyMateriali\)return window\.__inglyMateriali\.render\(B\);/.test(A), 'Lab → Materiali usa la scheda visiva');
t(/data-lmv-sost/.test(UI) && /data-lmv-lib/.test(UI) && /data-lmv-togli/.test(UI) && /addEventListener\('drop'/.test(UI), 'foto: sostituisci, libreria, togli, trascina');
t(/lmvNuovo/.test(UI) && /data-lmv-del/.test(UI) && /data-lmv-on/.test(UI), 'aggiungi, elimina, online sì/no');
t(/window\.__inglyMappa\.apri\(chiave, azione/.test(UI) && /window\.__inglyMappa = \{ render, stato, apri(, caricaFisse)? \}/.test(MI), 'stesso confronto «Ora / Nuova» della pagina «Immagini del sito»');
t(/data-lmp=/.test(UI) && /prezzo = el\.value === '' \? null/.test(UI), 'prezzi: campo vuoto = «su richiesta», mai zero');
t(!/token/i.test(UI) && !/api\.github/.test(UI), 'nessun token né chiamata a GitHub nella scheda');
const LU = readFileSync('assets/js/lab-ui.js', 'utf8');
t(/const file = String\(m\.img \|\| \(g && g\.src\) \|\| ''\)/.test(LU) && /fotoDi\(m\)\{ return m\.img \|\| \(Array\.isArray\(m\.galleria\)/.test(UI),
  'il pannello mostra la stessa foto della pagina Materiali (m.img, poi la galleria)');
t(/m\.stato !== 'bozza' && m\.stato !== 'archiviato'/.test(readFileSync('assets/js/lab.js', 'utf8')), '«Togli dal sito» = archiviato: il sito lo nasconde');

console.log(`\n=========== MATERIALI NEL PANNELLO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
