/* ============ FORNITURE — materiali da comprare, con link di affiliazione ============

   La vetrina dei consumabili che usiamo e consigliamo: fogli di legno e
   acrilico, oggetti da personalizzare, minuterie, finiture. Non li spediamo
   noi: il cliente compra direttamente dal negozio (Amazon.it, xTool…) e
   INGLY riceve una commissione dal programma di affiliazione.

   Scelte che non si toccano:
   - L'avviso di affiliazione è SEMPRE visibile sulla pagina e su ogni
     scheda dice dove si compra. Lo chiedono l'accordo Amazon Associates
     (senza, l'account viene chiuso e le commissioni perse) e la legge sulla
     pubblicità trasparente. Lo stile e la scelta sono INGLY; il venditore
     è il negozio.
   - Accanto a OGNI pulsante con commissione c'è scritto «Link affiliato»: la
     politica affiliati di Temu lo vuole vicino al link, non in fondo pagina.
   - Niente prezzi: cambiano ogni giorno. Le foto dei negozi restano nel pannello
     (a.rif, mai sul sito) finché il titolare non dichiara di avere il permesso:
     per negozio (negozio.fotoOk) o per singola foto. I termini di Temu chiedono
     il consenso del proprietario (verificato il 2026-12-28). Quelle usate sono
     segnate in a.fotoNegozio e l'avviso in pagina lo dice.
   - Un link esce SOLO verso i domini dichiarati per quel negozio, in https.
     Un indirizzo scritto male nell'Admin non diventa un link.
   - «Lo usiamo in laboratorio» compare solo se il titolare lo ha spuntato.

   I dati stanno in content.json → FORNITURE. Il codice affiliato (per
   Amazon il «tag», es. inglydesign-21) è un identificativo pubblico, non
   una chiave segreta: può stare nel sito (regola 6 rispettata).

   Funzioni pure: tests/test-forniture.mjs. */

export function lingua(v, L = 'it') {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return String(v[L] || v.it || v.en || '');
}

const vuoto = () => ({ negozi: [], categorie: [], articoli: [] });

/**
 * L'interruttore dell'Admin: FORNITURE.attivo === true accende la sezione.
 * Spenta, sparisce tutto insieme: pagina, voce di menu, «Dove comprarlo»
 * nei materiali e «Materiali consigliati» nello Studio. Il valore di serie è
 * spento: l'affiliazione si attiva quando il titolare ha i codici.
 */
export const visibile = (D = {}) => {
  const F = D && (D.FORNITURE || (D.C && D.C.FORNITURE));
  return !!(F && typeof F === 'object' && F.attivo === true);
};
export const dati = (D = {}) => {
  const F = D && (D.FORNITURE || (D.C && D.C.FORNITURE));
  if (!F || typeof F !== 'object' || Array.isArray(F)) return vuoto();
  return {
    ...F,
    negozi: Array.isArray(F.negozi) ? F.negozi.filter(n => n && n.id) : [],
    categorie: Array.isArray(F.categorie) ? F.categorie.filter(c => c && c.id) : [],
    articoli: Array.isArray(F.articoli) ? F.articoli.filter(a => a && a.id) : [],
  };
};

export const negozio = (F, id) => (F.negozi || []).find(n => n.id === id && n.attivo !== false) || null;

const CODICE = /^[A-Za-z0-9._-]{1,64}$/;
export const codiceValido = c => CODICE.test(String(c || '').trim());

const hostDi = url => { try { return new URL(String(url || '')).hostname.toLowerCase(); } catch (e) { return ''; } };
const reteAwin = h => h === 'awin1.com' || h === 'www.awin1.com';

/** L'indirizzo appartiene al negozio? Solo https e solo i suoi domini. */
export function dominioAmmesso(url, neg) {
  if (!neg) return false;
  let u;
  try { u = new URL(String(url || '')); } catch (e) { return false; }
  if (u.protocol !== 'https:' || u.username || u.password) return false;
  const h = u.hostname.toLowerCase();
  /* link di una rete (Awin): vale solo se la destinazione dichiarata è del negozio */
  if (reteAwin(h)) { const dest = u.searchParams.get('ued') || ''; return !!dest && !reteAwin(hostDi(dest)) && dominioAmmesso(dest, neg); }
  return (neg.domini || []).some(d => { d = String(d || '').toLowerCase(); return d && (h === d || h.endsWith('.' + d)); });
}

/**
 * Il link da mettere sul pulsante, già con il codice affiliato.
 * Vuoto se qualcosa non torna: meglio nessun pulsante che un link sbagliato.
 */
export function link(a, F) {
  const neg = negozio(F, a && a.negozio);
  if (!neg) return '';
  let url = String((a && a.url) || '').trim();
  if (!url && a && a.ricerca && neg.ricerca && /\{q\}/.test(neg.ricerca)) {
    url = neg.ricerca.replace('{q}', encodeURIComponent(String(a.ricerca).trim()).replace(/%20/g, '+'));
  }
  if (!url || !dominioAmmesso(url, neg)) return '';
  const u = new URL(url);
  if (neg.parametro && codiceValido(neg.codice) && !reteAwin(u.hostname.toLowerCase()) && !u.searchParams.has(neg.parametro)) u.searchParams.set(neg.parametro, String(neg.codice).trim());
  return u.href;
}

/** Il link è stato creato dal programma di affiliazione? (si riconosce dall'indirizzo) */
export function generatoDalProgramma(url, neg) {
  const h = hostDi(url);
  return !!h && dominioAmmesso(url, neg) && (reteAwin(h) || (neg.linkAffiliati || []).some(d => h === String(d).toLowerCase()));
}

/** Il link porta una commissione? (serve a contare e a dirlo bene nell'avviso) */
export const affiliato = (a, F) => {
  const neg = negozio(F, a && a.negozio);
  if (!neg) return false;
  if (a.url && generatoDalProgramma(a.url, neg)) return true;
  if (neg.parametro) return codiceValido(neg.codice);
  /* senza codice da aggiungere conta solo un link già affiliato, mai una ricerca */
  return !!a.url && (a.affiliato === true || neg.affiliato === true);
};

/* ---- Aggiungere un articolo incollando il link (Admin) ---- */

/** Toglie dal link di un prodotto i parametri inutili (sessione, ricerca, codici altrui). */
export function pulisci(url) {
  let u;
  try { u = new URL(String(url || '').trim()); } catch (e) { return String(url || '').trim(); }
  const h = u.hostname.toLowerCase();
  if (/(^|\.)amazon\.[a-z.]+$/.test(h)) {
    const m = u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=\/|$)/i);
    if (m) return u.origin + '/dp/' + m[1].toUpperCase();
  }
  if (/(^|\.)aliexpress\.com$/.test(h)) {
    const m = u.pathname.match(/\/item\/(\d+)\.html/);
    if (m) return u.origin + '/item/' + m[1] + '.html';
  }
  return u.href;
}

/* i link corti delle app non dicono dove portano e non accettano il codice */
const CORTI = ['amzn.eu', 'amzn.to', 'a.co'];

/**
 * Dal link incollato al negozio giusto.
 * { ok, negozio, url, nome, affiliato, messaggio }
 */
export const linkCorto = url => CORTI.includes(hostDi(url));
export function riconosci(testo, F, { lettore = false } = {}) {
  const grezzo = String(testo || '').trim();
  const no = messaggio => ({ ok: false, negozio: '', url: '', nome: '', affiliato: false, messaggio });
  let u;
  try { u = new URL(grezzo); } catch (e) { return no('Non è un indirizzo valido: copialo intero, con https://'); }
  if (u.protocol !== 'https:') return no('Il link deve iniziare con https://');
  /* con il lettore il link corto si apre da solo e diventa quello lungo */
  if (lettore && linkCorto(grezzo)) {
    const am = (F.negozi || []).find(n => n.id === 'amazon' && n.attivo !== false);
    if (am) return { ok: true, negozio: 'amazon', url: u.href, nome: '', affiliato: codiceValido(am.codice), messaggio: am.nome + ': link corto, il lettore trova quello completo' };
  }
  if (linkCorto(grezzo)) return no('È un link corto di Amazon: aprilo nel browser e copia l’indirizzo lungo (amazon.it/…/dp/…), così il tuo codice viene aggiunto');
  const neg = (F.negozi || []).find(n => dominioAmmesso(grezzo, n));
  if (!neg) return no('Negozio non riconosciuto (' + u.hostname + '): aggiungilo tra i negozi oppure controlla il link');
  if (neg.attivo === false) return no(neg.nome + ' è spento: riaccendilo tra i negozi');
  const url = generatoDalProgramma(grezzo, neg) ? grezzo : pulisci(grezzo);
  const aff = affiliato({ negozio: neg.id, url }, { negozi: [neg] });
  /* Amazon scrive il nome del prodotto nell'indirizzo: è un buon punto di partenza */
  let nome = '';
  const m = u.pathname.match(/^\/(?:-\/[a-z]{2}\/)?([^/]{4,})\/dp\//i);
  if (m) { try { nome = decodeURIComponent(m[1]).replace(/-+/g, ' ').trim().slice(0, 80); } catch (e) {} }
  return { ok: true, negozio: neg.id, url, nome, affiliato: aff,
    messaggio: aff ? neg.nome + ': link con commissione'
      : neg.parametro ? neg.nome + ': manca il tuo codice affiliato, per ora nessuna commissione'
      : neg.nome + ': sembra un link normale, senza commissione. Se l’hai creato dal programma affiliati, spunta «Link affiliato» nell’articolo' };
}

/** Più link insieme, uno per riga. Segnala i doppi, anche con quelli già presenti. */
export function riconosciTutti(testo, F, opz = {}) {
  const visti = new Set((F.articoli || []).filter(a => a.url).map(a => pulisci(a.url)));
  return [...new Set(String(testo || '').split(/\s+/).filter(Boolean))].slice(0, 50).map(riga => {
    const x = { riga, ...riconosci(riga, F, opz) };
    if (x.ok && visti.has(pulisci(x.url))) return { ...x, ok: false, messaggio: 'Già presente tra gli articoli' };
    if (x.ok) visti.add(pulisci(x.url));
    return x;
  });
}

/** I numeri per il riepilogo dell'Admin. */
export function conteggi(F) {
  const vivi = articoli({ ...F, attivo: true });
  const con = vivi.filter(a => affiliato(a, F)).length;
  return { attivi: vivi.length, conCommissione: con, senzaCommissione: vivi.length - con, bozze: (F.articoli || []).filter(a => a.stato !== 'attivo').length };
}

/** La foto della scheda: solo un file nostro (img/…), mai una foto presa dal negozio. */
const fotoBuona = v => { const p = String(v || '').trim(); return /^img\/[A-Za-z0-9._\/-]+\.(webp|png|jpe?g|svg)$/i.test(p) && !p.includes('..') ? p : ''; };
export const foto = a => fotoBuona(a && a.img);
/** Tutte le foto dell'articolo: la principale (img) e poi la gallery. */
export const fotoTutte = a => [...new Set([a && a.img, ...(a && Array.isArray(a.gallery) ? a.gallery : [])].map(fotoBuona).filter(Boolean))];

/** Il video dell'articolo: YouTube, TikTok o un nostro file. null se l'indirizzo non è uno di questi. */
export function videoDi(a) {
  const v = String((a && a.video) || '').trim();
  let m = v.match(/^https:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/);
  if (m) return { tipo: 'iframe', src: 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0', alto: /\/shorts\//.test(v) };
  m = v.match(/^https:\/\/(?:www\.)?tiktok\.com\/@[\w.]+\/video\/(\d+)/);
  if (m) return { tipo: 'iframe', src: 'https://www.tiktok.com/embed/v2/' + m[1], alto: true };
  return /^assets\/videos\/[A-Za-z0-9._-]+\.(mp4|webm)$/.test(v) ? { tipo: 'file', src: v, alto: false } : null;
}

/* ---- Il circuito macchina ↔ prodotto (2026-12-28) ----
   Ogni articolo dice con quale xTool lavorarlo: a.macchine = ['p3','x1','m2'],
   la prima è la più adatta, le altre vanno bene. Senza macchine è un accessorio
   (magneti, anelli) o un pezzo di materiale non dichiarato: non si inventa.
   Solo macchine in vendita: tipi e indirizzi sono confrontati con
   data/macchine.json da tests/test-forniture.mjs. */
export const MACCHINE = [
  { id: 'p3', n: 'P3', slug: 'xtool-p3', img: 'img/mx-p3-400.webp', tipo: { it: 'Laser CO₂ 80 W', en: '80 W CO₂ laser' },
    per: { it: 'Legno, sughero, ardesia e acrilico, anche trasparente: tanti pezzi insieme sul piano da 915 × 458 mm.', en: 'Wood, cork, slate and acrylic, clear included: many pieces at once on the 915 × 458 mm bed.' } },
  { id: 'x1', n: 'X1', slug: 'xtool-x1', img: 'img/mx-x1-400.webp', tipo: { it: 'Laser CO₂ 55 W + altri moduli', en: '55 W CO₂ laser + other modules' },
    per: { it: 'Legno e acrilico con la CO₂ di serie; diodo, fibra, MOPA o UV secondo la configurazione.', en: 'Wood and acrylic with the standard CO₂; diode, fibre, MOPA or UV depending on the configuration.' } },
  { id: 'm2', n: 'M2', slug: 'xtool-m2', img: 'img/mx-m2-400.webp', tipo: { it: 'Laser a diodo 10/20/40 W + IR', en: '10/20/40 W diode laser + IR' },
    per: { it: 'Per iniziare: legno, bambù, sughero e similpelle con il diodo, metallo con il modulo IR. Non l’acrilico trasparente.', en: 'To get started: wood, bamboo, cork and leatherette with the diode, metal with the IR module. Not clear acrylic.' } },
  { id: 'f2', n: 'F2', slug: 'xtool-f2', img: 'img/mx-f2-400.webp', tipo: { it: 'Laser IR 5 W + diodo 15 W', en: '5 W IR + 15 W diode laser' },
    per: { it: 'Pezzi piccoli e veloci: portachiavi, penne, medagliette in metallo. Area da 115 × 115 mm.', en: 'Small pieces, fast: keychains, pens, metal tags. 115 × 115 mm area.' } },
  { id: 'f2-ultra', n: 'F2 Ultra', slug: 'xtool-f2-ultra', img: 'img/mx-f2-ultra-400.webp', tipo: { it: 'Laser MOPA + diodo', en: 'MOPA + diode laser' },
    per: { it: 'Il metallo: marcature profonde e colore sull’acciaio.', en: 'Metal: deep marking and colour on steel.' } },
  { id: 'f2-ultra-uv', n: 'F2 Ultra UV', slug: 'xtool-f2-ultra-uv', img: 'img/mx-f2-ultra-uv-400.webp', tipo: { it: 'Laser UV', en: 'UV laser' },
    per: { it: 'Vetro, plastiche e materiali che soffrono il calore.', en: 'Glass, plastics and heat-sensitive materials.' } },
  { id: 'o1-uv', n: 'O1 Omni', slug: 'xtool-o1-omni', img: 'img/mx-omni-o1-400.webp', tipo: { it: 'Stampante UV a colori', en: 'Colour UV printer' },
    per: { it: 'Loghi e foto a colori su oggetti rigidi: qui si stampa, non si incide.', en: 'Full-colour logos and photos on rigid objects: it prints, it does not engrave.' } },
  { id: 'wonderpress', n: 'WonderPress', slug: 'xtool-wonderpress', img: 'img/mx-wonderpress-400.webp', tipo: { it: 'Pressa a caldo', en: 'Heat press' },
    per: { it: 'Sublimazione e trasferimenti su tessuti e basi trattate.', en: 'Sublimation and transfers on textiles and coated blanks.' } },
];
const macchinaDi = id => MACCHINE.find(m => m.id === id) || null;
/** Le macchine di un articolo, in ordine: la prima è la più adatta. */
export const macchineDi = a => [...new Set(Array.isArray(a && a.macchine) ? a.macchine : [])].map(macchinaDi).filter(Boolean);
export const macchinaValida = id => !!macchinaDi(id);
/** Le macchine che hanno almeno un articolo visibile, con il conteggio. */
export const macchineVive = F => MACCHINE.map(m => ({ ...m, conta: articoli(F, { macchina: m.id }).length })).filter(m => m.conta);
/** Gli articoli da mostrare nella pagina di una macchina: prima quelli per cui è la più adatta
    (a parità, quelli con commissione), poi categorie diverse, così il cliente vede cosa può fare e non quattro portachiavi uguali. */
export function perMacchina(F, id, max = 4) {
  const peso = a => (macchineDi(a)[0].id === id ? 0 : 2) + (affiliato(a, F) ? 0 : 1);
  const tutti = articoli(F, { macchina: id }).sort((x, y) => peso(x) - peso(y));
  const viste = new Set(), primi = tutti.filter(a => !viste.has(a.cat) && viste.add(a.cat));
  return [...primi, ...tutti.filter(a => !primi.includes(a))].slice(0, max);
}
const via = (base, p) => String(base || '').replace(/\/+$/, '') + p;
export const viaMacchina = (m, base = '') => via(base, '/macchine/' + m.slug + '/');
export const viaPerMacchina = (m, base = '') => via(base, '/forniture/?macchina=' + m.id);

/** Gli articoli che si vedono: attivi, con un link valido, filtrabili. */
export function articoli(F, filtro = {}) {
  const { cat, materiale, generatore, macchina } = filtro;
  if (!F || F.attivo !== true) return [];
  return (F.articoli || [])
    .filter(a => a.stato === 'attivo' && link(a, F))
    .filter(a => !cat || a.cat === cat)
    .filter(a => !materiale || (a.materiali || []).includes(materiale))
    .filter(a => !macchina || macchineDi(a).some(m => m.id === macchina))
    .filter(a => !generatore || (a.generatori || []).includes(generatore))
    .sort((x, y) => (Number(x.ordine) || 0) - (Number(y.ordine) || 0));
}

/** Le categorie che hanno almeno un articolo visibile, nell'ordine dichiarato. */
export const categorieVive = F => (F.categorie || []).filter(c => articoli(F, { cat: c.id }).length);

/** I negozi effettivamente usati dagli articoli visibili. */
export const negoziUsati = F => [...new Set(articoli(F).map(a => a.negozio))].map(id => negozio(F, id)).filter(Boolean);

/**
 * L'avviso, sempre presente quando c'è almeno un articolo.
 * Per Amazon contiene la frase richiesta dall'accordo operativo.
 */
export function avviso(F, L = 'it') {
  const usati = negoziUsati(F);
  if (!usati.length) return '';
  /* nessun codice ancora inserito: niente commissioni, quindi non si dichiarano */
  const conCommissione = articoli(F).some(a => affiliato(a, F));
  if (!conCommissione) return L === 'en'
    ? 'Products are sold and shipped by the store shown on each card. INGLY DESIGN selects them and adds its workshop tips.'
    : 'I prodotti sono venduti e spediti dal negozio indicato su ogni scheda. INGLY DESIGN li seleziona e aggiunge i consigli del suo laboratorio.';
  const base = lingua(F.avviso, L) || (L === 'en'
    ? 'Some links on this page are affiliate links: if you buy, the price stays the same for you and INGLY DESIGN may receive a small commission. Products are sold and shipped by the store shown on each card.'
    : 'Alcuni link di questa pagina sono link di affiliazione: se acquisti, per te il prezzo non cambia e INGLY DESIGN può ricevere una piccola commissione. I prodotti sono venduti e spediti dal negozio indicato su ogni scheda.');
  const amazon = usati.some(n => n.id === 'amazon' && codiceValido(n.codice))
    ? (L === 'en' ? ' As an Amazon Associate INGLY DESIGN earns from qualifying purchases.' : ' In qualità di Affiliato Amazon, INGLY DESIGN riceve un guadagno dagli acquisti idonei.')
    : '';
  const delNegozio = articoli(F).some(a => Array.isArray(a.fotoNegozio) && a.fotoNegozio.length);
  const disegni = delNegozio ? (L === 'en' ? ' Pictures are INGLY illustrations or photos supplied by the seller: check exact shape, size and availability on the store page.' : ' Le immagini sono illustrazioni INGLY o foto del venditore: forma, misure e disponibilità esatte sono nella pagina del negozio.')
    : articoli(F).some(foto) ? (L === 'en' ? ' Pictures are INGLY illustrations: check exact shape, size and availability on the store page.' : ' Le immagini sono illustrazioni INGLY: forma, misure e disponibilità esatte sono nella pagina del negozio.') : '';
  return base + amazon + disegni;
}

/** Nome del negozio per il pulsante: «Vedi su Amazon.it». */
export const nomeNegozio = (a, F) => (negozio(F, a && a.negozio) || {}).nome || '';

/** Il nome dell'evento statistico per il clic (GoatCounter accetta solo a-z0-9-). */
export const evento = a => ('fornitura-' + String((a && a.negozio) || 'negozio') + '-' + String((a && a.id) || '')).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);

/* I negozi arrivati dopo: una bozza o un backup più vecchio non li contiene.
   L'Admin li aggiunge se mancano; un negozio spento dal titolare resta spento. */
const NEGOZI_NUOVI = [
  {"id": "aliexpress", "nome": "AliExpress", "domini": ["aliexpress.com"], "linkAffiliati": ["s.click.aliexpress.com"], "parametro": "", "codice": "", "ricerca": "", "affiliato": false, "attivo": true},
  {"id": "temu", "nome": "Temu", "domini": ["temu.com", "temu.to"], "linkAffiliati": ["www.awin1.com"], "parametro": "", "codice": "", "ricerca": "", "affiliato": false, "attivo": true}
];
export function completaNegozi(negozi) {
  NEGOZI_NUOVI.forEach(n => {
    const c = negozi.find(x => x && x.id === n.id);
    if (!c) negozi.push(JSON.parse(JSON.stringify(n)));
    /* temu.to: i link «Condividi» di Temu, arrivati dopo il negozio */
    else if (n.id === 'temu' && Array.isArray(c.domini) && c.domini.includes('temu.com') && !c.domini.includes('temu.to')) c.domini.push('temu.to');
  });
  return negozi;
}

/** Problemi da mostrare nell'Admin prima di pubblicare. */
export function problemi(F) {
  const out = [];
  const ids = new Set(), visti = new Map();
  for (const a of F.articoli || []) {
    if (a.url && visti.has(a.url)) out.push({ grave: false, testo: a.id + ': stesso link di ' + visti.get(a.url) + ', controlla quale dei due è giusto' });
    else if (a.url) visti.set(a.url, a.id);
    if (ids.has(a.id)) out.push({ grave: true, testo: 'Articolo ripetuto: ' + a.id });
    ids.add(a.id);
    if (!negozio(F, a.negozio)) out.push({ grave: true, testo: a.id + ': negozio sconosciuto o spento (' + a.negozio + ')' });
    else if (a.stato === 'attivo' && !link(a, F)) out.push({ grave: true, testo: a.id + ': il link non è del negozio indicato o non è https' });
    const neg = negozio(F, a.negozio);
    if (neg && a.stato === 'attivo' && !neg.parametro && a.url && link(a, F) && !affiliato(a, F) && (neg.linkAffiliati || []).length) out.push({ grave: false, testo: a.id + ': link normale di ' + neg.nome + ', non porta commissioni' });
    if (neg && neg.parametro && codiceValido(neg.codice) && a.url) {
      let altro = ''; try { altro = new URL(a.url).searchParams.get(neg.parametro) || ''; } catch (e) {}
      if (altro && altro !== String(neg.codice).trim()) out.push({ grave: false, testo: a.id + ': il link contiene il codice di un altro (' + altro + '), la commissione non è tua' });
    }
    if (a.stato === 'attivo' && a.daCompletare) out.push({ grave: true, testo: a.id + ': articolo aggiunto dal link e ancora da completare' });
    if ([a.img, ...(Array.isArray(a.gallery) ? a.gallery : [])].some(p => p && !fotoBuona(p))) out.push({ grave: true, testo: a.id + ': la foto deve essere un file del sito (img/…)' });
    if (a.video && !videoDi(a)) out.push({ grave: true, testo: a.id + ': il video deve essere YouTube, TikTok o un file caricato dal pannello' });
    if (!lingua(a.n, 'it')) out.push({ grave: true, testo: a.id + ': manca il nome' });
    if (a.n && !a.n.en) out.push({ grave: false, testo: a.id + ': manca il nome in inglese' });
    (a.macchine || []).filter(x => !macchinaValida(x)).forEach(x => out.push({ grave: false, testo: a.id + ': macchina sconosciuta (' + x + ')' }));
    if (a.cat && !(F.categorie || []).some(c => c.id === a.cat)) out.push({ grave: false, testo: a.id + ': categoria inesistente (' + a.cat + ')' });
  }
  for (const n of F.negozi || []) {
    if (n.parametro && n.codice && !codiceValido(n.codice)) out.push({ grave: true, testo: n.nome + ': codice affiliato non valido' });
    if (n.parametro && !n.codice && (F.articoli || []).some(a => a.negozio === n.id && a.stato === 'attivo')) out.push({ grave: false, testo: n.nome + ': manca il codice affiliato, i link funzionano ma non portano commissioni' });
  }
  return out;
}

/* ---------- le foto della scheda ----------
   Riquadro quadrato, foto INTERA (le foto dei negozi sono quadrate e hanno
   scritte e misure: tagliarle le rende illeggibili). Le altre foto sono
   miniature sempre in vista: niente scorrimento. Il clic sulla grande apre lo
   zoom. Le illustrazioni INGLY sono 16:9: il fondo del riquadro le continua. */
const varianti = (p, mv) => (mv && Array.isArray(mv[p]) ? mv[p] : []).filter(w => w === 400 || w === 800).sort((x, y) => x - y);
const piccola = (p, w) => p.replace(/\.webp$/i, '-' + w + '.webp');
export const fotoSrcset = (p, mv) => { const v = varianti(p, mv); return v.length ? [...v.map(w => piccola(p, w) + ' ' + w + 'w'), p + ' 1600w'].join(', ') : ''; };
export const disegnoIngly = (a, p) => p === 'img/forn-' + (a && a.id) + '.webp';
function riquadroFoto(a, foti, { L, e, mv, compatta }) {
  const en = L === 'en', nome = lingua(a.n, L), alt = p => lingua((a.altFoto || {})[p], L) || nome;
  const img = p => { const ss = fotoSrcset(p, mv); return `<img src="${e(p)}"${ss ? ` srcset="${e(ss)}" sizes="(max-width:640px) 92vw, 400px"` : ''} alt="${e(alt(p))}" width="800" height="800" loading="lazy" decoding="async">`; };
  const classe = 'forn-foto' + (disegnoIngly(a, foti[0]) ? ' forn-foto--dis' : '');
  if (compatta) return `<div class="${classe}">${img(foti[0])}</div>`;
  return `<button type="button" class="${classe}" data-action="forn-zoom" aria-label="${e((en ? 'Enlarge: ' : 'Ingrandisci: ') + alt(foti[0]))}">${img(foti[0])}</button>${foti.length > 1 ? `
  <div class="forn-mini" role="group" aria-label="${e((en ? 'Photos of ' : 'Foto di ') + nome)}">${foti.map((p, i) => `<button type="button" data-action="forn-foto" data-src="${e(p)}" data-srcset="${e(fotoSrcset(p, mv))}" data-dis="${disegnoIngly(a, p) ? 1 : ''}" aria-pressed="${i === 0}" aria-label="${e((en ? 'Photo ' : 'Foto ') + (i + 1) + (en ? ' of ' : ' di ') + foti.length)}"><img src="${e(varianti(p, mv).includes(400) ? piccola(p, 400) : p)}" alt="${e(alt(p))}" width="120" height="120" loading="lazy" decoding="async"></button>`).join('')}</div>` : ''}`;
}
/** Clic su una miniatura: la foto va nel riquadro grande (sito e anteprima del pannello). */
export function cambiaFoto(b, src) {
  const card = b.closest('.forn-card'), g = card && card.querySelector('.forn-foto'), im = g && g.querySelector('img');
  if (!im) return;
  if (b.dataset.srcset && !src) im.setAttribute('srcset', b.dataset.srcset); else im.removeAttribute('srcset');
  im.src = src || b.dataset.src; im.alt = b.querySelector('img').alt;
  g.classList.toggle('forn-foto--dis', !!b.dataset.dis);
  g.setAttribute('aria-label', g.getAttribute('aria-label').split(': ')[0] + ': ' + im.alt);
  card.querySelectorAll('.forn-mini button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}
/** Le foto da mostrare nello zoom, a partire da quella nel riquadro. */
export function fotoZoom(g) {
  const m = [...g.closest('.forn-card').querySelectorAll('.forn-mini button')], im = g.querySelector('img');
  const scelta = m.find(x => x.getAttribute('aria-pressed') === 'true');
  return { lista: m.length ? m.map(x => x.dataset.src) : [im.getAttribute('src')], da: scelta ? scelta.dataset.src : im.getAttribute('src'), alt: m.length ? m.map(x => x.querySelector('img').alt) : [im.alt] };
}

/** HTML della scheda di un articolo (sito, pagine statiche e Studio usano lo stesso). */
export function scheda(a, F, { L = 'it', esc, tinta = '', compatta = false, reveal = false, base = '', mv = null } = {}) {
  const e = esc || (s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const href = link(a, F);
  if (!href) return '';
  const vai = L === 'en' ? 'See it on ' : 'Vedi su ';
  const nostra = a.provato ? `<span class="forn-prova">${L === 'en' ? 'We use it in our workshop' : 'Lo usiamo in laboratorio'}</span>` : '';
  const consiglio = lingua(a.consiglio, L);
  /* nella versione compatta basta la principale */
  const foti = compatta ? fotoTutte(a).slice(0, 1) : fotoTutte(a);
  /* il video sta chiuso: il lettore esterno si carica solo se il cliente lo apre */
  const vd = compatta ? null : videoDi(a), titoloV = 'Video: ' + lingua(a.n, L);
  const video = vd ? `<details class="forn-video"><summary>${L === 'en' ? 'Watch the video' : 'Guarda il video'}</summary>${vd.tipo === 'file' ? `<video src="${e(vd.src)}" controls preload="none" playsinline aria-label="${e(titoloV)}"></video>` : `<iframe${vd.alto ? ' class="alto"' : ''} src="${e(vd.src)}" title="${e(titoloV)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`}</details>` : '';
  /* la macchina ideale, con il link alla sua scheda: è il giunto del circuito */
  const [ideale, ...altre] = macchineDi(a);
  const lk = m => `<a href="${e(viaMacchina(m, base))}">${e(m.n)}</a>`;
  const conMacchina = ideale ? `<p class="forn-mx"><b>${L === 'en' ? 'Best machine' : 'Macchina ideale'}</b> <a class="forn-mx-top" href="${e(viaMacchina(ideale, base))}">xTool ${e(ideale.n)}</a>${altre.length ? `<span>${L === 'en' ? 'Also works with' : 'Va bene anche'} ${altre.map(lk).join(' · ')}</span>` : ''}</p>` : '';
  return `<article class="forn-card${compatta ? ' forn-card--mini' : ''}${reveal ? ' reveal' : ''}">
  ${foti.length ? riquadroFoto(a, foti, { L, e, mv, compatta })
    : `<div class="forn-tinta" style="--forn-tinta:${e(tinta || 'var(--rs-bg-2)')}" aria-hidden="true"><span>${e(a.icona || '◇')}</span></div>`}
  <div class="forn-corpo">
    ${nostra}
    <h3>${e(lingua(a.n, L))}</h3>
    ${lingua(a.desc, L) ? `<p>${e(lingua(a.desc, L))}</p>` : ''}
    ${consiglio && !compatta ? `<p class="forn-consiglio"><b>${L === 'en' ? 'INGLY tip' : 'Il consiglio INGLY'}</b> ${e(consiglio)}</p>` : ''}
    ${video ? video + '\n    ' : ''}${conMacchina}
    <a class="btn btn-ghost forn-vai" href="${e(href)}" target="_blank" rel="sponsored nofollow noopener" data-forn="${e(evento(a))}">${vai}${e(nomeNegozio(a, F))} <span aria-hidden="true">↗</span></a>${affiliato(a, F) ? `
    <small class="forn-aff">${L === 'en' ? 'Affiliate link: we may earn a commission' : 'Link affiliato: possiamo ricevere una commissione'}</small>` : ''}
  </div>
</article>`;
}
