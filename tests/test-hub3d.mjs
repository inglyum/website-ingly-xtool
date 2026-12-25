/* PRODOTTI 3D (staging) — calcoli, controlli, import/export, sicurezza.
   I dati del modulo restano privati: niente nel repository pubblico. */
import { readFileSync, readdirSync } from 'fs';
import * as H from '../assets/js/hub3d/hub-dati.js';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const R = f => readFileSync(f, 'utf8');
const base = (extra = {}) => H.normalizza(Object.assign({ sku: 'T-1', name: 'Prova', machine: 'F1' }, extra));
const conProd = (prod, extra = {}) => { const p = base(extra); Object.assign(p.produzione, prod); return p; };

console.log('\n=== Costi e prezzi ===');
const p1 = conProd({ p2s: Object.assign(base().produzione.p2s, { ore: 2, grammi: 60 }), minutiLavoro: 10, packaging: 0.5, licenzaCosto: 0, componentiCosto: 0 });
t(H.costo(p1, 'p2s') === 5.5, 'costo = (2 h × 0,65 + 60 g × 18 €/kg) × 1,05 scarto + 10 min × 15 €/h + 0,50 € = 5,50 €');
const pr = H.prezzi(5.5);
t(pr.netto === 11 && pr.sito === 13.42 && pr.utile === 5.5, 'margine 50% sul prezzo: netto 11,00 €, sito con IVA 13,42 €, utile 5,50 €');
t(pr.etsy === 16.22, 'Etsy: (11 + 0,35) / (1/1,22 − 12%) = 16,22 € (commissione sul prezzo pagato, fisso una volta)');
t(H.prezzi(5.5, { modo: 'ricarico', margine: 50 }).netto === 8.25, 'ricarico 50% sul costo: netto 8,25 € (diverso dal margine)');
t(H.parametri({ margine: 100 }).margine === 50 && H.parametri({ etsyPct: 120 }).etsyPct === 12, 'margine del 100% o commissione oltre il 100%: rifiutati');
const pNull = conProd({ p2s: Object.assign(base().produzione.p2s, { ore: 2, grammi: 60 }), minutiLavoro: 10, packaging: null, licenzaCosto: 0, componentiCosto: 0 });
t(H.costo(pNull, 'p2s') === null && H.prezzi(null) === null, 'un dato mancante (imballo) rende il costo null, mai zero');
t(H.normalizza({ sku: 'X', name: 'Y', width: '' }).misure.x === null && H.normalizza({ sku: 'X', name: 'Y', width: 0 }).misure.x === 0, 'campo vuoto = null; 0 scritto = 0');
const pv = H.preventivo(p1, 3, { spedizione: 6.9 });
t(pv.merce === 40.26 && pv.totale === 47.16, 'preventivo 3 pezzi: 40,26 € + spedizione 6,90 € una volta = 47,16 €');
t(H.preventivo(p1, 3).totale === null, 'senza spedizione nota il totale resta da definire');

console.log('\n=== Stima dichiarata ===');
const cc = conProd({ p2s: Object.assign(base().produzione.p2s, { ore: 1, grammi: 20 }) }, { source: 'https://makerworld.com/en/models/1', license: 'BY' });
cc.fonte.venditaFisica = 'Autorizzata';
const st = H.stima(cc, 'p2s');
t(st && st.ipotesi.includes('lavoro 10 min') && st.ipotesi.includes('imballo 0.5 €') && st.daProfiloAutore, 'stima: usa le ipotesi dichiarate e lo dice');
t(H.costo(cc, 'p2s') === null && H.prezzoMostrato(cc).tipo === 'stima', 'senza dati veri il prezzo mostrato è una «stima», mai un prezzo');
const nc = conProd({ p2s: Object.assign(base().produzione.p2s, { ore: 1, grammi: 20 }) }, { license: 'BY-NC' });
t(H.stima(nc, 'p2s') === null, 'licenza non commerciale: nessuna stima (la licenza non è gratuita né consentita)');
const comp = conProd({ p2s: Object.assign(base().produzione.p2s, { ore: 1, grammi: 20 }) }, { license: 'CC0' }); comp.fonte.venditaFisica = 'Autorizzata'; comp.componenti = '4 cuscinetti';
t(H.stima(comp, 'p2s') === null, 'componenti da comprare senza costo: nessuna stima');
const man = base({ price: 25 });
t(H.prezzoMostrato(man).tipo === 'manuale' && H.prezzoMostrato(man).valore === 25, 'il prezzo manuale ha la precedenza');

console.log('\n=== Macchine ===');
t(JSON.stringify(H.compatibilita('F1/F2 Ultra').ids) === '["f1-ultra","f2-ultra"]', '«F1/F2 Ultra» = F1 Ultra + F2 Ultra');
t(JSON.stringify(H.compatibilita('P2/P2S').ids) === '["p2","p2s"]' && JSON.stringify(H.compatibilita('RA2/RA3').ids) === '["ra2-pro","ra3"]', 'P2/P2S e RA2/RA3 riconosciuti');
t(H.compatibilita('D1 Pro').ids.length === 0 && H.compatibilita('D1 Pro').escluse[0] === 'd1 pro' && H.compatibilita('M1 Ultra, F2').ids.join() === 'f2', 'macchine escluse scartate, multi-compatibili tenuti');
t(H.compatibilita('X1').ids.join() === 'x1' && H.compatibilita('F2 e X1').ids.join() === 'f2,x1' && H.compatibilita('X1 Carbon').ids.length === 0, 'xTool X1 riconosciuta; «X1 Carbon» (stampante Bambu) no');
t(H.MACCHINE.find(m => m.id === 'omni-o1').nome === 'xTool O1 Omni Printer' && !H.MACCHINE.find(m => m.id === 'ra2-pro').verificato, 'nomi ufficiali verificati (O1 Omni Printer); RA2 Pro segnato da verificare');

console.log('\n=== Fonte, licenza, controlli ===');
t(H.idFonte('https://3dfinder.io/model/makerworld/668511-xtool-f1-ultra-jigs') === 'makerworld:668511' && H.idFonte('https://polyzon.org/en/model/makerworld/mw-1879297') === 'makerworld:1879297' && H.idFonte('https://makerworld.com/en/models/42') === 'makerworld:42', 'id del modello sorgente da MakerWorld e aggregatori');
const g0 = base();
t(H.blocchi(g0).includes('Licenza') && H.blocchi(g0).includes('Foto') && H.blocchi(g0).includes('Slicing e costi') && H.blocchi(g0).includes('Approvazione'), 'una scheda nuova ha tutti i blocchi');
t(!H.puoAvanzare(g0, 'prototipo') && H.puoAvanzare(Object.assign(base(), { provenienza: 'Progetto originale' }), 'licenza'), 'non si salta di fase senza i controlli');
t(H.blocchi(Object.assign(base(), { provenienza: 'Progetto originale' }), { etsy: true }).includes('Etsy'), 'Etsy: serve l\'approvazione separata');
t(H.bozze([g0], 'sito').length === 0, 'le bozze escludono le schede con blocchi');

console.log('\n=== Import, doppioni, sicurezza ===');
const u = H.unisci([base()], [{ sku: 'T-1', name: 'doppio' }, { sku: 'T-2', name: 'A', source: 'https://makerworld.com/en/models/9' }, { sku: 'T-3', name: 'B', source: 'https://3dfinder.io/model/makerworld/9-x' }, { sku: '', name: 'senza sku' }]);
t(u.aggiunti.join() === 'T-2' && u.scartati.length === 3, 'doppioni per SKU e per modello sorgente scartati; righe senza SKU scartate');
const csv = H.leggiCSV('SKU;Prodotto;Note\n"A-1";"Dima ""pro"", nuova";"riga1\nriga2"\nA-2;Seconda;\n');
t(csv.length === 2 && csv[0].Prodotto === 'Dima "pro", nuova' && csv[0].Note === 'riga1\nriga2' && csv[1].Note === null, 'CSV con virgolette, punto e virgola e a capo');
let errore = ''; try { H.leggiJSON('{"altro":1}'); } catch (e) { errore = e.message; }
t(/Formato non riconosciuto/.test(errore), 'JSON non valido: errore chiaro, nessun import');
let err2 = ''; try { H.leggiJSON('non json'); } catch (e) { err2 = e.message; }
t(/non leggibile/.test(err2), 'file non JSON: errore chiaro');
const v5 = H.leggiJSON(JSON.stringify({ items: [{ sku: 'V', name: 'v5' }], settings: { kg: 20, hour: 1, labor: 15, waste: 5, margin: 40, vat: 22, fee: 12, fixed: 0.35 } }));
t(v5.voci.length === 1 && v5.parametri.kg === 20 && v5.parametri.margine === 40, 'backup del prototipo V5/V5.1 importabile');
t(H.urlSicuro('javascript:alert(1)') === '' && H.urlSicuro('http://x.it') === '' && H.urlSicuro('https://x.it/a') === 'https://x.it/a', 'link: solo https (niente javascript:)');
t(!H.fotoSicura('data:image/svg+xml;base64,PHN2Zz4=') && !H.fotoSicura('data:text/html;base64,AA==') && H.fotoSicura('data:image/webp;base64,AAAA'), 'foto: solo JPEG/PNG/WebP (niente SVG o HTML)');
const os = H.perInglyOS([p1, g0], {});
t(os.righe === 1 && os.esclusi.join() === 'T-1' && /^Nome;Descrizione;Prezzo;Costo;Categoria;SKU/.test(os.testo), 'export INGLY OS: colonne del suo import, solo schede con costo vero');
t(H.bozze([Object.assign(p1, { approvato: true })], 'sito').every(b => b.pubblicato === false && b.visibilita === 'privata'), 'le bozze esportate non sono mai pubblicate');

console.log('\n=== Pannello e privacy ===');
const A = R('admin.html'), PN = R('assets/js/admin/hub3d-pannello.js');
t(/\['hub3d','🧩','Prodotti 3D'\]/.test(A) && /hub3d:renderHub3d/.test(A) && /id="v-hub3d"/.test(A), 'voce «Prodotti 3D» nel pannello originale');
t(!/'hub3d'/.test((A.match(/const FILES=\[[^\]]*\]/) || [''])[0]), 'i dati dei Prodotti 3D non sono tra i file che «Pubblica» manda su GitHub');
t(!readdirSync('data').some(f => /hub3d|prodotti-3d/i.test(f)), 'nessun catalogo Prodotti 3D nella cartella dati pubblica');
t(/indexedDB\.open\(DB/.test(PN) && !/api\.github\.com|\/git\/|gh\(/.test(PN), 'il modulo salva nel browser e non parla con GitHub');
const senzaEsc = (PN.match(/\$\{p\.(titolo|descrizione|fonte|note|sku|materiale)[^}]*\}/g) || []).filter(x => !/esc\(|euro\(|chipMacchine|licBadge|foto\(/.test(x));
t(senzaEsc.length === 0, 'ogni testo di una scheda passa da esc() prima di entrare nella pagina' + (senzaEsc.length ? ': ' + senzaEsc.slice(0, 3).join(' ') : ''));
t(/rel="noopener noreferrer"/.test(PN) && /H\.urlSicuro\(x\.url\)/.test(PN), 'link esterni sicuri (https, noopener)');
const PNcodice = PN.replace(/\/\*[\s\S]*?\*\//g, '');
t(/Acquisto non disponibile/.test(PN) && !/checkout|stripe|wa\.me/i.test(PNcodice), 'anteprima shop senza checkout (nessun pagamento, carrello o WhatsApp nel codice)');

console.log('\n=== Fonte: link e autore non si perdono (bug 2026-12-17) ===');
{
  const r = { sku: 'T-F', titolo: { it: 'Prova', en: 'Test' }, fonte: { url: 'https://makerworld.com/en/models/997762', autore: 'Autore Prova', licenza: 'BY-SA', venditaFisica: 'Autorizzata' } };
  const n = H.normalizza(r), n2 = H.normalizza(JSON.parse(JSON.stringify(n)));
  t(n.fonte.url === r.fonte.url && n.fonte.autore === 'Autore Prova' && n.fonte.piattaforma === 'MakerWorld', 'normalizza legge fonte.url e fonte.autore (formato attuale)');
  t(n2.fonte.url === r.fonte.url && n2.fonte.autore === 'Autore Prova', 'una scheda salvata di nuovo conserva link e autore');
  t(H.normalizza({ sku: 'V', name: 'Vecchio', source: 'https://www.printables.com/model/1', author: 'A' }).fonte.autore === 'A', 'i formati vecchi (source/author) restano leggibili');
  const rotta = JSON.parse(JSON.stringify(n)); rotta.fonte.url = null; rotta.fonte.autore = null; rotta.fonte.piattaforma = null; rotta.note = 'scritta dal titolare';
  const u = H.unisci([rotta], [Object.assign({}, r, { note: 'dal file' })]);
  const e = u.catalogo.find(x => x.sku === 'T-F');
  t(u.aggiunti.length === 0 && u.completati.join() === 'T-F' && e.fonte.url === r.fonte.url && e.fonte.autore === 'Autore Prova', 'reimportando il file si completano link e autore mancanti');
  t(e.note === 'scritta dal titolare', 'il completamento non sovrascrive nient\'altro');
  const altra = JSON.parse(JSON.stringify(n)); altra.fonte.autore = 'Corretto a mano';
  t(H.unisci([altra], [r]).catalogo[0].fonte.autore === 'Corretto a mano', 'un autore già scritto non viene cambiato');
}

console.log('\n=== Dalla scheda allo Shop (prodotto nascosto) ===');
{
  const CATS = JSON.parse(R('data/categories.json')), PS = JSON.parse(R('data/products.json'));
  const sch = (extra = {}) => H.normalizza(Object.assign({ sku: 'T-SITO', name: 'Dima di prova', machine: 'F2', grams: 36, p2: 2.1,
    source_url: 'https://makerworld.com/en/models/1', license: 'BY-SA', rights: 'Autorizzata' }, extra));
  const a = H.perSito(sch(), { P: PS, CATS, oggi: '2026-12-17' });
  t(a.ok && a.prodotto.hidden === true && a.prodotto.hub3d === 'T-SITO' && a.prodotto.id === Math.max(...PS.map(p => p.id)) + 1, 'crea un prodotto NASCOSTO, con id nuovo e legato alla scheda');
  t(a.ok && a.prodotto.cat === 'accessori-xtool' && a.prodotto.sub === 2, 'una dima per F2 va in «Accessori per xTool» › Serie F (sub da 1)');
  t(a.ok && a.prodotto.price > 0 && a.prodotto.price >= a.prezzo.valore && /\.90$/.test(a.prodotto.price.toFixed(2)), 'prezzo mai sotto il calcolo, arrotondato a ,90');
  t(a.ok && a.prodotto.desc.it.includes(H.NOTA_COMPAT.it) && a.prodotto.mat === 'PLA', 'nota «accessorio compatibile, non originale» e materiale valido');
  const o = H.perSito(sch({ machine: 'O1 Omni' }), { P: PS, CATS });
  t(o.ok && o.prodotto.sub === 1, 'O1 Omni → sottocategoria 1');
  const ul = H.perSito(sch({ machine: 'F2 Ultra' }), { P: PS, CATS });
  t(ul.ok && ul.prodotto.sub === 3 && CATS.find(c => c.id === 'accessori-xtool').sub[2].it.includes('F2 Ultra'), 'F2 Ultra → sottocategoria 3 (famiglia Ultra, 220 × 220)');
  const p3 = H.perSito(sch({ machine: 'P3' }), { P: PS, CATS });
  t(p3.ok && p3.prodotto.sub === 4, 'P3 → sottocategoria 4');
  const u = H.perSito(sch({ machine: 'universale' }), { P: PS, CATS });
  /* 2026-12-25: gli universali vanno sotto «Accessori per xTool» e compaiono in ogni macchina */
  const cx = CATS.find(c => c.id === 'accessori-xtool');
  t(u.ok && u.prodotto.cat === 'accessori-xtool' && u.prodotto.sub === cx.sub.length && /Universali/.test(cx.sub[u.prodotto.sub - 1].it) && JSON.stringify(u.prodotto.mx) === '["universale"]' && !u.prodotto.desc.it.includes(H.NOTA_COMPAT.it), 'un universale va in Accessori per xTool › Universali (mx universale), senza nota xTool');
  t(JSON.stringify(ul.prodotto.mx) === '["f2-ultra"]' && JSON.stringify(p3.prodotto.mx) === '["p3"]' && JSON.stringify(o.prodotto.mx) === '["omni-o1"]', '«Metti nel sito» porta le macchine della scheda nel prodotto (p.mx)');
  const fam = H.perSito(sch({ machine: 'F1/F2 Ultra' }), { P: PS, CATS });
  t(fam.ok && JSON.stringify(fam.prodotto.mx) === '["f1-ultra","f2-ultra"]', 'più macchine: tutte in p.mx');
  const ignota = H.perSito(sch({ machine: 'P2S' }), { P: PS, CATS });
  t(ignota.ok && !ignota.prodotto.mx && ignota.prodotto.sub === 4, 'macchina non in «Quale xTool hai?» (P2S): niente p.mx, resta la sottocategoria P3');
  const v = H.perSito(sch({ rights: 'Vietata' }), { P: PS, CATS });
  t(!v.ok && /licenza/i.test(v.motivo), 'licenza che vieta la vendita: nessun prodotto');
  const d = H.perSito(sch(), { P: PS.concat([{ id: 999, hub3d: 'T-SITO' }]), CATS });
  t(!d.ok && d.esistente === 999, 'una scheda già nel sito non crea doppioni');
  const n = H.perSito(sch({ grams: null, p2: null }), { P: PS, CATS });
  t(!n.ok && /prezzo/i.test(n.motivo), 'senza tempi, grammi o prezzo manuale non si crea (un dato mancante non vale zero)');
  t(PS.filter(p => p.hub3d).every(p => CATS.some(c => c.id === p.cat)), 'i prodotti già creati dalle schede hanno una categoria esistente');
  t(/function mettiNelSito/.test(PN) && /s\.P\.push\(r\.prodotto\)/.test(PN) && /markDirty/.test(PN) && /editProd/.test(PN) && /confirm\(/.test(PN), 'il pannello aggiunge alla bozza con conferma e apre l\'editor prodotto per le foto');
}

// 2026-12-21: scheda «Nel sito» — i prodotti 3D del catalogo del sito, stessa regola della pagina Stampa 3D
{
  const pan = R('assets/js/admin/hub3d-pannello.js'), s3 = R('assets/js/stampa3d.js');
  t(/import \{ materiale3d \} from '\.\.\/stampa3d\.js'/.test(pan) && /export const prodotti3d = [^\n]*materiale3d\(p\)/.test(s3), 'Nel sito: pannello e pagina Stampa 3D usano la stessa regola (materiale3d)');
  t(/\['nelsito', '🛒 Nel sito/.test(pan) && /VISTA = 'nelsito'/.test(pan), 'Nel sito: è la prima scheda e si apre di default');
  t(/s\.P\.filter\(materiale3d\)/.test(pan) && !/s\.P\.(push|splice)\([^)]*\)[^\n]*vistaSito/.test(pan), 'Nel sito: legge il catalogo del sito (anche i nascosti) senza modificarlo');
  t(/Design: ' \+ esc\(b\.autore/.test(pan) && /solo pezzo stampato/.test(pan), 'Nel sito: i design MakerWorld mostrano il credito all\'autore');
  const { materiale3d } = await import('../assets/js/stampa3d.js');
  t(materiale3d({ mat: 'PLA' }) && materiale3d({ mat: 'PETG' }) && materiale3d({ mat: 'Resina 3D' }) && !materiale3d({ mat: 'Legno' }) && !materiale3d(null), 'Nel sito: riconosce i materiali da stampa 3D (PLA, PETG, «3D»)');
}

// 2026-12-21: ripartire da zero — nuovo prodotto 3D, svuota catalogo privato, numeri non riusati
{
  const pan = R('assets/js/admin/hub3d-pannello.js'), dati = R('assets/js/hub3d/hub-dati.js');
  t(/id="h3wnuovo"/.test(pan) && /function nuovoProdotto3D\(s\)/.test(pan) && /hidden: true, creato: oggi\(\)/.test(pan), 'Nel sito: «＋ Nuovo prodotto 3D» crea il prodotto nascosto e apre la scheda');
  t(/Nessun prodotto 3D nel sito, per ora/.test(pan), 'Nel sito: messaggio chiaro quando non ci sono prodotti');
  t(/id="h3svuota"/.test(pan) && /prima-di-svuotare-/.test(pan), 'Import/Export: svuota il catalogo privato solo dopo aver scaricato il backup');
  t(/idMinimo = 0 \} = \{\}\)/.test(dati) && /Math\.max\(\+idMinimo \|\| 0,/.test(dati) && /idMinimo: \(s\.CONFIG && \+s\.CONFIG\.ultimoIdProdotto\)/.test(pan), '«Metti nel sito» non riusa i numeri dei prodotti eliminati');
  const H2 = await import('../assets/js/hub3d/hub-dati.js');
  const r = H2.perSito(H2.normalizza({ sku: 'X-1', titolo: { it: 'Prova' }, categoria: 'xTool', provenienza: 'Progetto originale', prezzoManuale: 12, fonte: { venditaFisica: 'Autorizzata' } }), { P: [{ id: 5 }], CATS: [{ id: 'accessori-xtool', sub: [{ it: 'a' }] }, { id: 'stampa-3d', sub: [{ it: 'b' }] }], idMinimo: 181 });
  t(!r.ok || r.prodotto.id === 182, 'perSito con idMinimo 181 → prodotto #182' + (r.ok ? '' : ' (scheda non idonea: ' + r.motivo + ')'));
}

console.log(`\n=========== PRODOTTI 3D: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
