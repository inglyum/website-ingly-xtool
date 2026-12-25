/* =========================================================================
   PRODOTTI 3D — dati, calcoli e controlli (modulo puro, niente DOM)
   -------------------------------------------------------------------------
   Base funzionale: prototipo «3D Product Hub V5.1». Qui diventa un modulo
   del pannello originale. Regole del mandato:
   - i dati mancanti restano null (mai trasformati in 0);
   - nessun prodotto si pubblica da qui: le esportazioni sono bozze;
   - fonte, licenza e permessi vanno provati, altrimenti la scheda è bloccata;
   - costi e prezzi sono SUGGERITI, mai definitivi senza validazione.
   I dati (costi, licenze, bozze) NON vanno nel repository pubblico: vivono
   nel browser (IndexedDB) e nei backup esportati.
   Test: tests/test-hub3d.mjs
   ========================================================================= */

export const VERSIONE = 1;

/* ---------- macchine ---------- */
/* Nomi verificati su https://www.xtool.com/ il 2026-12-16 (homepage, schede prodotto).
   RA2 Pro non compare sul sito attuale: resta «da verificare». */
export const VERIFICA_NOMI = { fonte: 'https://www.xtool.com/', data: '2026-12-16' };
export const MACCHINE = [
  { id: 'omni-o1', nome: 'xTool O1 Omni Printer', alias: ['o1 omni', 'omni o1', 'o1', 'omni', 'o1 omni printer'], verificato: true },
  { id: 'f2-ultra-uv', nome: 'xTool F2 Ultra UV', alias: ['f2 ultra uv'], verificato: true },
  { id: 'f2-ultra', nome: 'xTool F2 Ultra', alias: ['f2 ultra'], verificato: true },
  { id: 'f2', nome: 'xTool F2', alias: ['f2'], verificato: true },
  { id: 'p3', nome: 'xTool P3', alias: ['p3'], verificato: true },
  { id: 'p2s', nome: 'xTool P2S', alias: ['p2s'], verificato: true },
  { id: 'p2', nome: 'xTool P2', alias: ['p2'], verificato: true },
  /* X1: in laboratorio (data/macchine.json); nome dalla pagina prodotto xtool.eu, 2026-12-17.
     «X1 Carbon» nei tag MakerWorld è una stampante Bambu: non corrisponde (alias esatto). */
  { id: 'x1', nome: 'xTool X1', alias: ['x1'], verificato: true, fonte: 'https://www.xtool.eu/products/xtool-x1-laser-cutter-and-engraver' },
  { id: 'f1-ultra', nome: 'xTool F1 Ultra', alias: ['f1 ultra'], verificato: true },
  { id: 'f1', nome: 'xTool F1', alias: ['f1'], verificato: true },
  { id: 's1', nome: 'xTool S1', alias: ['s1'], verificato: true },
  { id: 'm2', nome: 'xTool M2', alias: ['m2'], verificato: true },
  { id: 'ra3', nome: 'xTool RA3', alias: ['ra3'], verificato: true },
  { id: 'ra2-pro', nome: 'xTool RA2 Pro', alias: ['ra2 pro', 'ra2'], verificato: false },
  { id: 'wonderpress', nome: 'xTool WonderPress', alias: ['wonderpress', 'wonder press'], verificato: true },
  { id: 'universale', nome: 'Universale', alias: ['universale', 'universal', 'tutte'], verificato: true },
];
export const ESCLUSE = ['d1', 'd1 pro', 'm1', 'm1 ultra', 'f1 lite', 'smart press'];
const pulisci = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^xtool\s+/, '').replace(/\s+/g, ' ').trim();

/**
 * «F1/F2 Ultra», «RA2/RA3», «F1 Ultra / RA2», «O1 Omni» → id delle macchine.
 * «F1/F2 Ultra» vale F1 Ultra + F2 Ultra (il suffisso si distribuisce);
 * «F1/F2» vale F1 + F2. Restituisce anche ciò che non si riconosce.
 */
export function compatibilita(testo){
  const t = pulisci(testo);
  if (!t) return { ids: [], ignote: [], escluse: [] };
  const ids = new Set(), ignote = [], escluse = [];
  for (const blocco of t.split(/\s*[,;+]\s*|\s+\/\s+|\s+e\s+/)) {
    const pezzi = blocco.split('/').map(x => x.trim()).filter(Boolean);
    const suff = pezzi.length > 1 ? (pezzi[pezzi.length - 1].match(/\s+(ultra uv|ultra|pro|omni)$/) || [])[1] : null;
    pezzi.forEach((pz, i) => {
      let nome = pz;
      if (suff && i < pezzi.length - 1 && !/\s/.test(pz)) nome = pz + ' ' + suff;
      if (ESCLUSE.includes(nome)) { escluse.push(nome); return; }
      const m = MACCHINE.find(mm => mm.alias.includes(nome));
      if (m) ids.add(m.id); else ignote.push(nome);
    });
  }
  return { ids: [...ids], ignote, escluse };
}
export const nomeMacchina = id => (MACCHINE.find(m => m.id === id) || { nome: id }).nome;

/* ---------- valori ---------- */
export const presente = v => v !== null && v !== undefined && v !== '';
export const numero = v => (presente(v) && Number.isFinite(Number(v)) && Number(v) >= 0) ? Number(v) : null;
const testo = v => (v == null ? '' : String(v)).trim();
const lingue = v => (v && typeof v === 'object') ? { it: testo(v.it), en: testo(v.en) } : { it: testo(v), en: '' };

export const STATI = [
  { id: 'ricerca', nome: 'Ricerca' }, { id: 'licenza', nome: 'Licenza' }, { id: 'prototipo', nome: 'Prototipo' },
  { id: 'qc', nome: 'Controllo qualità' }, { id: 'approvazione', nome: 'Approvazione' }, { id: 'pronto', nome: 'Pronto' },
];
export const PROVENIENZE = ['Idea non verificata', 'Modello individuato', 'Modello verificato', 'Progetto originale'];
export const DIRITTI = ['Da verificare', 'Autorizzata', 'Vietata'];

/* ---------- fonte ---------- */
/** «makerworld:668511» da un URL MakerWorld/Printables/Thingiverse/3dfinder/polyzon. */
export function idFonte(url){
  const u = String(url || '');
  let m = u.match(/makerworld(?:\.com\/[a-z-]*\/?models\/|\/mw-|\/)(\d+)/i);
  if (m) return 'makerworld:' + m[1];
  if ((m = u.match(/printables\.com\/(?:[a-z]{2}\/)?model\/(\d+)/i))) return 'printables:' + m[1];
  if ((m = u.match(/thingiverse\.com\/thing:(\d+)/i))) return 'thingiverse:' + m[1];
  if ((m = u.match(/support\.xtool\.com\/article\/(\d+)/i))) return 'xtool-support:' + m[1];
  if ((m = u.match(/atomm\.com\/[^?#]*?(\d{3,})/i))) return 'atomm:' + m[1];
  return '';
}
export const urlSicuro = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : '';
export const fotoSicura = x => typeof x === 'string' && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(x) || /^img\/[\w./-]+\.(webp|png|jpe?g)$/i.test(x));

/* ---------- normalizzazione ---------- */
/**
 * Una scheda nel formato del modulo, da qualsiasi fonte: V5.1 (campi piatti
 * name/machine/p2/a1…), Excel del catalogo, CSV o backup di questo modulo.
 * Non inventa nulla: ciò che manca resta null.
 */
export function normalizza(r = {}){
  const g = (...k) => { for (const x of k) if (presente(r[x])) return r[x]; return null; };
  const compTesto = testo(g('compatibilitaTesto', 'machine', 'Macchina', 'macchina'));
  const comp = Array.isArray(r.compatibilita) && r.compatibilita.length ? { ids: r.compatibilita.filter(id => MACCHINE.some(m => m.id === id)), ignote: [], escluse: [] } : compatibilita(compTesto);
  const p = (o, k) => (o && typeof o === 'object' ? o[k] : null);
  /* fonte.url / fonte.autore: formato attuale (oggetto «fonte»); source/author: formati
     vecchi. Bug fino al 2026-12-17: si leggevano solo i vecchi, e ogni scheda
     salvata o importata perdeva link e autore. */
  const fonteUrl = testo(p(r.fonte, 'url') ?? g('fonteUrl', 'source', 'Fonte / ricerca') ?? (typeof r.fonte === 'string' ? r.fonte : null));
  const prov = testo(g('provenienza', 'kind', 'Tipo dato'));
  const cat = testo(g('categoria', 'category')) || (comp.ids.length === 1 && comp.ids[0] === 'universale' ? 'Universali' : 'xTool');
  const out = {
    sku: testo(g('sku', 'SKU')),
    idFonte: testo(r.idFonte) || idFonte(fonteUrl),
    categoria: ['xTool', 'Universali'].includes(cat) ? cat : 'xTool',
    compatibilita: comp.ids,
    compatibilitaTesto: compTesto,
    compatibilitaDaVerificare: comp.ignote,
    compatibilitaEscluse: comp.escluse,
    titolo: r.titolo ? lingue(r.titolo) : { it: testo(g('name', 'Prodotto', 'nome')), en: testo(g('nameEn')) },
    descrizione: r.descrizione && typeof r.descrizione === 'object' ? lingue(r.descrizione) : { it: testo(g('description', 'descrizione')), en: testo(g('descriptionEn')) },
    seo: { titolo: testo(p(r.seo, 'titolo')), descrizione: testo(p(r.seo, 'descrizione')), keywords: Array.isArray(p(r.seo, 'keywords')) ? r.seo.keywords.map(testo).filter(Boolean) : testo(g('tags')).split(',').map(testo).filter(Boolean) },
    misure: { x: numero(p(r.misure, 'x') ?? g('width')), y: numero(p(r.misure, 'y') ?? g('depth')), z: numero(p(r.misure, 'z') ?? g('height')) },
    materiale: testo(g('materiale', 'material')) || null,
    componenti: testo(g('componenti')) || null,
    montaggio: testo(g('montaggio')) || null,
    varianti: Array.isArray(r.varianti) ? r.varianti.map(testo).filter(Boolean) : [],
    file: { stl: urlOVuoto(p(r.file, 'stl') ?? g('files')), '3mf': urlOVuoto(p(r.file, '3mf')), step: urlOVuoto(p(r.file, 'step')) },
    immaginiRiferimento: (Array.isArray(r.immaginiRiferimento) ? r.immaginiRiferimento : [g('Foto URL')]).map(urlSicuro).filter(Boolean),
    fotoProprie: (Array.isArray(r.fotoProprie) ? r.fotoProprie : Array.isArray(r.photos) ? r.photos : [r.photo]).filter(fotoSicura),
    fonte: {
      url: urlSicuro(fonteUrl) || null,
      piattaforma: piattaforma(fonteUrl),
      autore: testo(p(r.fonte, 'autore') ?? g('autore', 'author', 'Autore')) || null,
      download: numero(p(r.fonte, 'download') ?? g('downloads', 'Download')),
      licenza: testo(p(r.fonte, 'licenza') ?? g('license', 'Licenza')) || null,
      verificatoIl: testo(p(r.fonte, 'verificatoIl')) || null,
      provaPermessi: testo(p(r.fonte, 'provaPermessi') ?? g('proof')) || null,
      venditaFisica: DIRITTI.includes(p(r.fonte, 'venditaFisica') ?? r.rights) ? (p(r.fonte, 'venditaFisica') ?? r.rights) : 'Da verificare',
      modifica: DIRITTI.includes(p(r.fonte, 'modifica')) ? r.fonte.modifica : 'Da verificare',
      attribuzione: testo(p(r.fonte, 'attribuzione')) || null,
    },
    etsy: {
      stato: ['Da verificare', 'Approvata', 'Non idonea'].includes(p(r.etsy, 'stato') ?? r.etsy) ? (p(r.etsy, 'stato') ?? r.etsy) : 'Da verificare',
      designOriginale: p(r.etsy, 'designOriginale') === true,
      fotoDiritti: (p(r.etsy, 'fotoDiritti') ?? r.photoRights) === 'Autorizzati' ? 'Autorizzati' : 'Da verificare',
    },
    produzione: {
      p2s: profilo(p(r.produzione, 'p2s'), { ore: g('p2', 'Ore P2S'), grammi: g('grams', 'Grammi') }),
      a1: profilo(p(r.produzione, 'a1'), { ore: g('a1', 'Ore A1'), grammi: g('gramsA1') }),
      minutiLavoro: numero(p(r.produzione, 'minutiLavoro') ?? g('labor', 'Minuti lavoro')),
      packaging: numero(p(r.produzione, 'packaging')),
      licenzaCosto: numero(p(r.produzione, 'licenzaCosto')),
      componentiCosto: numero(p(r.produzione, 'componentiCosto') ?? g('extra', 'Extra €')),
      profiloFonte: testo(p(r.produzione, 'profiloFonte') ?? g('profile')) || null,
      slicingVerificato: (p(r.produzione, 'slicingVerificato') ?? r.verified) === 'Verificato' || p(r.produzione, 'slicingVerificato') === true,
    },
    qc: { prototipo: ['Da fare', 'Fallito', 'Approvato'].includes(p(r.qc, 'prototipo') ?? r.test ?? r.Test) ? (p(r.qc, 'prototipo') ?? r.test ?? r.Test) : 'Da fare', note: testo(p(r.qc, 'note')) || null },
    provenienza: PROVENIENZE.includes(prov) ? prov : 'Idea non verificata',
    stato: STATI.some(s => s.id === r.stato) ? r.stato : 'ricerca',
    approvato: r.approvato === true,
    prezzoManuale: numero(g('prezzoManuale', 'price')),
    note: testo(g('note', 'notes')) || null,
    datiFonti: r.datiFonti && typeof r.datiFonti === 'object' ? r.datiFonti : {},
    selezione: r.selezione && typeof r.selezione === 'object' ? { motivo: testo(r.selezione.motivo), data: testo(r.selezione.data) || null } : (r.selezione === true ? { motivo: 'Scelta manuale', data: null } : null),
    domanda: r.domanda && typeof r.domanda === 'object' ? { download: numero(r.domanda.download), stampe: numero(r.domanda.stampe), like: numero(r.domanda.like), punteggio: numero(r.domanda.punteggio), base: testo(r.domanda.base) || null, fonte: testo(r.domanda.fonte) || null, data: testo(r.domanda.data) || null } : null,
    ricerca: r.ricerca && typeof r.ricerca === 'object' ? r.ricerca : null,
    archiviato: r.archiviato === true,
    pubblicato: false, visibilita: 'privata',
    creato: testo(r.creato) || null, aggiornato: testo(r.aggiornato) || null,
  };
  return out;
}
function urlOVuoto(v){ const t = testo(v); return t ? t : null; }
function piattaforma(u){ const s = String(u || '').toLowerCase(); return s.includes('makerworld') ? 'MakerWorld' : s.includes('printables') ? 'Printables' : s.includes('thingiverse') ? 'Thingiverse' : s.includes('atomm') ? 'Atomm' : s.includes('xtool.com') ? 'xTool' : s ? 'Altro' : null; }
function profilo(o, vecchi){
  const src = o && typeof o === 'object' ? o : {};
  return {
    ore: numero(src.ore ?? vecchi.ore), grammi: numero(src.grammi ?? vecchi.grammi),
    piatti: numero(src.piatti), supporti: src.supporti === true ? true : src.supporti === false ? false : null,
    ugello: numero(src.ugello) ?? 0.4, layer: numero(src.layer) ?? 0.2, infill: numero(src.infill) ?? 15,
    scartoPct: numero(src.scartoPct),
  };
}

/* ---------- costi e prezzi ---------- */
export const PARAMETRI = { kg: 18, ora: 0.65, lavoro: 15, scarto: 5, margine: 50, modo: 'margine', iva: 22, etsyPct: 12, etsyFisso: 0.35, spedizione: null, ipotesiMinuti: 10, ipotesiPackaging: 0.5 };
export function parametri(p = {}){
  const o = Object.assign({}, PARAMETRI);
  for (const k of Object.keys(PARAMETRI)) { if (k === 'modo') { if (['margine', 'ricarico'].includes(p.modo)) o.modo = p.modo; continue; } const n = numero(p[k]); if (n !== null) o[k] = n; }
  if (o.modo === 'margine' && o.margine >= 100) o.margine = PARAMETRI.margine;
  if (o.etsyPct >= 100) o.etsyPct = PARAMETRI.etsyPct;
  return o;
}
/**
 * Costo di produzione di un pezzo con un profilo (p2s | a1).
 * null se manca anche un solo dato: un dato assente NON vale zero.
 * scarto: sul materiale e macchina (stampe fallite); lavoro e extra a parte.
 */
export function costo(p, prof = 'p2s', par = PARAMETRI){
  const P = parametri(par), pr = p && p.produzione || {}, f = pr[prof] || {};
  const v = [f.ore, f.grammi, pr.minutiLavoro, pr.packaging, pr.licenzaCosto, pr.componentiCosto];
  if (v.some(x => numero(x) === null)) return null;
  const scarto = numero(f.scartoPct) ?? P.scarto;
  const stampa = (f.ore * P.ora + f.grammi / 1000 * P.kg) * (1 + scarto / 100);
  const tot = stampa + pr.minutiLavoro / 60 * P.lavoro + pr.packaging + pr.licenzaCosto + pr.componentiCosto;
  return Math.round(tot * 100) / 100;
}
/**
 * Prezzi suggeriti da un costo.
 * margine  = utile / prezzo netto  → netto = costo / (1 − m)
 * ricarico = utile / costo         → netto = costo × (1 + r)
 * Sito: netto + IVA. Etsy: la commissione si calcola sul prezzo pagato dal
 * cliente (IVA compresa) e il fisso si aggiunge una volta sola:
 *   lordo = (netto + fisso) / (1/(1+IVA) − commissione)
 */
export function prezzi(c, par = PARAMETRI){
  if (c === null || c === undefined || !Number.isFinite(Number(c))) return null;
  const P = parametri(par), iva = 1 + P.iva / 100;
  const netto = P.modo === 'ricarico' ? c * (1 + P.margine / 100) : c / (1 - P.margine / 100);
  const den = 1 / iva - P.etsyPct / 100;
  const r2 = x => Math.round(x * 100) / 100;
  return { costo: r2(c), netto: r2(netto), sito: r2(netto * iva), etsy: den > 0 ? r2((netto + P.etsyFisso) / den) : null, utile: r2(netto - c) };
}
/**
 * STIMA dichiarata, quando il costo vero non si può ancora calcolare.
 * - tempi e grammi: quelli della scheda (anche dal profilo dell'autore, segnati);
 * - minuti di lavoro e imballo mancanti: le ipotesi dei parametri;
 * - licenza: 0 € solo dove è un fatto (Creative Commons o progetto originale);
 * - componenti: 0 € solo se la scheda non ne dichiara (altrimenti niente stima).
 * Restituisce anche l'elenco delle ipotesi usate: un prezzo stimato si mostra
 * sempre come «stima», mai come prezzo.
 */
export function stima(p, prof = 'p2s', par = PARAMETRI){
  const P = parametri(par), pr = p && p.produzione || {}, f = pr[prof] || {};
  if (numero(f.ore) === null || numero(f.grammi) === null) return null;
  const ipotesi = [], q = JSON.parse(JSON.stringify(p));
  const Q = q.produzione;
  if (numero(Q.minutiLavoro) === null) { Q.minutiLavoro = P.ipotesiMinuti; ipotesi.push('lavoro ' + P.ipotesiMinuti + ' min'); }
  if (numero(Q.packaging) === null) { Q.packaging = P.ipotesiPackaging; ipotesi.push('imballo ' + P.ipotesiPackaging + ' €'); }
  if (numero(Q.licenzaCosto) === null) {
    const cc = /^(CC0|CC-0|BY)/i.test(String(p.fonte && p.fonte.licenza || '').replace(/\s+/g, '')) && p.fonte.venditaFisica === 'Autorizzata';
    if (cc || p.provenienza === 'Progetto originale') Q.licenzaCosto = 0; else return null;
  }
  if (numero(Q.componentiCosto) === null) { if (p.componenti) return null; Q.componentiCosto = 0; ipotesi.push('nessun componente'); }
  const c = costo(q, prof, P);
  return c === null ? null : { costo: c, prezzi: prezzi(c, P), ipotesi, daProfiloAutore: !pr.slicingVerificato };
}
/** Prezzo da mostrare: quello manuale, poi il costo vero, poi la stima (segnata). */
export function prezzoMostrato(p, par = PARAMETRI){
  if (numero(p.prezzoManuale) !== null) return { valore: numero(p.prezzoManuale), tipo: 'manuale' };
  const r = prezzi(costo(p, 'p2s', par), par) || prezzi(costo(p, 'a1', par), par);
  if (r) return { valore: r.sito, tipo: 'suggerito' };
  const s = stima(p, 'p2s', par) || stima(p, 'a1', par);
  return s ? { valore: s.prezzi.sito, tipo: 'stima', ipotesi: s.ipotesi } : null;
}

/** Preventivo per quantità: prezzo unitario × q, spedizione una volta (se nota). */
export function preventivo(p, q = 1, par = PARAMETRI, prof = 'p2s'){
  const n = Math.max(1, Math.round(numero(q) ?? 1)), r = prezzi(costo(p, prof, par), par);
  if (!r) return null;
  const sped = numero(parametri(par).spedizione);
  return { quantita: n, unitario: r.sito, merce: Math.round(r.sito * n * 100) / 100, spedizione: sped, totale: sped === null ? null : Math.round((r.sito * n + sped) * 100) / 100 };
}

/* ---------- controlli (gate) ---------- */
/** Cosa manca perché la scheda sia pronta. Ogni voce blocca la pubblicazione. */
export function blocchi(p, { etsy = false } = {}){
  const b = [];
  if (!['Modello verificato', 'Progetto originale'].includes(p.provenienza)) b.push('Provenienza');
  if (p.provenienza !== 'Progetto originale' && (p.fonte.venditaFisica !== 'Autorizzata' || !p.fonte.provaPermessi || !p.fonte.verificatoIl)) b.push('Licenza');
  if (!p.compatibilita.length) b.push('Compatibilità');
  if (!p.fotoProprie.length || p.etsy.fotoDiritti !== 'Autorizzati') b.push('Foto');
  if (![p.misure.x, p.misure.y, p.misure.z].every(v => v !== null && v > 0)) b.push('Misure');
  if (!p.produzione.slicingVerificato || costo(p, 'p2s') === null || costo(p, 'a1') === null) b.push('Slicing e costi');
  if (p.qc.prototipo !== 'Approvato') b.push('Prototipo');
  if (!p.titolo.it || !p.titolo.en || !p.descrizione.it || !p.descrizione.en) b.push('Testi IT/EN');
  if (!p.approvato) b.push('Approvazione');
  if (etsy && (p.etsy.stato !== 'Approvata' || !(p.etsy.designOriginale || p.fonte.venditaFisica === 'Autorizzata'))) b.push('Etsy');
  return b;
}
/** Il passaggio di stato richiede i controlli della fase. */
export function puoAvanzare(p, verso){
  const i = STATI.findIndex(s => s.id === verso);
  const req = {
    licenza: () => !!(p.fonte.url || p.provenienza === 'Progetto originale'),
    prototipo: () => p.provenienza === 'Progetto originale' || (p.fonte.venditaFisica === 'Autorizzata' && !!p.fonte.provaPermessi),
    qc: () => [p.misure.x, p.misure.y, p.misure.z].every(v => v !== null && v > 0) && p.produzione.slicingVerificato,
    approvazione: () => p.qc.prototipo === 'Approvato' && p.fotoProprie.length > 0,
    pronto: () => blocchi(Object.assign({}, p, { approvato: true })).length === 0,
  };
  if (i < 0) return false;
  for (const s of STATI.slice(1, i + 1)) if (req[s.id] && !req[s.id]()) return false;
  return true;
}

/* ---------- catalogo ---------- */
/** Unisce elenchi senza doppioni (stesso SKU o stesso modello sorgente). */
export function unisci(esistenti = [], nuovi = []){
  const out = esistenti.map(normalizza), scartati = [], aggiunti = [];
  const skus = new Set(out.map(p => p.sku)), fonti = new Set(out.map(p => p.idFonte).filter(Boolean));
  for (const r of nuovi) {
    const p = normalizza(r);
    if (!p.sku || !p.titolo.it) { scartati.push({ motivo: 'SKU o nome mancante', r }); continue; }
    if (skus.has(p.sku)) { scartati.push({ motivo: 'SKU già presente: ' + p.sku, r }); continue; }
    if (p.idFonte && fonti.has(p.idFonte)) { scartati.push({ motivo: 'Stesso modello sorgente: ' + p.idFonte, r }); continue; }
    skus.add(p.sku); if (p.idFonte) fonti.add(p.idFonte); out.push(p); aggiunti.push(p.sku);
  }
  /* Completa le schede già presenti: SOLO i dati della fonte che mancano (link,
     autore, piattaforma), mai sovrascrivere quello che il titolare ha scritto. */
  const completati = [];
  for (const r of nuovi) {
    const n = normalizza(r), e = out.find(x => x.sku === n.sku && !aggiunti.includes(x.sku));
    if (!e || !n.fonte.url) continue;
    let fatto = false;
    for (const k of ['url', 'autore', 'piattaforma']) if (!presente(e.fonte[k]) && presente(n.fonte[k])) { e.fonte[k] = n.fonte[k]; fatto = true; }
    if (!e.idFonte && n.idFonte && !out.some(x => x !== e && x.idFonte === n.idFonte)) { e.idFonte = n.idFonte; fatto = true; }
    if (fatto) completati.push(e.sku);
  }
  return { catalogo: out, aggiunti, scartati, completati };
}
/** Un prodotto resta se è compatibile con almeno una macchina ammessa (o universale). */
export const ammesso = p => p.compatibilita.length > 0;

/* ---------- import ---------- */
/** CSV con intestazioni (virgola o punto e virgola, virgolette). */
export function leggiCSV(txt){
  const s = String(txt || '').replace(/^\uFEFF/, '');
  const sep = (s.split('\n')[0].match(/;/g) || []).length > (s.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
  const righe = []; let riga = [], campo = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { campo += '"'; i++; } else q = false; } else campo += c; continue; }
    if (c === '"') q = true; else if (c === sep) { riga.push(campo); campo = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; riga.push(campo); campo = ''; if (riga.some(x => x !== '')) righe.push(riga); riga = []; } else campo += c;
  }
  riga.push(campo); if (riga.some(x => x !== '')) righe.push(riga);
  if (!righe.length) return [];
  const h = righe[0].map(x => x.trim());
  return righe.slice(1).map(r => Object.fromEntries(h.map((k, i) => [k, r[i] === undefined || r[i] === '' ? null : r[i]])));
}
/** JSON: backup di questo modulo, backup V5/V5.1 ({items,settings}) o elenco. */
export function leggiJSON(txt){
  let d; try { d = JSON.parse(txt); } catch (e) { throw new Error('File JSON non leggibile'); }
  if (Array.isArray(d)) return { voci: d, parametri: null };
  if (d && Array.isArray(d.catalogo)) return { voci: d.catalogo, parametri: d.parametri || null };
  if (d && Array.isArray(d.items)) return { voci: d.items, parametri: d.settings ? daV5(d.settings) : null };
  throw new Error('Formato non riconosciuto: servono «catalogo» o «items»');
}
const daV5 = s => ({ kg: s.kg, ora: s.hour, lavoro: s.labor, scarto: s.waste, margine: s.margin, iva: s.vat, etsyPct: s.fee, etsyFisso: s.fixed });

/* ---------- export ---------- */
const csvCella = v => { const s = v == null ? '' : String(v); return /[";\n,]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
export const csv = (righe, intest) => [intest.join(';'), ...righe.map(r => intest.map(k => csvCella(r[k])).join(';'))].join('\n');
export function backup(catalogo, par){ return { _ingly_hub3d: VERSIONE, data: new Date().toISOString(), parametri: parametri(par), catalogo }; }
/** Catalogo per INGLY OS (Catalogo → Importa CSV → Smart Quoter). Solo schede con costo calcolato. */
export function perInglyOS(catalogo, par){
  const ok = [], esclusi = [];
  for (const p of catalogo) {
    const c = costo(p, 'p2s', par), r = prezzi(c, par);
    if (!r) { esclusi.push(p.sku); continue; }
    ok.push({ Nome: p.titolo.it, Descrizione: p.descrizione.it || '', Prezzo: (p.prezzoManuale ?? r.sito).toFixed(2), Costo: r.costo.toFixed(2), Categoria: 'Prodotti 3D — ' + p.categoria, SKU: p.sku });
  }
  return { testo: csv(ok, ['Nome', 'Descrizione', 'Prezzo', 'Costo', 'Categoria', 'SKU']), righe: ok.length, esclusi };
}
/** Bozze per sito o Etsy: solo schede senza blocchi, sempre non pubblicate. */
export function bozze(catalogo, canale, par){
  return catalogo.filter(p => !blocchi(p, { etsy: canale === 'etsy' }).length).map(p => {
    const r = prezzi(costo(p, 'p2s', par), par);
    return Object.assign({}, p, { pubblicato: false, visibilita: 'privata', stato: 'bozza', prezzoSuggerito: r ? (canale === 'etsy' ? r.etsy : r.sito) : null });
  });
}
/** Foglio di produzione: tempi, grammi e profili per ogni scheda. */
export function foglioProduzione(catalogo){
  const r = catalogo.map(p => ({ SKU: p.sku, Prodotto: p.titolo.it, Materiale: p.materiale, 'Ore P2S': p.produzione.p2s.ore, 'Grammi P2S': p.produzione.p2s.grammi, 'Piatti P2S': p.produzione.p2s.piatti, 'Ore A1': p.produzione.a1.ore, 'Grammi A1': p.produzione.a1.grammi, 'Minuti lavoro': p.produzione.minutiLavoro, 'Slicing verificato': p.produzione.slicingVerificato ? 'sì' : 'no', Prototipo: p.qc.prototipo }));
  return csv(r, Object.keys(r[0] || { SKU: 1 }));
}

/* ---------- dalla scheda allo Shop (2026-12-17) ----------
   Il pannello crea il prodotto NASCOSTO nella bozza del sito: le foto si
   caricano poi dall'editor prodotto e si pubblica con il solito «Pubblica»
   (validaBozza). Qui solo dati: nessun DOM, nessuna scrittura. */
export const CAT_XTOOL = 'accessori-xtool';
const SUB_XTOOL = [
  ['omni-o1'],                                         // 1 O1 Omni (stampa UV)
  ['f1', 'f2'],                                        // 2 F1 · F1 Lite · F2 (115 × 115)
  ['f1-ultra', 'f2-ultra', 'f2-ultra-uv'],             // 3 F1 Ultra · F2 Ultra · F2 Ultra UV (220 × 220)
  ['p3', 'p2s', 'p2'],                                 // 4 P3
  ['x1'],                                              // 5 X1
];                                                     // 6 universali e altre macchine
export const NOTA_COMPAT = {
  it: 'Accessorio compatibile stampato in 3D da INGLY DESIGN: non è un ricambio originale e non è prodotto né approvato dal produttore della macchina. Il nome della macchina serve solo a indicare la compatibilità.',
  en: 'Compatible accessory 3D printed by INGLY DESIGN: it is not an original spare part and is not made or endorsed by the machine maker. The machine name is used only to state compatibility.',
};
const SU_ORDINAZIONE = {
  it: '## Su ordinazione\nLo stampiamo dopo il tuo ordine e lo controlliamo pezzo per pezzo prima della spedizione. Per più pezzi o per un colore diverso chiedici il preventivo.',
  en: '## Made to order\nWe print it after you order and check every part before shipping. For several pieces or a different colour, ask us for a quote.',
};
/** La licenza permette di vendere il pezzo stampato? (progetto originale o vendita autorizzata) */
export const vendibile = p => !!p && (p.provenienza === 'Progetto originale' || (p.fonte && p.fonte.venditaFisica === 'Autorizzata'));
/** Il prodotto del sito già creato da questa scheda (campo `hub3d` = SKU della scheda). */
export const nelSito = (p, P = []) => (P || []).find(x => x && p && x.hub3d === p.sku) || null;
/** Categoria e sottocategoria (1..n, regola 3) del sito per una scheda. */
export function categoriaSito(p, CATS = []){
  const cat = id => (CATS || []).find(c => c && c.id === id);
  const xt = (p.compatibilita || []).filter(id => id !== 'universale');
  if (xt.length && cat(CAT_XTOOL)) {
    const i = SUB_XTOOL.findIndex(g => xt.some(id => g.includes(id)));
    return { cat: CAT_XTOOL, sub: Math.min(i < 0 ? SUB_XTOOL.length + 1 : i + 1, cat(CAT_XTOOL).sub.length || 1) };
  }
  /* 2026-12-25: un universale va negli accessori per xTool, sottocategoria
     «Universali e altre macchine»: nello Shop compare sotto ogni macchina */
  if ((p.compatibilita || []).includes('universale') && cat(CAT_XTOOL)) return { cat: CAT_XTOOL, sub: cat(CAT_XTOOL).sub.length || 1 };
  const s3 = cat('stampa-3d');
  const i = s3 ? s3.sub.findIndex(s => s && s.it === 'Organizer e laboratorio') : -1;
  return s3 ? { cat: 'stampa-3d', sub: i < 0 ? 1 : i + 1 } : { cat: (CATS[0] || {}).id || 'casa', sub: 1 };
}
/** Prezzo per lo Shop: manuale così com'è, altrimenti mai sotto il calcolo (23,41 → 23,90). */
export function prezzoSito(p, par = PARAMETRI){
  const m = prezzoMostrato(p, par);
  if (!m) return null;
  return m.tipo === 'manuale' ? m.valore : Math.round((Math.ceil(m.valore + 0.1) - 0.1) * 100) / 100;
}
/**
 * Prodotto del sito (nascosto) da una scheda.
 * @returns {{ok:true, prodotto:object, prezzo:object}|{ok:false, motivo:string, esistente?:number}}
 */
export function perSito(p, { P = [], CATS = [], par = PARAMETRI, oggi = new Date().toISOString().slice(0, 10), idMinimo = 0 } = {}){
  if (!p || !p.titolo || !String(p.titolo.it || '').trim()) return { ok: false, motivo: 'Manca il nome italiano della scheda' };
  const gia = nelSito(p, P);
  if (gia) return { ok: false, motivo: 'Questa scheda è già nel sito come prodotto #' + gia.id, esistente: gia.id };
  if (!vendibile(p)) return { ok: false, motivo: 'La licenza non permette di vendere il pezzo stampato (vendita fisica: «' + ((p.fonte && p.fonte.venditaFisica) || 'Da verificare') + '»)' };
  const prezzo = prezzoSito(p, par);
  if (!(prezzo > 0)) return { ok: false, motivo: 'Manca il prezzo: inserisci tempi e grammi (P2S o A1) oppure un prezzo manuale' };
  const { cat, sub } = categoriaSito(p, CATS);
  /* i numeri dei prodotti eliminati non si riusano: idMinimo = il più alto mai usato */
  const id = Math.max(+idMinimo || 0, ...(P || []).map(x => +x.id || 0)) + 1;
  const xt = cat === CAT_XTOOL;
  const macchine = (p.compatibilita || []).filter(x => x !== 'universale').map(nomeMacchina);
  const desc = L => [String((p.descrizione && p.descrizione[L]) || '').trim(), xt && macchine.length ? NOTA_COMPAT[L] : '', SU_ORDINAZIONE[L]].filter(Boolean).join('\n\n');
  const misure = [];
  if (macchine.length) misure.push(['Compatibilità', macchine.join(', ')]);
  if (p.componenti) misure.push(['Da aggiungere', p.componenti]);
  if (p.provenienza !== 'Progetto originale' && p.fonte && p.fonte.licenza) misure.push(['Licenza del modello', 'CC ' + p.fonte.licenza + (p.fonte.autore ? ' – ' + p.fonte.autore : '')]);
  misure.push(['Produzione', 'Su ordinazione']);
  const seo = p.seo || {};
  const prodotto = {
    id, cat, sub, mat: 'PLA', icon: '🧩', price: prezzo, rev: 0, prod: 7, hidden: true, personalizzabile: false,
    tag: 'New', coll: ['new'], creato: oggi, sku: 'ING-3D-' + id, hub3d: p.sku,
    n: { it: String(p.titolo.it).trim(), en: String((p.titolo.en || p.titolo.it)).trim() },
    desc: { it: desc('it'), en: desc('en') }, misure,
  };
  /* per quale macchina (p.mx): le macchine della scheda che sono in «Quale xTool hai?» */
  if (xt) {
    const note = new Set((((CATS || []).find(c => c && c.id === CAT_XTOOL) || {}).macchine || []).map(m => m && m.id));
    const mx = (p.compatibilita || []).includes('universale') && !(p.compatibilita || []).some(id => id !== 'universale')
      ? ['universale'] : [...new Set((p.compatibilita || []).filter(id => id !== 'universale' && note.has(id)))];
    if (mx.length) prodotto.mx = mx;
  }
  if (seo.titolo) prodotto.seoTitolo = /INGLY DESIGN/.test(seo.titolo) ? seo.titolo : seo.titolo + ' | INGLY DESIGN';
  if (seo.descrizione) prodotto.seoDescrizione = seo.descrizione;
  if (Array.isArray(seo.keywords) && seo.keywords.length) prodotto.keywords = seo.keywords.slice(0, 13);
  return { ok: true, prodotto, prezzo: prezzoMostrato(p, par) };
}
