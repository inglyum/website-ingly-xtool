/* =========================================================================
   VETRINA AUTOMATICA — 2026-12-16
   -------------------------------------------------------------------------
   Lo Shop mette davanti, da solo, quello che serve ADESSO:
     1. i prodotti fissati «in primo piano» dal pannello, nell'ordine scelto;
     2. poi un punteggio che somma
        - stagione: il periodo dell'anno (Natale, San Valentino, Festa della
          mamma, lauree, matrimoni, fine scuola…), più forte man mano che la
          data si avvicina;
        - novità: i prodotti aggiunti da poco (campo `creato`), o segnati New;
        - tendenze: le parole del momento scelte nel pannello;
        - best seller;
        - foto vera (un prodotto senza foto non apre lo Shop).
   I periodi si accendono e si spengono da soli con il calendario; dal
   pannello si possono spegnere, spostare di date o aggiungere.

   config.json → vetrina = {
     attiva: true,
     pesi: { stagione, novita, tendenze, best, foto },
     inPrimoPiano: [id, …],          // fissati in testa, in quest'ordine
     tendenze: ['calcio', 'maglia'], // parole del momento
     giorniNovita: 45,
     momenti: { natale: { attivo:false, dal:'11-01', al:'12-24' } },  // modifiche
     extra: [{ id, n:{it,en}, dal:'MM-GG', al:'MM-GG', parole:[…] }]  // periodi tuoi
   }
   Modulo puro, niente DOM: tests/test-vetrina-auto.mjs.
   ========================================================================= */
import * as CL from './collezioni.js';

const GIORNO = 86400000;
const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const lim = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- date ---------- */

/** Pasqua (calendario gregoriano, algoritmo anonimo). */
export function pasqua(anno){
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mese = Math.floor((h + l - 7 * m + 114) / 31), giorno = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anno, mese - 1, giorno);
}
/** La n-esima domenica di un mese (Festa della mamma: seconda di maggio). */
export function domenica(anno, mese, n){
  const d = new Date(anno, mese - 1, 1);
  const prima = 1 + ((7 - d.getDay()) % 7);
  return new Date(anno, mese - 1, prima + 7 * (n - 1));
}
const md = (anno, s) => { const [m, g] = String(s || '').split('-').map(Number); return new Date(anno, (m || 1) - 1, g || 1); };
const sposta = (d, giorni) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + giorni);
const valido = s => /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(s || ''));

/* ---------- il calendario ---------- */

/* `finestre(anno)` → elenco di [inizio, fine] (la fine è il giorno della
   festa: è lì che l'interesse è massimo). `peso` = quanto conta il periodo. */
export const MOMENTI_BASE = [
  { id: 'natale', n: { it: 'Natale', en: 'Christmas' }, icona: '🎄', coll: 'natale', peso: 1,
    finestre: a => [[new Date(a, 10, 1), new Date(a, 11, 24)]] },
  { id: 'san-valentino', n: { it: 'San Valentino', en: "Valentine's Day" }, icona: '❤️', coll: 'amore', peso: 1,
    finestre: a => [[new Date(a, 0, 7), new Date(a, 1, 14)]] },
  { id: 'festa-papa', n: { it: 'Festa del papà', en: "Father's Day" }, icona: '👔', coll: 'festa-papa', peso: .9,
    finestre: a => [[new Date(a, 1, 15), new Date(a, 2, 19)]] },
  { id: 'pasqua', n: { it: 'Pasqua', en: 'Easter' }, icona: '🐣', query: { parole: ['pasqua', 'easter', 'coniglio', 'uova'] }, peso: .8,
    finestre: a => { const p = pasqua(a); return [[sposta(p, -35), p]]; } },
  { id: 'festa-mamma', n: { it: 'Festa della mamma', en: "Mother's Day" }, icona: '💐', coll: 'festa-mamma', peso: 1,
    finestre: a => { const f = domenica(a, 5, 2); return [[sposta(f, -30), f]]; } },
  { id: 'comunioni', n: { it: 'Battesimi e comunioni', en: 'Christenings and communions' }, icona: '🕊', coll: 'nascita', peso: .7,
    finestre: a => [[new Date(a, 2, 20), new Date(a, 5, 15)]] },
  { id: 'matrimoni', n: { it: 'Matrimoni', en: 'Weddings' }, icona: '💍', coll: 'wedding', peso: .7,
    finestre: a => [[new Date(a, 1, 15), new Date(a, 8, 30)]] },
  { id: 'lauree', n: { it: 'Lauree', en: 'Graduations' }, icona: '🎓', coll: 'laurea', peso: .7,
    finestre: a => [[new Date(a, 1, 20), new Date(a, 3, 30)], [new Date(a, 5, 1), new Date(a, 6, 31)], [new Date(a, 9, 1), new Date(a, 11, 15)]] },
  { id: 'fine-scuola', n: { it: 'Fine anno scolastico', en: 'End of school year' }, icona: '🎒', query: { parole: ['maestra', 'maestro', 'insegnant', 'teacher'] }, peso: .9,
    finestre: a => [[new Date(a, 4, 1), new Date(a, 5, 15)]] },
  { id: 'scuola', n: { it: 'Ritorno a scuola', en: 'Back to school' }, icona: '✏️', query: { parole: ['scuola', 'school', 'maestra', 'zaino', 'astuccio'] }, peso: .6,
    finestre: a => [[new Date(a, 7, 20), new Date(a, 8, 30)]] },
  { id: 'nonni', n: { it: 'Festa dei nonni', en: "Grandparents' Day" }, icona: '👵', query: { parole: ['nonn', 'grandparent'] }, peso: .7,
    finestre: a => [[new Date(a, 8, 10), new Date(a, 9, 2)]] },
  { id: 'halloween', n: { it: 'Halloween', en: 'Halloween' }, icona: '🎃', query: { parole: ['halloween', 'zucca', 'pumpkin'] }, peso: .7,
    finestre: a => [[new Date(a, 9, 1), new Date(a, 9, 31)]] },
  { id: 'estate', n: { it: 'Estate e viaggi', en: 'Summer and travel' }, icona: '☀️', query: { parole: ['estate', 'viaggio', 'bagagl', 'mare', 'summer', 'travel'] }, peso: .5,
    finestre: a => [[new Date(a, 5, 1), new Date(a, 7, 31)]] },
];

export const PESI_BASE = { stagione: 3, novita: 2, tendenze: 2, best: 1, foto: 1.5 };

/** La configurazione completa, con i valori predefiniti dove manca qualcosa. */
export function impostazioni(config = {}){
  const v = config && typeof config.vetrina === 'object' && config.vetrina ? config.vetrina : {};
  const pesi = {};
  for (const k of Object.keys(PESI_BASE)) pesi[k] = lim(num(v.pesi && v.pesi[k], PESI_BASE[k]), 0, 10);
  return {
    attiva: v.attiva !== false,
    pesi,
    inPrimoPiano: (Array.isArray(v.inPrimoPiano) ? v.inPrimoPiano : []).map(Number).filter(Number.isFinite),
    tendenze: (Array.isArray(v.tendenze) ? v.tendenze : []).map(s => String(s || '').trim()).filter(Boolean),
    giorniNovita: lim(num(v.giorniNovita, 45), 1, 365),
    momenti: v.momenti && typeof v.momenti === 'object' ? v.momenti : {},
    extra: Array.isArray(v.extra) ? v.extra.filter(e => e && e.id && valido(e.dal) && valido(e.al)) : [],
  };
}

/** Tutti i periodi (base + tuoi), con le modifiche del pannello applicate. */
export function calendario(config = {}){
  const s = impostazioni(config);
  const base = MOMENTI_BASE.map(m => {
    const o = s.momenti[m.id] || {};
    const spostato = valido(o.dal) && valido(o.al);
    return Object.assign({}, m, {
      attivo: o.attivo !== false,
      finestre: spostato ? (a => finestraMD(a, o.dal, o.al)) : m.finestre,
      dal: spostato ? o.dal : '', al: spostato ? o.al : '',
    });
  });
  const tuoi = s.extra.map(e => ({
    id: String(e.id), n: e.n && typeof e.n === 'object' ? e.n : { it: String(e.n || e.id) }, icona: e.icona || '✨',
    query: { parole: (Array.isArray(e.parole) ? e.parole : []).map(String).filter(Boolean) }, peso: lim(num(e.peso, .8), 0, 1),
    attivo: e.attivo !== false, finestre: a => finestraMD(a, e.dal, e.al), dal: e.dal, al: e.al, tuo: true,
  }));
  return [...base, ...tuoi];
}
/* una finestra MM-GG → MM-GG, anche a cavallo d'anno (es. 12-01 → 01-06) */
function finestraMD(anno, dal, al){
  const i = md(anno, dal), f = md(anno, al);
  return f >= i ? [[i, f]] : [[md(anno - 1, dal), f], [i, md(anno + 1, al)]];
}

/** I periodi attivi in una data, dal più forte. intensita 0.5 → 1 verso la festa. */
export function momentiAttivi(config = {}, data = new Date()){
  const oggi = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  const out = [];
  for (const m of calendario(config)) {
    if (!m.attivo) continue;
    for (const a of [oggi.getFullYear() - 1, oggi.getFullYear(), oggi.getFullYear() + 1]) {
      for (const [i, f] of m.finestre(a)) {
        if (oggi < i || oggi > f) continue;
        const t = (f - i) > 0 ? (oggi - i) / (f - i) : 1;
        const intensita = Math.round((0.5 + 0.5 * lim(t, 0, 1)) * (m.peso == null ? 1 : m.peso) * 100) / 100;
        const giorni = Math.round((f - oggi) / GIORNO);
        if (!out.some(x => x.id === m.id && x.intensita >= intensita)) {
          const j = out.findIndex(x => x.id === m.id); if (j >= 0) out.splice(j, 1);
          out.push({ id: m.id, n: m.n, icona: m.icona, coll: m.coll, query: m.query, intensita, giorniAllaFesta: giorni, dal: i, al: f, tuo: !!m.tuo });
        }
      }
    }
  }
  return out.sort((a, b) => b.intensita - a.intensita);
}

/* ---------- il punteggio ---------- */

/** Il contesto di calcolo: si costruisce una volta per disegno dello Shop. */
export function contesto(D = {}, config = {}, opt = {}){
  const s = impostazioni(config);
  const data = opt.data || new Date();
  const momenti = momentiAttivi(config, data).map(m => {
    const c = m.coll ? CL.trova(m.coll, D) : null;
    const ids = c && Array.isArray(c.prodotti) && c.prodotti.length ? new Set(c.prodotti.map(Number)) : null;
    const query = c ? (c.query || {}) : (m.query || {});
    return Object.assign({}, m, { prende: p => ids ? ids.has(p.id) : (c && !Object.keys(query).length ? false : CL.soddisfa(p, query)) });
  });
  const tutti = (D.P || D.PRODUCTS || []).filter(p => p && !p.hidden);
  const maxId = Math.max(1, ...tutti.map(p => Number(p.id) || 0));
  return { s, data, momenti, maxId, haFoto: typeof opt.haFoto === 'function' ? opt.haFoto : () => true, L: opt.L || 'it' };
}

/** Punteggio e motivi di un prodotto (i motivi si vedono nel pannello). */
export function punteggio(p, ctx){
  const { s, momenti, data } = ctx, W = s.pesi, motivi = [];
  let tot = 0;
  /* stagione: il periodo più forte fra quelli che prendono il prodotto */
  let st = 0, stM = null;
  for (const m of momenti) if (m.intensita > st && m.prende(p)) { st = m.intensita; stM = m; }
  if (st) { tot += W.stagione * st; motivi.push({ tipo: 'stagione', etichetta: (stM.icona || '') + ' ' + (stM.n[ctx.L] || stM.n.it), valore: W.stagione * st }); }
  /* novità: data di creazione, poi l'etichetta New, poi l'ordine di inserimento */
  let nv = 0;
  const creato = p.creato ? new Date(p.creato) : null;
  if (creato && !isNaN(creato)) nv = lim(1 - (data - creato) / (s.giorniNovita * GIORNO), 0, 1);
  else if (p.tag === 'New' || (Array.isArray(p.coll) && p.coll.includes('new'))) nv = .6;
  nv = Math.max(nv, .25 * (Number(p.id) || 0) / ctx.maxId * (creato ? 0 : 1));
  if (nv) { tot += W.novita * nv; if (nv >= .3) motivi.push({ tipo: 'novita', etichetta: '🆕 Novità', valore: W.novita * nv }); }
  /* tendenze del momento */
  if (s.tendenze.length && CL.haParole(p, s.tendenze)) { tot += W.tendenze; motivi.push({ tipo: 'tendenza', etichetta: '🔥 Tendenza', valore: W.tendenze }); }
  /* best seller */
  if (p.tag === 'Best' || (Array.isArray(p.coll) && p.coll.includes('best'))) { tot += W.best; motivi.push({ tipo: 'best', etichetta: '⭐ Best seller', valore: W.best }); }
  /* foto vera */
  if (ctx.haFoto(p)) tot += W.foto; else motivi.push({ tipo: 'foto', etichetta: '📷 senza foto', valore: 0 });
  return { totale: Math.round(tot * 100) / 100, motivi };
}

/** L'ordine dello Shop: prima i fissati, poi per punteggio (a parità, i più recenti). */
export function ordina(lista = [], ctx){
  const pin = ctx.s.inPrimoPiano;
  const fissati = pin.map(id => lista.find(p => p && p.id === id)).filter(Boolean);
  const resto = lista.filter(p => p && !pin.includes(p.id))
    .map(p => ({ p, v: punteggio(p, ctx).totale }))
    .sort((a, b) => b.v - a.v || (Number(b.p.id) || 0) - (Number(a.p.id) || 0))
    .map(x => x.p);
  return [...fissati, ...resto];
}

/** Le occasioni del periodo per prime (tessere «Per ogni occasione» dello Shop). */
export function ordinaOccasioni(colls = [], ctx){
  const forza = c => { const m = ctx.momenti.find(x => x.coll === c.id); return m ? m.intensita : 0; };
  return colls.map((c, i) => ({ c, f: forza(c), i })).sort((a, b) => b.f - a.f || a.i - b.i)
    .map(x => Object.assign({}, x.c, { _adesso: x.f > 0 }));
}
