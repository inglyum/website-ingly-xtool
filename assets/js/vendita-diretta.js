/* ============ VENDITA DIRETTA — il cliente paga noi, spedisce un partner ============

   Il sito è statico e pubblico: non può incassare, né custodire costi e dati
   dei clienti. Quindi:
   - il pagamento avviene su Shopify, con un link che apre il checkout già
     compilato (carrello di uno o più prodotti);
   - l'inoltro dell'ordine al fornitore lo fa un'app di Shopify (es. DSers);
   - nel sito restano solo dati pubblici: dominio del negozio, ID variante,
     giorni di consegna. Costi e fornitori stanno nel browser del titolare
     (Admin → Vendita diretta), mai nei file del repository.

   Il pulsante «Acquista» compare solo se TUTTO torna: interruttore acceso,
   P.IVA valida, dominio giusto, variante collegata, e in quel caso il
   prezzo del prodotto si vede, anche se il resto del sito è a preventivo.

   Funzioni pure: tests/test-vendita-diretta.mjs. */

import { haScelte } from './varianti.js';

const str = v => (v == null ? '' : String(v)).trim();
const num = v => { const n = Number(String(v == null ? '' : v).replace(',', '.')); return Number.isFinite(n) ? n : 0; };
const cent = n => Math.round(n * 100) / 100;

/* ---------- 1. condizioni per vendere ---------- */

/** Partita IVA italiana: 11 cifre con la cifra di controllo giusta. */
export function pivaValida(v) {
  const s = str(v).replace(/^IT/i, '').replace(/\s/g, '');
  if (!/^\d{11}$/.test(s) || /^0+$/.test(s)) return false;
  let t = 0;
  for (let i = 0; i < 11; i++) { let c = +s[i]; if (i % 2) { c *= 2; if (c > 9) c -= 9; } t += c; }
  return t % 10 === 0;
}

/** Il negozio può stare solo su Shopify o su un sottodominio nostro. */
export function dominioValido(v) {
  const s = str(v).toLowerCase();
  return /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(s) || /^(?!www\.)[a-z0-9][a-z0-9-]*\.inglydesign\.it$/.test(s);
}

export const dati = (config = {}) => {
  const s = config && config.checkout && config.checkout.shopify;
  return s && typeof s === 'object' ? s : {};
};

export function attiva(config = {}) {
  const s = dati(config);
  return s.attivo === true && dominioValido(s.dominio) && pivaValida((config.datiLegali || {}).piva);
}

/** ID variante da un numero o dall'indirizzo di Shopify incollato. */
export function estraiVariante(v) {
  const s = str(v);
  const m = s.match(/^(\d{6,20})$/) || s.match(/[?&]variant=(\d{6,20})(?:&|#|$)/) || s.match(/\/variants\/(\d{6,20})(?:[/?#]|$)/) || s.match(/ProductVariant\/(\d{6,20})$/);
  return m ? m[1] : '';
}

/* ---------- 2. i link di pagamento ---------- */

/** La variante Shopify di un prodotto vendibile, oppure ''. */
export function varianteDi(config = {}, p = {}) {
  if (!attiva(config) || !p || p.hidden || p.stock === 0 || !(Number(p.price) > 0)) return '';
  if (haScelte(p)) return '';
  const v = str(((config.shopifyVarianti) || {})[p.id]);
  return /^\d{6,20}$/.test(v) ? v : '';
}

/** Si può comprare adesso? Allora il suo prezzo si mostra, anche con i prezzi spenti altrove. */
export const vendibile = (config, p) => !!varianteDi(config, p);

function componi(config, voci, nota) {
  const u = new URL('https://' + str(dati(config).dominio).toLowerCase() + '/cart/' + voci.map(([v, q]) => v + ':' + q).join(','));
  if (nota) u.searchParams.set('note', nota.slice(0, 400));
  u.searchParams.set('ref', 'inglydesign');
  return u.href;
}
const quantita = q => Math.min(99, Math.max(1, Math.round(num(q)) || 1));

export function linkProdotto(config, p, q = 1, nota = '') {
  const v = varianteDi(config, p);
  return v ? componi(config, [[v, quantita(q)]], str(nota)) : '';
}

/**
 * Tutto il carrello in un pagamento solo. Se anche una riga non è collegata
 * (pezzo su misura, corso, file) il link non esce: pagare metà carrello
 * credendo di averlo pagato tutto sarebbe peggio.
 */
export function linkCarrello(config, righe, prodotti, opt = {}) {
  const lista = Array.isArray(righe) ? righe : [];
  if (!lista.length || opt.coupon) return '';
  const somma = new Map(), note = [];
  for (const r of lista) {
    const p = r && r.tipo === 'physical' && !r.conf ? (prodotti || []).find(x => String(x.id) === String(r.id)) : null;
    const v = p ? varianteDi(config, p) : '';
    if (!v || cent(num(r.unitario)) !== cent(num(p.price))) return '';
    somma.set(v, (somma.get(v) || 0) + quantita(r.q));
    if (r.meta && p.personalizzabile === true) note.push(r.q + '× ' + str(p.n && (p.n.it || p.n.en)).slice(0, 60) + ': ' + str(r.meta));
  }
  return componi(config, [...somma].map(([v, q]) => [v, Math.min(99, q)]), note.join(' | '));
}

/* ---------- 3. prodotti spediti da un partner ---------- */

/** { min, max } giorni di consegna, oppure null se il prodotto è nostro. */
export function partner(p = {}) {
  const x = p && p.partner;
  if (!x || typeof x !== 'object') return null;
  const min = Math.round(num(x.min)), max = Math.round(num(x.max));
  return min >= 1 && max >= min && max <= 90 ? { min, max } : null;
}
/* anche con i giorni sbagliati resta un prodotto di un partner: mai «fatto da noi» */
export const daPartner = (p = {}) => !!(p && p.partner);

export function testoPartner(p, L = 'it') {
  const g = partner(p);
  if (!daPartner(p)) return '';
  const it = L !== 'en';
  return (it ? 'Venduto da INGLY DESIGN e spedito direttamente da un nostro partner.' : 'Sold by INGLY DESIGN and shipped directly by one of our partners.')
    + (g ? (it ? ` Consegna stimata: ${g.min}–${g.max} giorni.` : ` Estimated delivery: ${g.min}–${g.max} days.`) : '')
    + (it ? ' Per recesso, garanzia e assistenza ti rispondiamo noi.' : ' We handle returns, warranty and support.');
}

/** Le domande della scheda, al posto di quelle sulla produzione in laboratorio. */
export function faqPartner(p, L = 'it') {
  if (!daPartner(p)) return [];
  const g = partner(p), it = L !== 'en';
  return [
    [it ? 'Chi spedisce questo prodotto?' : 'Who ships this product?', testoPartner(p, L)],
    ...(g ? [[it ? 'Quanto tempo serve per riceverlo?' : 'How long does delivery take?', it ? `In genere ${g.min}–${g.max} giorni. Quando il pacco parte ricevi il codice per seguirlo.` : `Usually ${g.min}–${g.max} days. You receive a tracking code when the parcel leaves.`]] : []),
    [it ? 'Posso restituirlo?' : 'Can I return it?', it ? 'Sì, entro 14 giorni dal ricevimento, come indicato nelle Condizioni di vendita. Scrivi a noi, non al partner.' : 'Yes, within 14 days of delivery, as stated in the Terms of sale. Contact us, not the partner.'],
  ];
}

/* ---------- 4. il margine vero (solo nell'Admin, dati privati) ---------- */

export const PARAMETRI = { iva: 22, commPct: 3, commFissa: 0.3, resiPct: 5, dazio: 3, obiettivo: 25 };

/**
 * Quanto resta davvero. Stima prudente: l'IVA pagata al fornitore è trattata
 * come costo e una parte del prezzo è accantonata per resi e rimborsi.
 */
export function margine(costi = {}, prezzo = 0, param = {}) {
  const P = { ...PARAMETRI, ...param };
  const dazio = costi.dazio === '' || costi.dazio == null ? num(P.dazio) : num(costi.dazio);
  const fissi = num(costi.costo) + num(costi.spedizione) + dazio + num(P.commFissa);
  const quota = 1 / (1 + num(P.iva) / 100) - num(P.commPct) / 100 - num(P.resiPct) / 100;
  const p = num(prezzo);
  const euro = p * quota - fissi;
  const tondo = v => { const c = Math.ceil(v) - 0.1; return cent(c < v ? c + 1 : c); };
  const perObiettivo = quota - num(P.obiettivo) / 100;
  return {
    completo: num(costi.costo) > 0,
    costi: cent(fissi),
    euro: cent(euro),
    pct: p > 0 ? Math.round(euro / p * 1000) / 10 : 0,
    perdita: p > 0 && cent(euro) < 0,
    pareggio: quota > 0 ? Math.ceil(fissi / quota * 100) / 100 : 0,
    consigliato: perObiettivo > 0 ? tondo(fissi / perObiettivo) : 0,
  };
}

/* ---------- 5. controlli prima di pubblicare (Admin e CI) ---------- */

export function problemi(config = {}, prodotti = []) {
  const out = [], s = dati(config), V = config.shopifyVarianti || {}, P = Array.isArray(prodotti) ? prodotti : [];
  const grave = testo => out.push({ grave: true, testo }), avviso = testo => out.push({ grave: false, testo });
  if (s.attivo !== undefined && typeof s.attivo !== 'boolean') grave('checkout.shopify.attivo deve essere true o false');
  if (str(s.dominio) && !dominioValido(s.dominio)) grave('il dominio del negozio deve essere nome.myshopify.com o un sottodominio di inglydesign.it');
  const usate = new Map();
  for (const id of Object.keys(V)) {
    const p = P.find(x => String(x.id) === String(id));
    if (!p) { grave('variante collegata al prodotto ' + id + ', che non esiste'); continue; }
    const v = str(V[id]);
    if (!/^\d{6,20}$/.test(v)) grave('prodotto ' + id + ': ID variante non valido (solo cifre)');
    else if (usate.has(v)) grave('prodotti ' + usate.get(v) + ' e ' + id + ': stessa variante Shopify');
    usate.set(v, id);
    if (haScelte(p)) avviso('prodotto ' + id + ': ha più versioni, per ora resta a preventivo (crea un prodotto per versione)');
  }
  for (const p of P) {
    if (daPartner(p) && !partner(p)) grave('prodotto ' + p.id + ': indica i giorni di consegna del partner (minimo e massimo, fino a 90)');
    if (daPartner(p) && p.personalizzabile === true) grave('prodotto ' + p.id + ': un prodotto spedito da un partner non può essere «personalizzabile»');
    for (const k of ['costo', 'fornitore', 'costoFornitore', 'urlFornitore']) if (p[k] !== undefined) grave('prodotto ' + p.id + ': il campo «' + k + '» è privato e finirebbe in un file pubblico');
  }
  if (s.attivo === true) {
    if (!pivaValida((config.datiLegali || {}).piva)) grave('vendita accesa senza una partita IVA valida nei dati aziendali');
    if (!dominioValido(s.dominio)) grave('vendita accesa senza il dominio del negozio Shopify');
    if (s.provaFatta !== true) grave('vendita accesa senza aver confermato l’ordine di prova');
    if (!Object.keys(V).length) avviso('vendita accesa ma nessun prodotto è collegato: sul sito non cambia nulla');
  }
  return out;
}
