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
  suggerimento: { it: 'Trascina', en: 'Drag' },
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
      ordine: D.ordinePD !== '' && D.ordinePD != null && Number.isFinite(+D.ordinePD) ? +D.ordinePD : Infinity,
    };
  }).filter(Boolean)
    /* ordine scelto nel pannello (pagina Prima → Dopo), poi la posizione nel Portfolio */
    .sort((a, b) => (a.ordine - b.ordine) || (a.indice - b.indice))
    .map(({ ordine, ...e }) => e);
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
    + duo('span', T.suggerimento || PD_BASE.suggerimento, L, ' class="pd__suggerimento" aria-hidden="true"')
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

/** Per il pannello: rimette in `html` le sezioni com'erano in `da` (pagine che non le mostrano). */
export function copiaSezioniPrimaDopo(da, html) {
  let out = String(html);
  for (const id of ['primaDopo', 'primaDopoPers']) {
    const re = SEZ_RE(id), m = String(da).match(re);
    if (m && re.test(out)) out = out.replace(re, () => m[0]);
  }
  return out;
}

/* ---------- nel browser: «Laser Reveal» (2026-12-23) ----------
   Richiesta del titolare: «rendilo ultima generazione, con effetti».
   - Nella sezione la linea segue lo SCORRIMENTO: scendendo nella pagina il laser
     «incide» la scatola e si ferma a un terzo quando il confronto è al centro.
   - Mentre la linea si muove, una TESTINA laser corre su e giù lungo la linea
     (come la macchina vera), con SCINTILLE (canvas) e un bordo di BRACE sul lato
     appena inciso, che si raffredda quando la linea si ferma.
   - Computer: la linea segue il mouse senza cliccare, la foto si inclina in 3D
     con un riflesso di luce. Telefono: si trascina col dito ovunque sulla foto.
   - Al primo tocco il visitatore comanda: lo scorrimento non sposta più la linea.
   - «Riduci movimento»: niente scintille, inclinazione né scorrimento; la linea
     resta a un terzo e si muove solo quando la si trascina.
   Prestazioni: un solo ciclo requestAnimationFrame per tutta la pagina, attivo
   solo mentre qualcosa si muove; lo scorrimento è letto solo per i confronti
   visibili. Le foto non si animano mai (regola 1): si muovono ritaglio e linea. */
const riduci = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const mouseFine = () => !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
const easeOut = x => 1 - Math.pow(1 - x, 3);
const STATI = new WeakMap();
const VIVI = new Set();
const VISIBILI = new Set();
let ciclo = 0;

function stato(box) {
  let s = STATI.get(box);
  if (!s) {
    const v = parseFloat(box.style.getPropertyValue('--pos'));
    s = { pos: isNaN(v) ? POS0 : v, meta: null, k: 0.3, corsa: null, testa: 0.5, dir: 1, calore: 0, parti: [], cv: null, ctx: null, dpr: 1, w: 0, h: 0, col: null,
      scorre: !!box.closest('.prima-dopo') };
    STATI.set(box, s);
  }
  return s;
}

/* A ogni fotogramma si scrive SOLO sui pochi elementi che si muovono (ritaglio, linea,
   etichette, suggerimento): cambiare variabili CSS sul contenitore costringeva il browser
   a ricalcolare gli stili di tutto il confronto (misurato: +60% di tempo «stile»). */
const ETICH = (p, da, a) => Math.max(0, Math.min(1, (p - da) / a));
function parti(box, s) {
  if (!s.el || !s.el.dopo || !s.el.dopo.isConnected) s.el = {
    dopo: box.querySelector('.pd__dopo'), linea: box.querySelector('.pd__linea'), sugg: box.querySelector('.pd__suggerimento'),
    ep: box.querySelector('.pd__etich--prima'), ed: box.querySelector('.pd__etich--dopo'), range: box.querySelector('[data-pd-range]'),
  };
  /* da qui in poi linea e suggerimento si spostano solo con transform */
  if (!s.el.preso) { s.el.preso = true; if (s.el.linea) s.el.linea.style.left = '0px'; if (s.el.sugg) s.el.sugg.style.left = '0px'; }
  return s.el;
}
const imposta = (box, v) => {
  const n = Math.round(Math.max(0, Math.min(100, +v || 0)) * 100) / 100;
  const s = stato(box); s.pos = n;
  const e = parti(box, s);
  const w = s.w || (s.w = box.clientWidth), px = (n / 100 * w).toFixed(1) + 'px';
  if (e.dopo) e.dopo.style.clipPath = 'inset(0 0 0 ' + n + '%)';
  if (e.linea) e.linea.style.transform = 'translateX(' + px + ')';
  if (e.sugg) e.sugg.style.transform = 'translateX(calc(' + px + ' - 50%))';
  if (e.ep) e.ep.style.opacity = ETICH(n, 12, 14).toFixed(2);
  if (e.ed) e.ed.style.opacity = ETICH(88 - n, 0, 14).toFixed(2);
  if (e.range && +e.range.value !== Math.round(n)) e.range.value = Math.round(n);
};
/* a riposo: le variabili sul contenitore (per lo stile di base e la scheda progetto) */
const fissa = box => { const s = stato(box); box.style.setProperty('--pos', s.pos + '%'); box.style.setProperty('--p', String(s.pos)); };
const calore = (box, s) => {
  const e = parti(box, s), c = s.calore < 0.005 ? 0 : s.calore;
  if (e.linea && e.linea.__c !== c) { e.linea.__c = c; e.linea.style.setProperty('--calore', c.toFixed(3)); }
  const inc = c > 0.05; if (s.inc !== inc) { s.inc = inc; box.classList.toggle('pd--incide', inc); }
};

const tocca = box => { if (!box.dataset.pdToccato) { box.dataset.pdToccato = '1'; stato(box).corsa = null; } };

function avvia(box) {
  VIVI.add(box);
  if (!ciclo) ciclo = requestAnimationFrame(giro);
}
/** Porta la linea verso «a» (k = quanto ci si avvicina a ogni fotogramma: 1 = subito). */
function vai(box, a, k = 0.3) {
  const s = stato(box);
  if (riduci()) { s.meta = null; imposta(box, a); fissa(box); return; }
  s.meta = Math.max(0, Math.min(100, a)); s.k = k; avvia(box);
}

/* --- scintille e testina (canvas sopra la foto, creato solo al primo movimento) --- */
/* meno scintille su telefoni e processori piccoli */
const MAX_SCINTILLE = (typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 4 || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches))) ? 90 : 200;
const rgb = (hex, d) => { const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i); if (!m) return d; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
function tela(box, s) {
  if (!s.cv) {
    s.cv = document.createElement('canvas'); s.cv.className = 'pd__scintille'; s.cv.setAttribute('aria-hidden', 'true');
    box.appendChild(s.cv); s.ctx = s.cv.getContext('2d');
    const cs = getComputedStyle(box);
    s.col = { brace: rgb(cs.getPropertyValue('--rs-ember'), [255, 107, 44]), oro: rgb(cs.getPropertyValue('--rs-gold'), [214, 174, 108]) };
  }
  /* le misure si leggono all'inizio del fotogramma (misura), qui si usano soltanto */
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (s.w && (s.cw !== s.w || s.ch !== s.h || dpr !== s.dpr)) { s.cw = s.w; s.ch = s.h; s.dpr = dpr; s.cv.width = Math.round(s.w * dpr); s.cv.height = Math.round(s.h * dpr); }
  return s.ctx;
}
function emetti(s, delta) {
  const v = Math.abs(delta);
  if (v < 0.02 || !s.w) return;
  /* la testina corre su e giù: più la linea è veloce, più la passata è fitta */
  s.testa += s.dir * Math.min(0.16, 0.05 + v * 0.05);
  if (s.testa > 0.95) { s.testa = 0.95; s.dir = -1; } else if (s.testa < 0.05) { s.testa = 0.05; s.dir = 1; }
  const x = s.pos / 100 * s.w, y = s.testa * s.h, n = Math.min(7, 1 + Math.round(v * 2.2)), verso = delta < 0 ? 1 : -1;
  for (let i = 0; i < n && s.parti.length < MAX_SCINTILLE; i++) {
    const vita = 22 + Math.random() * 30;
    s.parti.push({ x, y: y + (Math.random() - 0.5) * 6, vx: verso * (0.6 + Math.random() * 2.4) + (Math.random() - 0.5) * 1.6, vy: -1.6 - Math.random() * 2.6, vita, max: vita });
  }
}
function disegna(s) {
  const c = s.ctx; if (!c) return;
  const d = s.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, s.cv.width, s.cv.height);
  c.setTransform(d, 0, 0, d, 0, 0);
  /* niente «lighter» per le scintille: sulle foto chiare diventerebbero bianche e sparirebbero */
  c.globalCompositeOperation = 'source-over';
  const B = s.col.brace, O = s.col.oro;
  for (let i = s.parti.length - 1; i >= 0; i--) {
    const p = s.parti[i];
    p.vy += 0.12; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.vita--;
    if (p.vita <= 0 || p.y > s.h + 10) { s.parti.splice(i, 1); continue; }
    const a = p.vita / p.max, caldo = a > 0.65;
    c.strokeStyle = caldo ? 'rgba(255,214,140,' + a.toFixed(3) + ')' : 'rgba(' + (a > 0.35 ? O : B).join(',') + ',' + Math.min(1, a * 1.3).toFixed(3) + ')';
    c.lineWidth = 1 + a * 1.6;
    c.beginPath(); c.moveTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8); c.lineTo(p.x, p.y); c.stroke();
  }
  if (s.calore > 0.04) {
    const x = s.pos / 100 * s.w, y = s.testa * s.h, r = 6 + 18 * s.calore;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,250,235,' + (0.95 * s.calore).toFixed(3) + ')');
    g.addColorStop(0.25, 'rgba(' + B.join(',') + ',' + (0.8 * s.calore).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + B.join(',') + ',0)');
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
}

function misura(box, s) { s.w = box.clientWidth; s.h = box.clientHeight; }
function giro(t) {
  ciclo = 0;
  /* 1) prima TUTTE le letture (misure e scorrimento), 2) poi tutte le scritture:
     leggere dopo aver scritto costringe il browser a ricalcolare subito la pagina */
  for (const box of VIVI) { const s = stato(box); if (!s.w) misura(box, s); }
  if (scorriDaLeggere) {
    scorriDaLeggere = false;
    VISIBILI.forEach(b => { const s = stato(b); if (s.scorre && !b.dataset.pdToccato && !riduci()) { if (!s.w) misura(b, s); const a = daScorrimento(b); if (Math.abs(a - s.pos) > 0.05) { s.meta = a; s.k = 0.32; VIVI.add(b); } } });
  }
  for (const box of VIVI) {
    const s = stato(box);
    if (!box.isConnected) { VIVI.delete(box); continue; }
    let nuovo = s.pos;
    if (s.corsa) {
      const k = Math.min(1, (t - s.corsa.t0) / s.corsa.dur);
      nuovo = s.corsa.da + (s.corsa.a - s.corsa.da) * easeOut(Math.max(0, k));
      if (k >= 1) s.corsa = null;
    } else if (s.meta != null) {
      nuovo = s.pos + (s.meta - s.pos) * s.k;
      if (Math.abs(s.meta - nuovo) < 0.03) { nuovo = s.meta; s.meta = null; }
    }
    const delta = nuovo - s.pos;
    if (delta || s.rifai) { s.rifai = false; imposta(box, nuovo); }
    if (!riduci()) {
      tela(box, s);
      s.calore = Math.min(1, s.calore * 0.9 + Math.abs(delta) * 0.14);
      emetti(s, delta);
      disegna(s);
    }
    calore(box, s);
    if (s.meta == null && !s.corsa && s.calore < 0.01 && !s.parti.length) {
      VIVI.delete(box); s.calore = 0; calore(box, s); fissa(box);
      if (s.ctx) { s.ctx.setTransform(1, 0, 0, 1, 0, 0); s.ctx.clearRect(0, 0, s.cv.width, s.cv.height); }
    }
  }
  if (VIVI.size) ciclo = requestAnimationFrame(giro);
}

/* --- lo scorrimento della pagina guida la linea (solo nella sezione, finché non la si tocca) --- */
function daScorrimento(box) {
  const r = box.getBoundingClientRect(), vh = window.innerHeight || 1;
  /* parte quando il confronto è già sopra la barra in basso del telefono, finisce poco sopra il centro */
  const inizio = vh * 0.86, fine = vh * 0.46 - r.height / 2;
  const k = Math.max(0, Math.min(1, (inizio - r.top) / Math.max(1, inizio - fine)));
  return 100 - (100 - POS0) * easeOut(k);
}
function scorri(box, subito) {
  const s = stato(box);
  if (!s.scorre || box.dataset.pdToccato || riduci()) return;
  const a = daScorrimento(box);
  if (subito) { imposta(box, a); fissa(box); return; }
  if (Math.abs(a - s.pos) > 0.05) vai(box, a, 0.32);
}
let scorriDaLeggere = false;
const alloScorrimento = ev => {
  if (ev && ev.type === 'resize') VISIBILI.forEach(b => { const s = stato(b); s.w = 0; s.rifai = true; });
  if (!VISIBILI.size) return;
  scorriDaLeggere = true;
  if (ev && ev.type === 'resize') VISIBILI.forEach(b => VIVI.add(b));
  if (!ciclo) ciclo = requestAnimationFrame(giro);
};

/* la «passata laser» a tempo: scheda progetto e cambio esempio (dove non c'è scorrimento) */
function passata(box) {
  if (!box || box.dataset.pdPassata) return;
  box.dataset.pdPassata = '1';
  if (riduci()) return;
  const s = stato(box);
  imposta(box, 100);
  s.meta = null; s.corsa = { t0: performance.now() + 120, dur: 1700, da: 100, a: POS0 };
  avvia(box);
}

let osservatore = null;
function osserva(root) {
  const boxes = root.querySelectorAll('[data-pd-confronto]:not([data-pd-visto])');
  if (!boxes.length) return;
  boxes.forEach(b => { b.dataset.pdVisto = '1'; scorri(b, true); });   /* fuori schermo: già al punto giusto, niente salti */
  if (!('IntersectionObserver' in window)) return;
  if (!osservatore) osservatore = new IntersectionObserver(es => es.forEach(x => {
    const b = x.target, s = stato(b);
    if (x.isIntersecting) { VISIBILI.add(b); if (s.scorre) scorri(b, false); else passata(b); }
    else VISIBILI.delete(b);
  }), { threshold: 0 });
  boxes.forEach(b => osservatore.observe(b));
}

let legato = false;
/** Mouse, dito, tastiera e scorrimento: un solo gruppo di ascoltatori per tutta la pagina. */
export function initPrimaDopo(doc = document) {
  osserva(doc);
  if (legato) return;
  legato = true;
  let attivo = null;
  const xDi = (box, ev) => { const r = box.getBoundingClientRect(); return r.width ? ((ev.clientX - r.left) / r.width) * 100 : 50; };
  const inclina = (box, ev) => {
    if (riduci() || !mouseFine()) return;
    const r = box.getBoundingClientRect(); if (!r.width) return;
    const mx = (ev.clientX - r.left) / r.width, my = (ev.clientY - r.top) / r.height;
    box.style.setProperty('--ry', ((mx - 0.5) * 7).toFixed(2) + 'deg');
    box.style.setProperty('--rx', ((0.5 - my) * 6).toFixed(2) + 'deg');
    box.style.setProperty('--mx', (mx * 100).toFixed(1) + '%');
    box.style.setProperty('--my', (my * 100).toFixed(1) + '%');
    box.classList.add('pd--sopra');
  };
  doc.addEventListener('pointerdown', ev => {
    const box = ev.target.closest && ev.target.closest('[data-pd-confronto]');
    if (!box || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
    attivo = box; tocca(box); box.classList.add('pd--trascina');
    vai(box, xDi(box, ev), 0.45);
    try { box.setPointerCapture(ev.pointerId); } catch (_) {}
  });
  doc.addEventListener('pointermove', ev => {
    if (attivo) { vai(attivo, xDi(attivo, ev), 0.45); return; }
    if (ev.pointerType !== 'mouse' || !mouseFine()) return;
    const box = ev.target.closest && ev.target.closest('[data-pd-confronto]');
    if (!box) return;
    tocca(box); inclina(box, ev);
    vai(box, xDi(box, ev), 0.16);          /* computer: la linea segue il mouse, morbida */
  }, { passive: true });
  doc.addEventListener('pointerout', ev => {
    const box = ev.target.closest && ev.target.closest('[data-pd-confronto]');
    if (!box || (ev.relatedTarget && box.contains(ev.relatedTarget))) return;
    box.classList.remove('pd--sopra'); box.style.setProperty('--rx', '0deg'); box.style.setProperty('--ry', '0deg');
  });
  const fine = () => { if (attivo) attivo.classList.remove('pd--trascina'); attivo = null; };
  doc.addEventListener('pointerup', fine);
  doc.addEventListener('pointercancel', fine);
  doc.addEventListener('input', ev => {
    const r = ev.target.closest && ev.target.closest('[data-pd-range]');
    if (!r) return;
    const box = r.closest('[data-pd-confronto]'); if (!box) return;
    tocca(box); vai(box, +r.value, 0.5);
  });
  window.addEventListener('scroll', alloScorrimento, { passive: true });
  window.addEventListener('resize', alloScorrimento, { passive: true });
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
  const nb = fig.querySelector('[data-pd-confronto]');
  if (nb) { nb.dataset.pdToccato = '1'; nb.dataset.pdVisto = '1'; passata(nb); }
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
