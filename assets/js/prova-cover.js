/* PROVA LA TUA COVER — pagina (prova-cover.html).
   La foto resta sul dispositivo: si disegna in un <canvas> sulla sagoma del telefono scelto
   (motore: prova-cover-motore.js). «Chiedi il preventivo» passa foto, anteprima e file di
   stampa al modulo preventivo con lo stesso meccanismo di «Prova la tua foto incisa»
   (assets/js/forms.js → allegaProvaIncisione). «Invia su WhatsApp» condivide l'anteprima
   (dove il telefono lo permette) o apre la chat con il messaggio già scritto. */
import { MARCHE, modelliAttivi, esempiAttivi, impostazioni, geometria, rettangolo, scalaCopertura, dpi, qualita,
  FINITURE, COVER, descrizione } from './prova-cover-motore.js';

const $ = id => document.getElementById(id);
const MAX_FILE = 30 * 1024 * 1024, LATO_LAVORO = 2400, CHIAVE = 'ingly_prova_incisione';
const WA_RISERVA = 'https://wa.me/393296904627';
const FONT = [
  ['josefin', '600 1px "Josefin Sans", sans-serif', 'Josefin'],
  ['serif', 'italic 600 1px Georgia, "Times New Roman", serif', { it: 'Elegante', en: 'Elegant' }],
  ['script', '400 1px "Segoe Script", "Snell Roundhand", "Brush Script MT", cursive', { it: 'Corsivo', en: 'Script' }],
  ['forte', '900 1px "Arial Black", Impact, sans-serif', { it: 'Deciso', en: 'Bold' }],
];

const translations = {
  it: {
    eyebrow: "Cover personalizzate · stampa UV · iPhone e Samsung",
    infoTitle: "Cover personalizzate stampate in UV, dal nostro laboratorio di Palermo",
    infoIntro: "La cover diventa tua: una foto, un disegno, il logo della tua attività o un nome. La stampiamo in UV direttamente sulla cover, con colori pieni e anche il bianco, e la spediamo in tutta Italia. Con lo strumento qui sopra vedi subito il risultato sul tuo modello di telefono.",
    howTitle: "Come funziona",
    how1: "Scegli marca e modello del telefono.",
    how2: "Carica la tua foto, sistemala e aggiungi un nome o una data.",
    how3: "Chiedi il preventivo o scrivici su WhatsApp: ti mandiamo la bozza da approvare, poi stampiamo e spediamo.",
    phonesTitle: "Telefoni disponibili",
    phonesMore: "Altri modelli su richiesta: scrivici quale telefono hai.",
    uvTitle: "Perché la stampa UV",
    uvText: "L'inchiostro si indurisce sotto la luce UV nell'istante in cui tocca la cover: niente sbavature, dettagli fini e colori brillanti. Si stampa anche il bianco, che sulla cover trasparente fa da base e rende la foto coprente.",
    uvMore: "Scopri di più sulla <a href=\"tecnologie/uv/\">stampa UV diretta</a>.",
    moreTitle: "Altre idee personalizzate",
    moreText: "Preferisci l'incisione? Guarda <a href=\"prova-incisione.html\">la tua foto incisa al laser</a>. E poi <a href=\"collezioni/portachiavi/\">portachiavi personalizzati</a>, <a href=\"stampa-3d/\">stampa 3D su misura</a>, <a href=\"collezioni/aziende/\">gadget aziendali</a> con il tuo logo e <a href=\"collezioni/personalizzabili/\">tutti gli oggetti da personalizzare</a>.",
    faqTitle: "Domande frequenti sulle cover personalizzate",
    fq0: "Come faccio a creare una cover personalizzata con la mia foto?",
    fa0: "Scegli marca e modello del telefono, carica la foto e sistemala nell'anteprima: puoi spostarla, ingrandirla, ruotarla e aggiungere un nome o una data. Poi chiedi il preventivo (anteprima e file di stampa arrivano già allegati) oppure scrivici su WhatsApp. Prima di stampare ti mandiamo la bozza da approvare.",
    fq1: "Per quali telefoni fate le cover?",
    fa1: "Per gli ultimi modelli iPhone e Samsung Galaxy elencati in questa pagina. Se il tuo telefono non c'è, scrivicelo nel preventivo: facciamo cover anche per altri modelli.",
    fq2: "Quanto costa una cover stampata in UV?",
    fa2: "Il prezzo indicativo è nel riquadro di questa pagina. Quello esatto dipende da modello, tipo di cover e lavorazione: contattaci e te lo confermiamo prima di stampare.",
    fq3: "Che cos'è la stampa UV e perché è adatta alle cover?",
    fa3: "Gli inchiostri UV si induriscono sotto la luce ultravioletta nell'istante in cui toccano la cover: i colori restano pieni e brillanti, i dettagli fini, e si stampa anche il bianco. Sulla cover trasparente il bianco fa da base sotto la foto e rende i colori coprenti.",
    fq4: "Quanto tempo ci vuole?",
    fa4: "In genere la produzione richiede circa 7 giorni lavorativi dall'approvazione della bozza, più i tempi di spedizione. Se hai una scadenza, dillo nella richiesta.",
    fq5: "Spedite in tutta Italia? Posso ritirare a Palermo?",
    fa5: "Sì, spediamo in tutta Italia. A Palermo puoi anche ritirare in laboratorio, su appuntamento.",
    fq6: "Che foto serve per una buona stampa?",
    fa6: "Una foto nitida, meglio verticale: la cover è alta circa il doppio di quanto è larga. L'anteprima ti dice la qualità di stampa (ottima, buona o bassa). Usa solo foto tue o che hai il diritto di usare.",
    fq7: "La mia foto viene caricata su internet?",
    fa7: "No: l'anteprima si crea sul tuo dispositivo. La foto ci arriva solo se scegli tu di mandarcela con il preventivo o su WhatsApp.",
    kicker: 'PROVA LA TUA COVER', back: '← Tutti i generatori', title: 'Cover personalizzate<br><span>con la tua foto.</span>',
    intro: "Scegli il telefono, carica una foto e guarda subito come viene la tua cover stampata in UV: colori pieni e brillanti, anche il bianco. L'anteprima si crea sul tuo dispositivo: la foto non viene inviata a nessuno finché non scegli tu di mandarcela.",
    settings: 'La tua cover', brand: '1. Marca', model: '2. Modello',
    modelNote: 'Non trovi il tuo telefono? Scrivicelo nel preventivo: facciamo cover anche per altri modelli.',
    examples: 'Oppure prova un esempio:', exampleOn: 'Questo è un esempio: carica la tua foto per vedere la tua cover.',
    file: '3. La tua foto', fileNote: 'JPG, PNG, WebP o HEIC · massimo 30 MB · puoi anche trascinarla o incollarla qui.',
    fit: 'Riempi la cover', center: 'Centra', rot90: 'Ruota 90°', zoom: 'Ingrandimento', rot: 'Rotazione',
    case: '4. Cover', base: 'Base bianca sotto la stampa',
    baseNote: "Sulla cover trasparente il bianco rende i colori pieni. Senza, la foto resta un po' trasparente e lascia vedere il telefono.",
    finish: '5. Finitura', bg: 'Colore di fondo', text: '6. Testo (facoltativo)', textPh: 'Es. un nome o una data',
    font: 'Carattere', color: 'Colore', size: 'Dimensione', pos: 'Posizione',
    toQuote: 'Chiedi il preventivo con questa cover', wa: 'Invia su WhatsApp', download: "Scarica l'anteprima",
    notice: 'Anteprima indicativa: sagoma e fotocamere sono semplificate e i colori sullo schermo possono variare. Prima di stampare ti confermiamo modello, resa e prezzo.',
    previewTitle: 'Anteprima', empty: 'Carica una foto: la vedrai qui sulla cover del tuo telefono.',
    help: 'Trascina la foto per spostarla, usa la rotellina o due dita per ingrandirla. Da tastiera: frecce per spostare, + e − per ingrandire.',
    guides: 'Mostra i margini di stampa', ready: 'Pronto. La foto resta sul tuo dispositivo.',
    tip1: 'Meglio una foto verticale e nitida: la cover è alta circa il doppio di quanto è larga.',
    tip2: 'Tieni volti e scritte lontani dalla zona delle fotocamere: lì la cover è aperta.',
    tip3: 'Usa solo foto tue o che hai il diritto di usare (niente loghi o personaggi di altri).',
    foot: 'Anteprima originale INGLY, creata sul tuo dispositivo.',
    tooBig: 'Foto troppo grande (massimo 30 MB).', badFile: 'Questa foto non si apre nel browser: salvala come JPG o PNG e riprova.',
    working: 'Preparo la foto…', done: 'Fatto. Sposta e ingrandisci la foto come preferisci.',
    q: { ottima: 'Qualità di stampa ottima', buona: 'Qualità di stampa buona', bassa: 'Foto piccola: la stampa può venire sgranata' },
    qShort: { ottima: 'ottima', buona: 'buona', bassa: 'bassa' },
    from: p => `Da ${p} €`, priceNote: 'Prezzo indicativo: quello esatto dipende da modello, cover e lavorazione. Contattaci e te lo confermiamo prima di stampare.', contact: 'Contattaci per il prezzo',
    waPrezzo: m => `Ciao INGLY! Vorrei il prezzo di una cover personalizzata con stampa UV per ${m}.`, saved: 'Ti porto al preventivo con anteprima e file di stampa allegati…',
    noSpace: "Il browser non ha spazio per passare le immagini al preventivo: scarica l'anteprima e allegala tu nel modulo.",
    waOpen: "Si apre WhatsApp: allega l'anteprima appena scaricata e inviaci il messaggio.",
    waShared: 'Anteprima pronta da inviare: scegli WhatsApp.', off: 'La prova cover al momento non è disponibile. Scrivici su WhatsApp o chiedi un preventivo.',
    aria: (n, c) => `Anteprima della cover ${c} per ${n}`, cover: 'cover', alt: 'Il tuo telefono',
  },
  en: {
    eyebrow: "Custom phone cases · UV printing · iPhone and Samsung",
    infoTitle: "Custom UV-printed phone cases from our Palermo workshop",
    infoIntro: "Make the case yours: a photo, a drawing, your business logo or a name. We UV-print it straight onto the case, with full colour and white too, and ship across Italy. With the tool above you see the result on your phone model right away.",
    howTitle: "How it works",
    how1: "Pick your phone brand and model.",
    how2: "Upload your photo, adjust it and add a name or a date.",
    how3: "Ask for a quote or message us on WhatsApp: we send you a proof to approve, then we print and ship.",
    phonesTitle: "Available phones",
    phonesMore: "Other models on request: tell us which phone you have.",
    uvTitle: "Why UV printing",
    uvText: "The ink cures under UV light the instant it touches the case: no smudges, fine detail and bright colours. White can be printed too: on a clear case it goes underneath and makes the photo solid.",
    uvMore: "Learn more about <a href=\"tecnologie/uv/\">direct UV printing</a>.",
    moreTitle: "More custom ideas",
    moreText: "Prefer engraving? See <a href=\"prova-incisione.html\">your photo laser-engraved</a>. Plus <a href=\"collezioni/portachiavi/\">custom keychains</a>, <a href=\"stampa-3d/\">custom 3D printing</a>, <a href=\"collezioni/aziende/\">corporate gifts</a> with your logo and <a href=\"collezioni/personalizzabili/\">everything you can personalise</a>.",
    faqTitle: "FAQ about custom phone cases",
    fq0: "How do I create a custom phone case with my photo?",
    fa0: "Pick your phone brand and model, upload the photo and adjust it in the preview: move, zoom, rotate and add a name or a date. Then ask for a quote (preview and print file are attached) or message us on WhatsApp. Before printing we send you a proof to approve.",
    fq1: "Which phones do you make cases for?",
    fa1: "The latest iPhone and Samsung Galaxy models listed on this page. If your phone is not listed, tell us in the quote: we make cases for other models too.",
    fq2: "How much does a UV-printed case cost?",
    fa2: "The indicative price is shown in the box on this page. The exact one depends on model, case type and finish: contact us and we will confirm it before printing.",
    fq3: "What is UV printing and why does it suit phone cases?",
    fa3: "UV inks cure under ultraviolet light the instant they touch the case: colours stay full and bright, details stay sharp, and white can be printed too. On a clear case white goes under the photo as a base and makes the colours solid.",
    fq4: "How long does it take?",
    fa4: "Production usually takes about 7 working days from proof approval, plus shipping. If you have a deadline, tell us in the request.",
    fq5: "Do you ship across Italy? Can I collect in Palermo?",
    fa5: "Yes, we ship across Italy. In Palermo you can also collect at the workshop, by appointment.",
    fq6: "What kind of photo works best?",
    fa6: "A sharp photo, ideally portrait: the case is about twice as tall as it is wide. The preview shows the print quality (excellent, good or low). Only use photos that are yours or that you have the right to use.",
    fq7: "Is my photo uploaded to the internet?",
    fa7: "No: the preview is made on your device. We only receive the photo if you choose to send it with the quote or on WhatsApp.",
    kicker: 'TRY YOUR PHONE CASE', back: '← All generators', title: 'Custom phone cases<br><span>with your photo.</span>',
    intro: 'Pick your phone, upload a photo and see right away how your UV-printed case looks: full, bright colours, white included. The preview is made on your device: the photo is not sent anywhere until you choose to send it to us.',
    settings: 'Your case', brand: '1. Brand', model: '2. Model',
    modelNote: 'Phone not listed? Tell us in the quote: we make cases for other models too.',
    examples: 'Or try an example:', exampleOn: 'This is an example: upload your photo to see your own case.',
    file: '3. Your photo', fileNote: 'JPG, PNG, WebP or HEIC · up to 30 MB · you can also drag or paste it here.',
    fit: 'Fill the case', center: 'Centre', rot90: 'Rotate 90°', zoom: 'Zoom', rot: 'Rotation',
    case: '4. Case', base: 'White underbase', baseNote: 'On a clear case white makes colours solid. Without it the photo stays slightly see-through.',
    finish: '5. Finish', bg: 'Background colour', text: '6. Text (optional)', textPh: 'E.g. a name or a date',
    font: 'Font', color: 'Colour', size: 'Size', pos: 'Position',
    toQuote: 'Ask for a quote with this case', wa: 'Send on WhatsApp', download: 'Download preview',
    notice: 'Indicative preview: outline and cameras are simplified and screen colours may vary. Before printing we confirm model, result and price.',
    previewTitle: 'Preview', empty: 'Upload a photo: you will see it here on your phone case.',
    help: 'Drag the photo to move it, use the wheel or two fingers to zoom. Keyboard: arrows to move, + and − to zoom.',
    guides: 'Show print margins', ready: 'Ready. The photo stays on your device.',
    tip1: 'A sharp portrait photo works best: the case is about twice as tall as it is wide.',
    tip2: 'Keep faces and text away from the camera area: the case is open there.',
    tip3: 'Only use your own photos or ones you have the right to use (no third-party logos or characters).',
    foot: 'Original INGLY preview, made on your device.',
    tooBig: 'Photo too large (max 30 MB).', badFile: 'This photo cannot be opened in the browser: save it as JPG or PNG and try again.',
    working: 'Preparing the photo…', done: 'Done. Move and zoom the photo as you like.',
    q: { ottima: 'Excellent print quality', buona: 'Good print quality', bassa: 'Small photo: the print may look grainy' },
    qShort: { ottima: 'excellent', buona: 'good', bassa: 'low' },
    from: p => `From €${p}`, priceNote: 'Indicative price: the exact one depends on model, case and finish. Contact us and we will confirm it before printing.', contact: 'Contact us for the price',
    waPrezzo: m => `Hi INGLY! I would like the price of a custom UV-printed case for ${m}.`, saved: 'Taking you to the quote with preview and print file attached…',
    noSpace: 'Your browser has no room to pass the images to the quote: download the preview and attach it yourself.',
    waOpen: 'WhatsApp is opening: attach the preview you just downloaded and send us the message.',
    waShared: 'Preview ready to send: choose WhatsApp.', off: 'The case preview is not available right now. Message us on WhatsApp or ask for a quote.',
    aria: (n, c) => `Preview of the ${c} case for ${n}`, cover: 'case', alt: 'Your phone',
  },
};

let lingua = 'it', CFG = {}, MODELLI = [], ESEMPI = [], IMP = { attivo: true, prezzo: null }, WA = WA_RISERVA;
const st = { marca: 'apple', id: '', cover: 'trasparente', finitura: 'lucida', base: true, bg: null,
  testo: '', font: 'josefin', txtCol: '#ffffff', txtSize: 10, txtPos: 82, guide: false,
  foto: null, esempio: -1, fw: 0, fh: 0, nw: 0, nh: 0, nome: 'foto', cx: 0, cy: 0, zoom: 1, rot: 0 };
let ciclo = 0;
const tx = k => translations[lingua][k];
const modello = () => MODELLI.find(m => m.id === st.id) || MODELLI[0];
function stato(msg, errore = false) { const el = $('status'); el.textContent = msg; el.dataset.error = String(errore); }

/* ---------- testi e scelte ---------- */
function testi() {
  document.documentElement.lang = lingua;
  document.title = lingua === 'en' ? 'Custom photo phone cases for iPhone and Samsung, UV printed — INGLY DESIGN' : 'Cover personalizzate con foto per iPhone e Samsung, stampa UV — INGLY DESIGN';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = tx(el.dataset.i18n); if (typeof v !== 'string') return;
    if (el.dataset.i18n === 'title') el.innerHTML = v; else el.textContent = v; /* titolo: markup statico nostro */
  });
  /* testi con link: markup statico nostro (nessun dato dell'utente) */
  document.querySelectorAll('[data-i18n-html]').forEach(el => { const v = tx(el.dataset.i18nHtml); if (typeof v === 'string') el.innerHTML = v; });
  document.querySelectorAll('[data-ph]').forEach(el => { const v = tx(el.dataset.ph); if (typeof v === 'string') el.placeholder = v; });
  $('langSwitch').textContent = lingua === 'it' ? 'EN' : 'IT';
  $('langSwitch').setAttribute('aria-label', lingua === 'it' ? 'Switch to English' : 'Passa in italiano');
  scelte(); info(); pianifica();
}
const radio = (nome, val, testo, att, extra = '') =>
  `<label><input type="radio" name="${nome}" value="${val}"${att ? ' checked' : ''}>${extra}${testo}</label>`;
const escH = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function scelte() {
  const marche = Object.keys(MARCHE).filter(k => MODELLI.some(m => m.marca === k));
  if (!marche.includes(st.marca)) st.marca = marche[0];
  $('marche').innerHTML = marche.map(k => radio('marca', k, MARCHE[k], k === st.marca)).join('');
  const lista = MODELLI.filter(m => m.marca === st.marca);
  if (!lista.some(m => m.id === st.id)) st.id = lista[0] ? lista[0].id : '';
  $('modelli').innerHTML = lista.map(m => radio('modello', m.id, escH(m.nome), m.id === st.id)).join('');
  $('covers').innerHTML = Object.entries(COVER).map(([k, c]) => radio('cover', k, c[lingua], k === st.cover,
    `<i style="background:${k === 'trasparente' ? 'linear-gradient(135deg,#fff8,#cfd6e044)' : c.retro}"></i>`)).join('');
  $('finiture').innerHTML = Object.entries(FINITURE).map(([k, f]) => radio('finitura', k, f[lingua], k === st.finitura)).join('');
  $('font').innerHTML = FONT.map(([k, , n]) => `<option value="${k}"${k === st.font ? ' selected' : ''}>${typeof n === 'string' ? n : n[lingua]}</option>`).join('');
  $('base').closest('.field').hidden = st.cover !== 'trasparente';
  $('esempiBox').hidden = !ESEMPI.length;
  $('esempi').innerHTML = ESEMPI.map((e, i) => `<button type="button" data-es="${i}" aria-pressed="${i === st.esempio}">${escH(e.nome[lingua])}</button>`).join('');
}
/* l'elenco dei telefoni nel testo segue quello del pannello */
function elencoModelli() {
  const el = $('elencoModelli'); if (!el || !MODELLI.length) return;
  el.innerHTML = Object.keys(MARCHE).filter(k => MODELLI.some(m => m.marca === k))
    .map(k => `<li><b>${MARCHE[k]}</b>: ${MODELLI.filter(m => m.marca === k).map(m => escH(m.nome)).join(', ')}</li>`).join('');
}
/* il prezzo «da» va nei dati per Google solo se il titolare l'ha messo nel pannello */
function datiPrezzo() {
  if (!IMP.prezzo || document.getElementById('ldPrezzo')) return;
  const url = 'https://inglydesign.it/prova-cover.html';
  const ld = { '@context': 'https://schema.org', '@type': 'Service', '@id': url + '#servizio', name: 'Cover personalizzate con stampa UV',
    offers: { '@type': 'Offer', url, priceCurrency: 'EUR', price: String(IMP.prezzo), availability: 'https://schema.org/InStock',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: String(IMP.prezzo), priceCurrency: 'EUR' },
      seller: { '@id': 'https://inglydesign.it/#organizzazione' } } };
  const sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.id = 'ldPrezzo'; sc.textContent = JSON.stringify(ld);
  document.head.appendChild(sc);
}
function info() {
  const m = modello(); if (!m) return;
  $('modelName').textContent = m.nome + ' · ' + COVER[st.cover][lingua] + ' · ' + FINITURE[st.finitura][lingua];
  $('tela').setAttribute('aria-label', tx('aria')(m.nome, COVER[st.cover][lingua].toLowerCase()));
  $('prezzoBox').hidden = !IMP.prezzo;
  if (IMP.prezzo) {
    $('price').textContent = tx('from')(lingua === 'it' ? String(IMP.prezzo).replace('.', ',') : String(IMP.prezzo));
    $('contatta').href = WA.replace(/\?.*$/, '') + '?text=' + encodeURIComponent(tx('waPrezzo')(m.nome));
  }
  const q = $('qual'); const v = valutazione();
  q.hidden = !v; if (v) { q.dataset.q = v.q; q.textContent = `${tx('q')[v.q]} · ${v.d} dpi`; }
}
function valutazione() {
  if (!st.foto) return null;
  const g = geometria(modello()), s = scalaFoto(g) * (st.fw / st.nw); /* mm per pixel della foto ORIGINALE */
  const d = Math.round(dpi(s)); return { d, q: qualita(d) };
}

/* ---------- foto ---------- */
async function caricaFoto(file, esempio = -1) {
  if (!file) return;
  if (file.size > MAX_FILE) return stato(tx('tooBig'), true);
  if (file.type && !/^image\//.test(file.type)) return stato(tx('badFile'), true);
  stato(tx('working'));
  let src = null, nw = 0, nh = 0;
  try {
    if (typeof createImageBitmap === 'function') { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); nw = src.width; nh = src.height; }
  } catch (_) { src = null; }
  if (!src) {
    try {
      src = await new Promise((ok, ko) => { const u = URL.createObjectURL(file), i = new Image();
        i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); ko(new Error('decode')); }; i.src = u; });
      nw = src.naturalWidth; nh = src.naturalHeight;
    } catch (_) { return stato(tx('badFile'), true); }
  }
  if (!(nw > 0 && nh > 0)) return stato(tx('badFile'), true);
  /* copia di lavoro ridotta: telefoni con poca memoria non soffrono e il disegno resta fluido */
  const k = Math.min(1, LATO_LAVORO / Math.max(nw, nh)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(nw * k)); c.height = Math.max(1, Math.round(nh * k));
  c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  Object.assign(st, { foto: c, fw: c.width, fh: c.height, nw, nh, cx: 0, cy: 0, zoom: 1, rot: 0 });
  st.esempio = esempio;
  st.nome = (file.name || 'foto').replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 40) || 'foto';
  for (const id of ['fit', 'center', 'rot90', 'zoom', 'rot', 'toQuote', 'wa', 'download']) $(id).disabled = false;
  $('zoom').value = 100; $('rot').value = 0; uscite();
  $('empty').hidden = true;
  stato(tx(esempio >= 0 ? 'exampleOn' : 'done')); info(); pianifica(); scelte();
  if (esempio < 0) $('photo').dataset.tua = '1';
  /* sul telefono l'anteprima è sotto le opzioni: la porto in vista */
  if (esempio < 0 && matchMedia('(max-width: 880px)').matches) $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
/* mm per pixel della copia di lavoro, con ingrandimento */
function scalaFoto(g) {
  const ruotata = Math.abs(Math.round(st.rot / 90)) % 2 === 1 && Math.abs(st.rot % 90) < 1;
  const w = ruotata ? st.fh : st.fw, h = ruotata ? st.fw : st.fh;
  return scalaCopertura(w, h, g.stampa) * st.zoom;
}
function uscite() { $('zoomOut').textContent = Math.round(st.zoom * 100) + '%'; $('rotOut').textContent = Math.round(st.rot) + '°'; }

/* ---------- disegno ---------- */
const FONT_DI = k => (FONT.find(f => f[0] === k) || FONT[0])[1];
function disegnaCover(c, m, g, { k, pad, effetti = true, stampa = false }) {
  const C = COVER[st.cover] || COVER.trasparente, t = g.parete;
  c.setTransform(k, 0, 0, k, pad * k, pad * k);
  const esterno = new Path2D(); rettangolo(esterno, 0, 0, g.W, g.H, g.R);
  const retro = new Path2D(); rettangolo(retro, t, t, m.l, m.a, m.r);
  const s = g.stampa, f = g.foro;
  if (!stampa) {
    /* ombra e bordo */
    c.save(); c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = 5 * k; c.shadowOffsetY = 2.5 * k;
    c.fillStyle = st.cover === 'trasparente' ? 'rgba(215,222,232,.9)' : C.bordo; c.fill(esterno); c.restore();
    /* retro: il telefono (cover trasparente) o la plastica colorata */
    const gr = c.createLinearGradient(0, 0, g.W, g.H);
    if (st.cover === 'trasparente') { gr.addColorStop(0, '#e4e7ed'); gr.addColorStop(1, '#c4c9d2'); } else { gr.addColorStop(0, C.retro); gr.addColorStop(1, C.retro); }
    c.fillStyle = gr; c.fill(retro);
  } else { c.fillStyle = '#ffffff'; c.fill(esterno); }
  /* stampa: dentro l'area utile, con il foro fotocamere escluso */
  c.save();
  const area = new Path2D(); rettangolo(area, s.x, s.y, s.w, s.h, s.r); rettangolo(area, f.x, f.y, f.w, f.h, f.r);
  c.clip(area, 'evenodd');
  const trasp = st.cover === 'trasparente' && !st.base && !stampa;
  if (st.bg) { c.globalAlpha = trasp ? 0.85 : 1; c.fillStyle = st.bg; c.fillRect(s.x, s.y, s.w, s.h); c.globalAlpha = 1; }
  if (st.foto) {
    const sc = scalaFoto(g);
    c.save();
    c.translate(s.x + s.w / 2 + st.cx, s.y + s.h / 2 + st.cy); c.rotate(st.rot * Math.PI / 180); c.scale(sc, sc);
    if (trasp) { c.globalAlpha = 0.86; c.globalCompositeOperation = 'multiply'; }
    if (st.finitura === 'opaca' && !stampa && 'filter' in c) c.filter = 'saturate(.9) contrast(.95) brightness(1.02)';
    c.imageSmoothingQuality = 'high';
    c.drawImage(st.foto, -st.fw / 2, -st.fh / 2);
    c.restore();
  }
  if (st.testo) {
    c.save();
    const px = Math.max(3, st.txtSize);
    c.font = FONT_DI(st.font).replace('1px', px + 'px');
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = px; while (c.measureText(st.testo).width > s.w - 6 && size > 3) { size -= 0.5; c.font = FONT_DI(st.font).replace('1px', size + 'px'); }
    if (!stampa) { c.shadowColor = 'rgba(0,0,0,.28)'; c.shadowBlur = 1.2 * k; }
    c.fillStyle = st.txtCol;
    if (trasp) c.globalAlpha = 0.9;
    c.fillText(st.testo, s.x + s.w / 2, s.y + s.h * st.txtPos / 100);
    c.restore();
  }
  c.restore();
  if (stampa) {
    /* file di stampa: zona fotocamere segnata, niente effetti */
    c.save(); c.fillStyle = '#eeeeee'; const fp = new Path2D(); rettangolo(fp, f.x, f.y, f.w, f.h, f.r); c.fill(fp);
    c.setLineDash([1.5, 1]); c.lineWidth = 0.35; c.strokeStyle = '#e0007a'; c.stroke(fp); c.restore();
    return;
  }
  /* fotocamere del telefono nel foro */
  fotocamere(c, m, g);
  /* bordo del foro: lo spessore della cover */
  c.save(); const fp = new Path2D(); rettangolo(fp, f.x, f.y, f.w, f.h, f.r);
  c.lineWidth = 0.9; c.strokeStyle = st.cover === 'trasparente' ? 'rgba(255,255,255,.75)' : C.bordo; c.stroke(fp);
  c.lineWidth = 0.35; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(fp); c.restore();
  if (effetti) {
    /* finitura: riflesso lucido o velatura opaca, solo sulla cover */
    c.save(); c.clip(esterno);
    if (st.finitura === 'lucida') {
      const lg = c.createLinearGradient(0, 0, g.W, g.H * 0.75);
      lg.addColorStop(0, 'rgba(255,255,255,.30)'); lg.addColorStop(0.28, 'rgba(255,255,255,.06)');
      lg.addColorStop(0.42, 'rgba(255,255,255,0)'); lg.addColorStop(0.62, 'rgba(255,255,255,.10)'); lg.addColorStop(0.7, 'rgba(255,255,255,0)');
      c.fillStyle = lg; c.fillRect(0, 0, g.W, g.H);
    } else { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 0, g.W, g.H); }
    c.restore();
  }
  /* bordo esterno con luce */
  c.save(); c.lineWidth = t * 0.9;
  const bl = c.createLinearGradient(0, 0, g.W, g.H);
  if (st.cover === 'nera') { bl.addColorStop(0, '#3a3b40'); bl.addColorStop(1, '#0b0b0d'); }
  else if (st.cover === 'bianca') { bl.addColorStop(0, '#ffffff'); bl.addColorStop(1, '#d9d9d6'); }
  else { bl.addColorStop(0, 'rgba(255,255,255,.95)'); bl.addColorStop(1, 'rgba(170,180,195,.75)'); }
  const bordo = new Path2D(); rettangolo(bordo, t / 2, t / 2, g.W - t, g.H - t, g.R - t / 2);
  c.strokeStyle = bl; c.stroke(bordo); c.restore();
  if (st.guide) guide(c, g);
}
function fotocamere(c, m, g) {
  const cam = g.camera, ox = g.ox, oy = g.oy;
  const metallo = st.cover === 'trasparente' ? '#b9bec7' : '#8d929b';
  c.save();
  const fo = new Path2D(); rettangolo(fo, g.foro.x, g.foro.y, g.foro.w, g.foro.h, g.foro.r); c.clip(fo);
  /* il telefono che si vede dal foro */
  c.fillStyle = st.cover === 'trasparente' ? '#cdd2da' : '#3a3c42'; c.fillRect(g.foro.x, g.foro.y, g.foro.w, g.foro.h);
  if (cam.piano || !cam.separate) {
    const p = new Path2D(); rettangolo(p, cam.x + ox, cam.y + oy, cam.w, cam.h, cam.r);
    const gp = c.createLinearGradient(cam.x + ox, cam.y + oy, cam.x + ox + cam.w, cam.y + oy + cam.h);
    gp.addColorStop(0, '#5b5f68'); gp.addColorStop(1, '#2b2d33'); c.fillStyle = gp; c.fill(p);
    c.lineWidth = 0.4; c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(p);
  }
  if (cam.isola) { const p = new Path2D(); rettangolo(p, cam.isola.x + ox, cam.isola.y + oy, cam.isola.w, cam.isola.h, cam.isola.r); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill(p); }
  for (const l of cam.lenti) {
    const x = l.x + ox, y = l.y + oy, r = l.d / 2;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = metallo; c.fill();
    const gl = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r * 0.82);
    gl.addColorStop(0, '#3b4a66'); gl.addColorStop(0.45, '#0d111a'); gl.addColorStop(1, '#05070b');
    c.beginPath(); c.arc(x, y, r * 0.82, 0, Math.PI * 2); c.fillStyle = gl; c.fill();
    c.beginPath(); c.arc(x - r * 0.28, y - r * 0.3, r * 0.14, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  }
  for (const fl of cam.flash) {
    const x = fl.x + ox, y = fl.y + oy, r = fl.d / 2;
    const gf = c.createRadialGradient(x, y, 0, x, y, r); gf.addColorStop(0, '#fffbe8'); gf.addColorStop(1, '#d8cfa8');
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = gf; c.fill();
  }
  c.restore();
}
function guide(c, g) {
  c.save(); c.setLineDash([2, 1.4]); c.lineWidth = 0.4; c.strokeStyle = '#ff2d95';
  const s = g.stampa, f = g.foro;
  const p = new Path2D(); rettangolo(p, s.x, s.y, s.w, s.h, s.r); c.stroke(p);
  const q = new Path2D(); rettangolo(q, f.x - 1.5, f.y - 1.5, f.w + 3, f.h + 3, f.r + 1.5); c.stroke(q);
  c.restore();
}

const PAD = 8;
function disegna() {
  ciclo = 0;
  const m = modello(); if (!m) return;
  const g = geometria(m), tela = $('tela');
  const dpr = Math.min(2, window.devicePixelRatio || 1), k = 5.2 * dpr;
  const W = Math.round((g.W + 2 * PAD) * k), H = Math.round((g.H + 2 * PAD) * k);
  if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
  const c = tela.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H);
  disegnaCover(c, m, g, { k, pad: PAD });
  info();
}
function pianifica() { if (!ciclo) ciclo = requestAnimationFrame(disegna); }

/* ---------- interazione: trascina, pizzica, rotellina, tastiera, inclinazione ---------- */
const puntatori = new Map(); let base = null;
function mmPerPxSchermo() { const r = $('tela').getBoundingClientRect(), g = geometria(modello()); return (g.W + 2 * PAD) / Math.max(1, r.width); }
function zoomA(z) { st.zoom = Math.max(0.5, Math.min(4, z)); $('zoom').value = Math.round(st.zoom * 100); uscite(); pianifica(); }
function interazione() {
  const tela = $('tela'), stage = $('stage'), tilt = $('tilt');
  tela.addEventListener('pointerdown', e => {
    if (!st.foto) return; tela.setPointerCapture(e.pointerId);
    puntatori.set(e.pointerId, { x: e.clientX, y: e.clientY }); tela.classList.add('drag');
    if (puntatori.size === 2) { const [a, b] = [...puntatori.values()]; base = { d: Math.hypot(a.x - b.x, a.y - b.y), z: st.zoom }; }
    tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg');
  });
  tela.addEventListener('pointermove', e => {
    const p = puntatori.get(e.pointerId);
    if (!p) {
      if (e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      }
      return;
    }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (puntatori.size === 2 && base) { const [a, b] = [...puntatori.values()]; zoomA(base.z * Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, base.d)); return; }
    const k = mmPerPxSchermo(); st.cx += dx * k; st.cy += dy * k; limita(); pianifica();
  });
  const fine = e => { puntatori.delete(e.pointerId); if (puntatori.size < 2) base = null; if (!puntatori.size) tela.classList.remove('drag'); };
  tela.addEventListener('pointerup', fine); tela.addEventListener('pointercancel', fine);
  stage.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
  stage.addEventListener('wheel', e => { if (!st.foto) return; e.preventDefault(); zoomA(st.zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  stage.addEventListener('keydown', e => {
    if (!st.foto) return; const passo = e.shiftKey ? 5 : 1.5;
    const azioni = { ArrowLeft: () => { st.cx -= passo; }, ArrowRight: () => { st.cx += passo; }, ArrowUp: () => { st.cy -= passo; }, ArrowDown: () => { st.cy += passo; },
      '+': () => zoomA(st.zoom * 1.08), '=': () => zoomA(st.zoom * 1.08), '-': () => zoomA(st.zoom / 1.08) };
    if (azioni[e.key]) { e.preventDefault(); azioni[e.key](); limita(); pianifica(); }
  });
  /* trascina un file o incollalo */
  const drop = $('drop');
  for (const el of [drop, stage]) {
    el.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); });
    el.addEventListener('dragleave', () => drop.classList.remove('over'));
    el.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) caricaFoto(f); });
  }
  document.addEventListener('paste', e => { const it = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.kind === 'file' && /^image\//.test(i.type)); if (it) caricaFoto(it.getAsFile()); });
}
/* la foto non può uscire del tutto dalla cover */
function limita() { const g = geometria(modello()), mx = g.stampa.w * 0.75, my = g.stampa.h * 0.75; st.cx = Math.max(-mx, Math.min(mx, st.cx)); st.cy = Math.max(-my, Math.min(my, st.cy)); }

/* ---------- uscite: anteprima, file di stampa, preventivo, WhatsApp ---------- */
function anteprimaCanvas(sfondo) {
  const m = modello(), g = geometria(m), k = 6, c = document.createElement('canvas');
  c.width = Math.round((g.W + 2 * PAD) * k); c.height = Math.round((g.H + 2 * PAD) * k);
  const x = c.getContext('2d'); if (sfondo) { x.fillStyle = sfondo; x.fillRect(0, 0, c.width, c.height); }
  const guida = st.guide; st.guide = false; disegnaCover(x, m, g, { k, pad: PAD }); st.guide = guida;
  return c;
}
function fileStampa() {
  const m = modello(), g = geometria(m), k = 300 / 25.4, c = document.createElement('canvas');
  c.width = Math.round(g.W * k); c.height = Math.round(g.H * k);
  disegnaCover(c.getContext('2d'), m, g, { k, pad: 0, stampa: true });
  return c.toDataURL('image/jpeg', 0.9);
}
function fotoRidotta(max = 1600) {
  const k = Math.min(1, max / Math.max(st.fw, st.fh)), c = document.createElement('canvas');
  c.width = Math.round(st.fw * k); c.height = Math.round(st.fh * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(st.foto, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85);
}
const nomeFile = () => `cover-${modello().id}-${st.nome}`;
function testoOrdine(L = lingua) {
  const v = valutazione();
  return descrizione(L, { modello: modello().nome, cover: st.cover, finitura: st.finitura, base: st.base, testo: st.testo, qual: v ? translations[L].qShort[v.q] : '' });
}
function scarica() {
  anteprimaCanvas(null).toBlob(b => {
    if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nomeFile() + '.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');
}
function alPreventivo() {
  if (!st.foto) return;
  const ant = anteprimaCanvas('#ffffff').toDataURL('image/jpeg', 0.86), fs = fileStampa();
  const base = { t: Date.now(), descrizione: testoOrdine() };
  const prove = [
    [{ nome: `anteprima-${nomeFile()}.jpg`, dati: ant }, { nome: `stampa-${nomeFile()}.jpg`, dati: fs }, { nome: `${st.nome}.jpg`, dati: fotoRidotta() }],
    [{ nome: `anteprima-${nomeFile()}.jpg`, dati: ant }, { nome: `stampa-${nomeFile()}.jpg`, dati: fs }],
    [{ nome: `anteprima-${nomeFile()}.jpg`, dati: ant }],
  ];
  for (const file of prove) {
    try { sessionStorage.setItem(CHIAVE, JSON.stringify(Object.assign({}, base, { file }))); stato(tx('saved')); location.assign('quote/?da=prova-cover'); return; }
    catch (_) { try { sessionStorage.removeItem(CHIAVE); } catch (__) {} }
  }
  stato(tx('noSpace'), true);
}
async function whatsapp() {
  if (!st.foto) return;
  const msg = testoOrdine(), url = WA.replace(/\?.*$/, '') + '?text=' + encodeURIComponent(msg);
  try {
    const blob = await new Promise(ok => anteprimaCanvas('#ffffff').toBlob(ok, 'image/jpeg', 0.88));
    const file = blob && typeof File === 'function' ? new File([blob], nomeFile() + '.jpg', { type: 'image/jpeg' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: msg }); stato(tx('waShared')); return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  scarica(); stato(tx('waOpen'));
  window.open(url, '_blank', 'noopener');
}

/* ---------- avvio ---------- */
function marcaDelDispositivo() {
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad/.test(ua)) return 'apple';
  if (/Android/.test(ua)) return 'samsung';
  return 'apple';
}
async function avvia() {
  try { lingua = localStorage.getItem('ingly_lang') === 'en' ? 'en' : 'it'; } catch (_) {}
  try { const r = await fetch('data/config.json', { cache: 'no-cache' }); if (r.ok) CFG = await r.json(); } catch (_) {}
  MODELLI = modelliAttivi(CFG); IMP = impostazioni(CFG); ESEMPI = esempiAttivi(CFG);
  elencoModelli(); datiPrezzo();
  if (CFG && typeof CFG.whatsapp === 'string' && /^https:\/\/wa\.me\/\d+/.test(CFG.whatsapp)) WA = CFG.whatsapp;
  const q = new URLSearchParams(location.search), voluto = q.get('modello');
  const scelto = MODELLI.find(m => m.id === voluto);
  st.marca = scelto ? scelto.marca : marcaDelDispositivo(); st.id = scelto ? scelto.id : '';
  testi();
  if (!IMP.attivo) { document.querySelector('.workspace').hidden = true; stato(tx('off')); const p = document.createElement('p'); p.className = 'notice'; p.textContent = tx('off'); document.querySelector('.intro').appendChild(p); return; }
  $('langSwitch').addEventListener('click', () => { lingua = lingua === 'it' ? 'en' : 'it'; try { localStorage.setItem('ingly_lang', lingua); } catch (_) {} testi(); });
  $('modeSwitch').addEventListener('click', () => {
    const r = document.documentElement, v = r.dataset.mode === 'light' ? 'dark' : 'light';
    r.dataset.mode = v; try { localStorage.setItem('ingly_mode', v); } catch (_) {}
  });
  $('photo').addEventListener('change', e => caricaFoto(e.target.files && e.target.files[0]));
  $('esempi').addEventListener('click', e => { const b = e.target.closest('[data-es]'); if (b) caricaEsempio(+b.dataset.es); });
  $('marche').addEventListener('change', e => { st.marca = e.target.value; st.id = ''; scelte(); pianifica(); });
  $('modelli').addEventListener('change', e => { st.id = e.target.value; limita(); pianifica(); });
  $('covers').addEventListener('change', e => { st.cover = e.target.value; $('base').closest('.field').hidden = st.cover !== 'trasparente'; pianifica(); });
  $('finiture').addEventListener('change', e => { st.finitura = e.target.value; pianifica(); });
  $('base').addEventListener('change', e => { st.base = e.target.checked; pianifica(); });
  $('bgOn').addEventListener('change', e => { $('bgCol').disabled = !e.target.checked; st.bg = e.target.checked ? $('bgCol').value : null; pianifica(); });
  $('bgCol').addEventListener('input', e => { if ($('bgOn').checked) { st.bg = e.target.value; pianifica(); } });
  $('txt').addEventListener('input', e => { st.testo = e.target.value.slice(0, 30); pianifica(); });
  $('font').addEventListener('change', e => { st.font = e.target.value; pianifica(); });
  $('txtCol').addEventListener('input', e => { st.txtCol = e.target.value; pianifica(); });
  $('txtSize').addEventListener('input', e => { st.txtSize = +e.target.value; pianifica(); });
  $('txtPos').addEventListener('input', e => { st.txtPos = +e.target.value; pianifica(); });
  $('guides').addEventListener('change', e => { st.guide = e.target.checked; pianifica(); });
  $('zoom').addEventListener('input', e => zoomA(+e.target.value / 100));
  $('rot').addEventListener('input', e => { st.rot = +e.target.value; uscite(); pianifica(); });
  $('fit').addEventListener('click', () => { st.cx = st.cy = 0; zoomA(1); });
  $('center').addEventListener('click', () => { st.cx = st.cy = 0; pianifica(); });
  $('rot90').addEventListener('click', () => { st.rot = ((Math.round(st.rot / 90) * 90 + 90 + 180) % 360) - 180; $('rot').value = st.rot; uscite(); pianifica(); });
  $('download').addEventListener('click', scarica);
  $('toQuote').addEventListener('click', alPreventivo);
  $('wa').addEventListener('click', whatsapp);
  interazione();
  window.addEventListener('resize', pianifica);
  if (document.fonts && document.fonts.load) document.fonts.load('600 20px "Josefin Sans"').then(pianifica, () => {});
  /* all'apertura la cover non è vuota: primo esempio già caricato */
  if (ESEMPI.length) caricaEsempio(0);
}
/* foto d'esempio del titolare (img/…): stessa strada di una foto caricata */
async function caricaEsempio(i) {
  const e = ESEMPI[i]; if (!e) return;
  try {
    const r = await fetch(e.foto); if (!r.ok) throw new Error('HTTP ' + r.status);
    const blob = await r.blob();
    if ($('photo').dataset.tua && i === 0 && st.esempio < 0) return; /* il cliente ha già caricato la sua foto */
    await caricaFoto(new File([blob], 'esempio-' + (i + 1) + '.' + (e.foto.split('.').pop() || 'webp'), { type: blob.type || 'image/webp' }), i);
  } catch (err) { console.warn('[INGLY] esempio non caricato', err); }
}
avvia();
