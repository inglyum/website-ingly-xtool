/* PRIMA → DOPO (2026-12-22)
   Richiesta del titolare: «una parte importante riguardo l'incisione: come
   trasformiamo un semplice oggetto in qualcosa di unico… prima e dopo, fatto
   bene, professionale… non solo incisione laser ma anche stampa UV».

   Gli esempi sono i lavori del Portfolio che hanno sia la foto «Prima» sia la
   foto «Dopo» (pannello → Portfolio → scheda progetto). Nessun dato nuovo da
   mantenere a parte: un lavoro con le due foto compare qui da solo.
     PORT[i] = [icona, titolo{it,en}, colori, copertina, link, D]
     D.prima, D.dopo     foto img/… (obbligatorie)
     D.tecnica           'laser' | 'uv' | 'laser-uv' (etichetta dell'esempio)
     D.inHome === false  il lavoro resta nel Portfolio ma non in questa sezione
     D.didascalia {it,en} riga sotto il confronto (se manca: il titolo)
   content.json → PRIMADOPO = { attivo, eyebrow, titolo, enfasi, testo, … }
   (facoltativo) sostituisce i testi di base.

   scripts/build.mjs scrive la sezione nelle pagine (primo disegno, leggibile
   da Google); nel browser applicaPrimaDopo la ridisegna solo se i dati sono
   cambiati dal pannello. Regole: srcset solo con varianti esistenti (2),
   nessuna animazione sulle immagini (1: si muove il ritaglio, non la foto),
   nessuna classe .reveal (12), testi sempre come testo. */
import { valida, srcsetDi } from './home-sezioni.js';

const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const lingua = (x, L) => (x && typeof x === 'object') ? String(x[L] || x.it || x.en || '') : String(x || '');
const duo = (tag, x, L, attr = '') => '<' + tag + attr + ' data-maison-it="' + esc(lingua(x, 'it')) + '" data-maison-en="' + esc(lingua(x, 'en')) + '">' + esc(lingua(x, L)) + '</' + tag + '>';

export const TECNICHE = {
  laser: { it: 'Incisione laser', en: 'Laser engraving' },
  uv: { it: 'Stampa UV', en: 'UV printing' },
  'laser-uv': { it: 'Laser + stampa UV', en: 'Laser + UV printing' },
};

export const PD_BASE = {
  attivo: true,
  eyebrow: { it: 'Prima → Dopo', en: 'Before → After' },
  titolo: { it: 'Da oggetto semplice', en: 'From a simple object' },
  enfasi: { it: 'a pezzo unico.', en: 'to a one-of-a-kind piece.' },
  testo: {
    it: 'Una scatola in legno come tante. Poi il laser incide un titolo, un fregio, una frase dentro al coperchio, e diventa un regalo che esiste una volta sola. Trascina la linea e guarda la differenza.',
    en: 'A wooden box like many others. Then the laser engraves a title, an ornament, a line inside the lid, and it becomes a gift that exists only once. Drag the line and see the difference.',
  },
  laser: {
    it: 'Incisione laser: legno, pelle, vetro, plexiglass e metallo. Il segno fa parte dell\'oggetto e non si consuma.',
    en: 'Laser engraving: wood, leather, glass, acrylic and metal. The mark becomes part of the object and does not wear off.',
  },
  uv: {
    it: 'Stampa UV: colori pieni e dettagli fini direttamente su legno, plexiglass, metallo, vetro e ceramica.',
    en: 'UV printing: full colour and fine detail straight onto wood, acrylic, metal, glass and ceramic.',
  },
  passi: {
    it: ['Scegli l\'oggetto, dal catalogo o il tuo', 'Prepariamo la grafica e te la mostriamo prima', 'Incidiamo o stampiamo, pezzo per pezzo'],
    en: ['Choose the object, from our catalogue or your own', 'We prepare the artwork and show it to you first', 'We engrave or print it, piece by piece'],
  },
  cta: { it: 'Trasforma il tuo oggetto', en: 'Transform your object' },
  wa: { it: 'Chiedi su WhatsApp', en: 'Ask on WhatsApp' },
  waMsg: { it: 'Ciao! Ho visto il «prima e dopo» sul sito: vorrei personalizzare un oggetto.', en: 'Hi! I saw the before/after on your website: I would like to personalise an object.' },
  trascina: { it: 'Confronta prima e dopo', en: 'Compare before and after' },
  prima: { it: 'Prima', en: 'Before' },
  dopo: { it: 'Dopo', en: 'After' },
  progetto: { it: 'Guarda tutte le foto del lavoro', en: 'See every photo of this project' },
};

/** I testi della sezione: quelli di base, sostituiti campo per campo da content.json → PRIMADOPO. */
export function testiPD(T) {
  const t = T && typeof T === 'object' && !Array.isArray(T) ? T : {};
  const out = { ...PD_BASE };
  for (const k of Object.keys(PD_BASE)) {
    if (k === 'attivo') continue;
    const v = t[k];
    if (k === 'passi') { if (v && Array.isArray(v.it) && v.it.length) out.passi = { it: v.it.map(String), en: Array.isArray(v.en) && v.en.length ? v.en.map(String) : v.it.map(String) }; continue; }
    if (v && typeof v === 'object' && String(v.it || '').trim()) out[k] = { it: String(v.it), en: String(v.en || v.it) };
  }
  out.attivo = t.attivo !== false;
  return out;
}

/** Gli esempi: i lavori del Portfolio con foto «Prima» e «Dopo», non nascosti. */
export function esempiPD(PORT, { esiste } = {}) {
  const ok = p => valida(p) && (typeof esiste !== 'function' || esiste(p));
  return (Array.isArray(PORT) ? PORT : []).map((t, i) => {
    const D = Array.isArray(t) && t[5] && typeof t[5] === 'object' ? t[5] : null;
    if (!D || D.inHome === false || !ok(D.prima) || !ok(D.dopo)) return null;
    return {
      indice: i,
      titolo: t[1] && typeof t[1] === 'object' ? t[1] : { it: String(t[1] || ''), en: String(t[1] || '') },
      prima: D.prima, dopo: D.dopo,
      tecnica: TECNICHE[D.tecnica] ? D.tecnica : 'laser',
      didascalia: D.didascalia && typeof D.didascalia === 'object' && String(D.didascalia.it || '').trim() ? D.didascalia : null,
      foto: (Array.isArray(D.foto) ? D.foto : []).filter(ok).length,
    };
  }).filter(Boolean);
}

/* posizione di partenza della linea: un terzo, così il «dopo» (la parte incisa) si vede bene */
export const POS0 = 30;

/** Il confronto trascinabile (usato anche nella scheda progetto del Portfolio). */
export function htmlConfronto(e, { L = 'it', mv = {}, T = PD_BASE, eager = false, sizes = '(max-width: 820px) 92vw, 560px' } = {}) {
  const tit = lingua(e.titolo, L);
  const img = (p, cl, alt) => {
    const ss = srcsetDi(p, mv);
    return '<img class="pd__img ' + cl + '" src="' + esc(p) + '"' + (ss ? ' srcset="' + esc(ss) + '" sizes="' + sizes + '"' : '')
      + ' alt="' + esc(alt) + '" width="1200" height="1200"' + (eager ? '' : ' loading="lazy"') + ' decoding="async" draggable="false">';
  };
  const tec = lingua(TECNICHE[e.tecnica] || TECNICHE.laser, L);
  return '<div class="pd__confronto" style="--pos:' + POS0 + '%" data-pd-confronto>'
    + img(e.prima, 'pd__img--prima', lingua(T.prima, L) + ': ' + tit + (L === 'en' ? ', the plain object before personalisation' : ', l\'oggetto liscio prima della personalizzazione'))
    + '<div class="pd__dopo">' + img(e.dopo, 'pd__img--dopo', lingua(T.dopo, L) + ': ' + tit + (L === 'en' ? ', personalised with ' : ', personalizzato con ') + tec.toLowerCase() + (L === 'en' ? ' by INGLY DESIGN' : ' da INGLY DESIGN')) + '</div>'
    + duo('span', T.prima, L, ' class="pd__etich pd__etich--prima" aria-hidden="true"')
    + duo('span', T.dopo, L, ' class="pd__etich pd__etich--dopo" aria-hidden="true"')
    + '<span class="pd__linea" aria-hidden="true"><span class="pd__maniglia"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>'
    + '<input class="pd__range" type="range" min="0" max="100" value="' + POS0 + '" step="1" aria-label="' + esc(lingua(T.trascina, L) + ': ' + tit) + '" data-pd-range>'
    + '</div>';
}

/** Il contenuto della sezione (dentro <section class="prima-dopo">). */
export function htmlPrimaDopo(PORT, { L = 'it', mv = {}, testi, esiste, wa = 'https://wa.me/393296904627', id = 'primaDopo' } = {}) {
  const T = testiPD(testi);
  const es = esempiPD(PORT, { esiste });
  if (!T.attivo || !es.length) return '';
  const e = es[0];
  const w = String(wa || 'https://wa.me/393296904627');
  const waHref = w + (w.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(lingua(T.waMsg, 'it'));
  const schede = es.length > 1
    ? '<div class="pd__esempi" role="group" aria-label="Esempi">' + es.map((x, i) => '<button type="button" class="pd__esempio" data-action="pd-esempio" data-arg="' + x.indice + '" aria-pressed="' + (i === 0) + '">'
      + duo('span', TECNICHE[x.tecnica], L, ' class="pd__esempio-tec"') + duo('span', x.titolo, L) + '</button>').join('') + '</div>'
    : '';
  const passi = (T.passi[L] || T.passi.it).map((p, i) => '<li data-maison-it="' + esc(T.passi.it[i] || p) + '" data-maison-en="' + esc((T.passi.en || [])[i] || p) + '">' + esc(p) + '</li>').join('');
  return '<div class="wrap pd">'
    + '<div class="pd__testa">' + duo('span', T.eyebrow, L, ' class="eyebrow"')
    + '<h2 id="' + id + 'Titolo">' + duo('span', T.titolo, L) + ' ' + duo('em', T.enfasi, L) + '</h2>'
    + duo('p', T.testo, L, ' class="pd__lead"') + '</div>'
    + '<div class="pd__corpo">'
    + '<ul class="pd__tecniche">' + duo('li', T.laser, L, ' class="pd__tec pd__tec--laser"') + duo('li', T.uv, L, ' class="pd__tec pd__tec--uv"') + '</ul>'
    + schede
    + '<ol class="pd__passi">' + passi + '</ol>'
    + '<p class="pd__cta"><a class="btn btn-primary" href="quote" data-nav="quote">' + duo('span', T.cta, L) + '</a>'
    + '<a class="btn" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + duo('span', T.wa, L) + '</a></p>'
    + '</div>'
    + '<figure class="pd__figura" data-pd-indice="' + e.indice + '">' + htmlConfronto(e, { L, mv, T })
    + '<figcaption class="pd__didascalia">' + duo('span', TECNICHE[e.tecnica], L, ' class="pd__didascalia-tec"') + ' ' + duo('span', e.didascalia || e.titolo, L)
    + (e.foto ? ' <button type="button" class="pd__progetto" data-action="pd-progetto" data-arg="' + e.indice + '">' + duo('span', T.progetto, L) + ' →</button>' : '')
    + '</figcaption></figure>'
    + '</div>';
}

/** Firma dei dati: si ridisegna solo se cambia. */
export function firmaPrimaDopo(PORT, testi) {
  const s = JSON.stringify([esempiPD(PORT), testiPD(testi)]);
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const SEZ_RE = id => new RegExp('<section class="prima-dopo" id="' + id + '"[^>]*>[^]*?<\\/section><!--/' + id + '-->');

/** Per scripts/build.mjs: riscrive le sezioni nella pagina (home e Personalizza). */
export function sezioniPrimaDopoInPagina(html, PORT, { mv = {}, testi, esiste, wa } = {}) {
  let out = String(html);
  for (const id of ['primaDopo', 'primaDopoPers']) {
    const re = SEZ_RE(id);
    if (!re.test(out)) continue;
    const corpo = htmlPrimaDopo(PORT, { L: 'it', mv, testi, esiste, wa, id });
    out = out.replace(re, () => '<section class="prima-dopo" id="' + id + '" aria-labelledby="' + id + 'Titolo" data-firma="' + firmaPrimaDopo(PORT, testi) + '"' + (corpo ? '' : ' hidden') + '>' + corpo + '</section><!--/' + id + '-->');
  }
  return out;
}

/* ---------- nel browser ---------- */
const imposta = (box, v) => {
  const n = Math.round(Math.max(0, Math.min(100, +v || 0)) * 10) / 10;
  box.style.setProperty('--pos', n + '%');
  const r = box.querySelector('[data-pd-range]'); if (r && +r.value !== Math.round(n)) r.value = Math.round(n);
};

/* la «passata laser»: alla prima vista la linea parte dal bordo destro e scopre il «dopo» */
function passata(box) {
  if (box.dataset.pdPassata) return;
  box.dataset.pdPassata = '1';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.classList.add('pd--passata');
  const t0 = performance.now(), dur = 1500;
  const ease = x => 1 - Math.pow(1 - x, 3);
  const passo = t => {
    if (box.dataset.pdToccato) { box.classList.remove('pd--passata'); return; }
    const k = Math.min(1, (t - t0) / dur);
    imposta(box, 100 - (100 - POS0) * ease(k));
    if (k < 1) requestAnimationFrame(passo); else box.classList.remove('pd--passata');
  };
  imposta(box, 100);
  requestAnimationFrame(passo);
}

let osservatore = null;
function osserva(root) {
  const boxes = root.querySelectorAll('[data-pd-confronto]:not([data-pd-passata])');
  if (!boxes.length) return;
  if (!('IntersectionObserver' in window)) return;
  if (!osservatore) osservatore = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) { osservatore.unobserve(x.target); passata(x.target); }
  }), { threshold: 0.45 });
  boxes.forEach(b => osservatore.observe(b));
}

let legato = false;
/** Trascinamento (mouse e dito) e tastiera: un solo gruppo di ascoltatori per tutta la pagina. */
export function initPrimaDopo(doc = document) {
  osserva(doc);
  if (legato) return;
  legato = true;
  let attivo = null;
  const daEvento = (box, ev) => { const r = box.getBoundingClientRect(); return r.width ? ((ev.clientX - r.left) / r.width) * 100 : 50; };
  doc.addEventListener('pointerdown', ev => {
    const box = ev.target.closest && ev.target.closest('[data-pd-confronto]');
    if (!box || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    attivo = box; box.dataset.pdToccato = '1'; box.classList.add('pd--trascina');
    imposta(box, daEvento(box, ev));
    try { box.setPointerCapture(ev.pointerId); } catch (_) {}
  });
  doc.addEventListener('pointermove', ev => { if (attivo) imposta(attivo, daEvento(attivo, ev)); });
  const fine = () => { if (attivo) attivo.classList.remove('pd--trascina'); attivo = null; };
  doc.addEventListener('pointerup', fine);
  doc.addEventListener('pointercancel', fine);
  doc.addEventListener('input', ev => {
    const r = ev.target.closest && ev.target.closest('[data-pd-range]');
    if (!r) return;
    const box = r.closest('[data-pd-confronto]'); if (!box) return;
    box.dataset.pdToccato = '1'; imposta(box, r.value);
  });
}

/** Cambia esempio (pulsanti sopra il confronto). */
export function mostraEsempio(el, PORT, { L = 'it', mv = {}, testi } = {}) {
  const sez = el.closest('.prima-dopo'); if (!sez) return false;
  const idx = +el.dataset.arg;
  const e = esempiPD(PORT).find(x => x.indice === idx); if (!e) return false;
  const T = testiPD(testi);
  const fig = sez.querySelector('.pd__figura'); if (!fig) return false;
  fig.dataset.pdIndice = String(idx);
  fig.innerHTML = htmlConfronto(e, { L, mv, T, eager: true })
    + '<figcaption class="pd__didascalia">' + duo('span', TECNICHE[e.tecnica], L, ' class="pd__didascalia-tec"') + ' ' + duo('span', e.didascalia || e.titolo, L)
    + (e.foto ? ' <button type="button" class="pd__progetto" data-action="pd-progetto" data-arg="' + e.indice + '">' + duo('span', T.progetto, L) + ' →</button>' : '')
    + '</figcaption>';
  sez.querySelectorAll('.pd__esempio').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
  passata(fig.querySelector('[data-pd-confronto]'));
  return true;
}

/** Nel browser: ridisegna le sezioni se i dati del pannello sono diversi da quelli scritti nella pagina. */
export function applicaPrimaDopo(PORT, L = 'it', { testi, wa, doc = document } = {}) {
  let n = 0;
  const f = firmaPrimaDopo(PORT, testi);
  const mv = (window.INGLY && window.INGLY.MV) || {};
  for (const id of ['primaDopo', 'primaDopoPers']) {
    const sez = doc.getElementById(id);
    if (!sez || PORT === undefined) continue;
    if (sez.dataset.firma !== f) {
      const corpo = htmlPrimaDopo(PORT, { L, mv, testi, wa, id });
      sez.innerHTML = corpo; sez.hidden = !corpo; sez.dataset.firma = f; n++;
    }
  }
  initPrimaDopo(doc);
  return n;
}
