/* VETRINA AUTOMATICA (2026-12-16)
   Lo Shop mette davanti da solo: fissati in primo piano, periodo dell'anno,
   novità, tendenze. Il pannello decide pesi, periodi e fissati. */
import { readFileSync } from 'fs';
import * as VA from '../assets/js/vetrina-auto.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const J = f => JSON.parse(readFileSync('data/' + f + '.json', 'utf8'));
const R = f => readFileSync(f, 'utf8');
const D = { P: J('products'), COLLEZIONI: J('collezioni') };
const giorno = s => new Date(s + 'T12:00');
const primi = (cfg, data, n = 8) => VA.ordina(D.P.filter(p => !p.hidden), VA.contesto(D, cfg, { data: giorno(data) })).slice(0, n);
const ids = l => l.map(p => p.id);

console.log('\n=== Calendario ===');
t(VA.pasqua(2027).toDateString() === new Date(2027, 2, 28).toDateString() && VA.pasqua(2026).toDateString() === new Date(2026, 3, 5).toDateString(), 'Pasqua calcolata (2026: 5 aprile, 2027: 28 marzo)');
t(VA.domenica(2027, 5, 2).getDate() === 9 && VA.domenica(2026, 5, 2).getDate() === 10, 'Festa della mamma: seconda domenica di maggio');
const att = d => VA.momentiAttivi({}, giorno(d)).map(m => m.id);
t(att('2026-12-16')[0] === 'natale', '16 dicembre: Natale');
t(att('2027-02-05')[0] === 'san-valentino', '5 febbraio: San Valentino');
t(att('2027-05-01')[0] === 'festa-mamma', '1 maggio: Festa della mamma');
t(att('2027-06-05')[0] === 'fine-scuola', '5 giugno: fine anno scolastico');
t(att('2027-03-20').includes('pasqua'), 'marzo 2027: Pasqua');
t(!att('2027-01-20').includes('natale'), 'a fine gennaio Natale è finito');
const mi = VA.momentiAttivi({}, giorno('2026-11-05')).find(m => m.id === 'natale'), mf = VA.momentiAttivi({}, giorno('2026-12-20')).find(m => m.id === 'natale');
t(mi && mf && mf.intensita > mi.intensita, 'più ci si avvicina alla festa, più il periodo conta');

console.log('\n=== Il pannello comanda ===');
t(!VA.momentiAttivi({ vetrina: { momenti: { natale: { attivo: false } } } }, giorno('2026-12-16')).some(m => m.id === 'natale'), 'un periodo spento dal pannello non conta');
t(VA.momentiAttivi({ vetrina: { momenti: { natale: { dal: '12-10', al: '12-31' } } } }, giorno('2026-12-28')).some(m => m.id === 'natale'), 'date di un periodo spostate dal pannello');
t(VA.momentiAttivi({ vetrina: { extra: [{ id: 'bf', n: { it: 'Black Friday' }, dal: '11-20', al: '11-30', parole: ['regalo'] }] } }, giorno('2026-11-25')).some(m => m.id === 'bf'), 'un periodo tuo (es. Black Friday)');
t(VA.momentiAttivi({ vetrina: { extra: [{ id: 'cap', n: { it: 'Capodanno' }, dal: '12-28', al: '01-02', parole: ['brindisi'] }] } }, giorno('2027-01-01')).some(m => m.id === 'cap'), 'periodo a cavallo d\'anno');
const pin = primi({ vetrina: { inPrimoPiano: [127, 2] } }, '2026-12-16', 2);
t(ids(pin).join() === '127,2', 'i fissati in primo piano aprono lo Shop, nell\'ordine scelto');
const conTend = ids(primi({ vetrina: { tendenze: ['calcio'], pesi: { tendenze: 6 } } }, '2026-08-01', 2));
t(conTend.includes(128) || conTend.includes(129), 'una tendenza del momento («calcio») porta su i prodotti che la contengono');
const nat = primi({}, '2026-12-16', 6);
const ctxN = VA.contesto(D, {}, { data: giorno('2026-12-16') });
t(nat.slice(0, 3).every(p => VA.punteggio(p, ctxN).motivi.some(m => m.tipo === 'stagione')), '16 dicembre: i primi prodotti sono di Natale');
const mam = primi({}, '2027-05-01', 6);
const ctxM = VA.contesto(D, {}, { data: giorno('2027-05-01') });
t(mam.slice(0, 2).every(p => VA.punteggio(p, ctxM).motivi.some(m => m.tipo === 'stagione')), '1 maggio: davanti i regali del periodo');
const ctxNov = VA.contesto(D, {}, { data: giorno('2026-12-20') });
t(VA.punteggio(D.P.find(p => p.id === 119), ctxNov).motivi.some(m => m.tipo === 'novita'), 'un prodotto creato da poco è «novità»');
const ctxTardi = VA.contesto(D, {}, { data: giorno('2027-06-20') });
t(!VA.punteggio(D.P.find(p => p.id === 119), ctxTardi).motivi.some(m => m.tipo === 'novita'), 'dopo i giorni di novità non lo è più');
const senzaFoto = VA.contesto(D, {}, { data: giorno('2026-12-16'), haFoto: () => false });
t(VA.punteggio(D.P[0], senzaFoto).motivi.some(m => m.tipo === 'foto'), 'un prodotto senza foto scende');
t(VA.impostazioni({ vetrina: { attiva: false } }).attiva === false && VA.impostazioni({}).attiva === true, 'acceso di serie, si spegne dal pannello');
const occ = VA.ordinaOccasioni([{ id: 'wedding' }, { id: 'natale' }], VA.contesto(D, {}, { data: giorno('2026-12-16') }));
t(occ[0].id === 'natale' && occ[0]._adesso && !occ[1]._adesso, '«Per ogni occasione»: quella del periodo per prima, con «Adesso»');

console.log('\n=== Sito e pannello collegati ===');
const PJ = R('assets/js/products.js'), A = R('admin.html'), PN = R('assets/js/admin/vetrina-pannello.js');
t(/if\(SORT==='rel'\)\{const vctx=vetrinaCtx\(\);if\(vctx\.s\.attiva\)res=VA\.ordina\(res,vctx\)\}/.test(PJ), 'Shop: l\'ordine «In evidenza» usa la vetrina automatica');
t(/VA\.ordinaOccasioni\(/.test(PJ) && /occ-adesso/.test(PJ), 'Shop: occasioni del periodo per prime');
t(/\['vetrina','🧭','Vetrina automatica'\]/.test(A) && /id="v-vetrina"/.test(A) && /vetrina:renderVetrina/.test(A), 'pannello: voce «Vetrina automatica»');
t(/id="vtAttiva"/.test(PN) && /id="vtPinAdd"/.test(PN) && /id="vtTend"/.test(PN) && /data-vtpeso/.test(PN) && /data-vtm=/.test(PN) && /id="vtNAdd"/.test(PN) && /id="vtData"/.test(PN), 'pannello: accensione, primo piano, tendenze, pesi, calendario, periodi tuoi, prova di una data');
t(/creato:new Date\(\)\.toISOString\(\)\.slice\(0,10\)/.test(A), 'pannello: ogni prodotto nuovo ricorda quando è stato creato');
t(J('texts').it.sortRel === 'In evidenza', 'ordine predefinito «In evidenza»');
t(/v = \(s\.CONFIG && s\.CONFIG\.vetrina\) \|\| \{\}/.test(PN) && !/tuo = \(cfg\(\)/.test(PN), 'aprire il pannello non crea modifiche da pubblicare');
t(/function fotoDi\(p\)/.test(A) && /non c\\'è più \(caricata in una sessione precedente e mai pubblicata\)/.test(A), 'pubblicazione bloccata se un prodotto punta a una foto nuova che non è né in bozza né sul sito');

console.log(`\n=========== VETRINA AUTOMATICA: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
