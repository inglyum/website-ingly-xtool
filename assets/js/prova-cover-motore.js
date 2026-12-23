/* PROVA LA TUA COVER — motore (senza DOM, usato da prova-cover.js, dal pannello e dai test).
   Richiesta del titolare (23/12/2026): «una cover Samsung o Apple con gli ultimi 5 modelli e
   un tool dove alleghi una foto e ti dà come viene la cover del telefono in UV».

   Tutte le misure sono in millimetri, viste dal RETRO del telefono (fotocamera in alto a
   sinistra). Le sagome sono INDICATIVE: servono per l'anteprima, la cover vera si sceglie
   per il modello esatto. Modelli e misure si cambiano dal pannello (config → provaCover),
   così quando escono telefoni nuovi non serve toccare il codice.

   Fonti delle misure (dicembre 2026): schede tecniche Apple e Samsung e riviste di settore.
   Dove la misura esatta non era pubblicata si usa quella del modello precedente con la stessa
   scocca (indicato con «≈» nelle note). Esclusi i pieghevoli (iPhone Duo, Galaxy Z Fold/Flip):
   hanno cover in due pezzi e servono anteprime diverse. */

export const MARCHE = { apple: 'Apple', samsung: 'Samsung' };

/* tipi di modulo fotocamera disegnabili (posizioni in mm dall'angolo in alto a sinistra del retro) */
export const CAMERE = {
  /* piano fotocamere a tutta larghezza con tre obiettivi a triangolo (iPhone Pro) */
  'piano-pro': { it: 'Piano a tutta larghezza, 3 obiettivi (Pro)', en: 'Full-width plateau, 3 lenses (Pro)' },
  /* barra orizzontale a tutta larghezza con un obiettivo (iPhone Air) */
  'barra': { it: 'Barra orizzontale, 1 obiettivo (Air)', en: 'Horizontal bar, 1 lens (Air)' },
  /* capsula verticale con due obiettivi (iPhone 17) */
  'capsula-2': { it: 'Capsula verticale, 2 obiettivi', en: 'Vertical capsule, 2 lenses' },
  /* un solo obiettivo in un riquadro (iPhone «e») */
  'singola': { it: 'Un obiettivo', en: 'Single lens' },
  /* isola verticale con tre obiettivi (Galaxy S, A) */
  'isola-3': { it: 'Isola verticale, 3 obiettivi', en: 'Vertical island, 3 lenses' },
  /* isola verticale con quattro obiettivi (Galaxy Ultra) */
  'isola-4': { it: 'Isola verticale, 4 obiettivi (Ultra)', en: 'Vertical island, 4 lenses (Ultra)' },
  /* tre obiettivi separati in colonna (Galaxy FE) */
  'tre-lenti': { it: 'Tre obiettivi separati in colonna', en: 'Three separate lenses' },
};

/* l = larghezza, a = altezza, r = raggio degli angoli del telefono (mm) */
export const MODELLI_BASE = [
  { id: 'iphone-18-pro-max', marca: 'apple', nome: 'iPhone 18 Pro Max', l: 78.0, a: 163.4, r: 12.5, cam: 'piano-pro', nota: '≈ scocca di iPhone 17 Pro Max' },
  { id: 'iphone-18-pro', marca: 'apple', nome: 'iPhone 18 Pro', l: 71.9, a: 150.0, r: 12, cam: 'piano-pro' },
  { id: 'iphone-air', marca: 'apple', nome: 'iPhone Air', l: 74.7, a: 156.2, r: 12, cam: 'barra' },
  { id: 'iphone-17', marca: 'apple', nome: 'iPhone 17', l: 71.5, a: 149.6, r: 12, cam: 'capsula-2' },
  { id: 'iphone-17e', marca: 'apple', nome: 'iPhone 17e', l: 71.5, a: 146.7, r: 11, cam: 'singola', nota: '≈ scocca di iPhone 16e' },
  { id: 'galaxy-s26-ultra', marca: 'samsung', nome: 'Galaxy S26 Ultra', l: 78.1, a: 163.6, r: 7, cam: 'isola-4' },
  { id: 'galaxy-s26-plus', marca: 'samsung', nome: 'Galaxy S26+', l: 75.8, a: 158.4, r: 10, cam: 'isola-3' },
  { id: 'galaxy-s26', marca: 'samsung', nome: 'Galaxy S26', l: 71.7, a: 149.6, r: 10, cam: 'isola-3' },
  { id: 'galaxy-s26-fe', marca: 'samsung', nome: 'Galaxy S26 FE', l: 76.6, a: 161.3, r: 10, cam: 'tre-lenti', nota: '≈ scocca di Galaxy S25 FE' },
  { id: 'galaxy-a57', marca: 'samsung', nome: 'Galaxy A57', l: 76.8, a: 161.5, r: 10, cam: 'isola-3' },
];

/* foto d'esempio già caricate all'apertura (le sceglie il titolare: pannello → Prova cover) */
export const ESEMPI_BASE = [
  { foto: 'img/cover-esempio-1.webp', nome: { it: 'Logo INGLY', en: 'INGLY logo' } },
  { foto: 'img/cover-esempio-2.webp', nome: { it: 'Foto ricordo', en: 'Holiday photo' } },
];
const FOTO_OK = /^img\/[\w.-]+\.(webp|jpe?g|png)$/i;

/** Gli esempi da mostrare: quelli del pannello (config.provaCover.esempi) se validi, altrimenti la base. */
export function esempiAttivi(cfg) {
  const pc = cfg && typeof cfg === 'object' && cfg.provaCover && typeof cfg.provaCover === 'object' ? cfg.provaCover : {};
  if (Array.isArray(pc.esempi) && !pc.esempi.length) return [];          /* il titolare li ha tolti tutti */
  const lista = Array.isArray(pc.esempi) ? pc.esempi : ESEMPI_BASE;
  const out = lista.filter(e => e && FOTO_OK.test(String(e.foto || '')) && !String(e.foto).includes('..')).slice(0, 4).map((e, i) => {
    const n = e.nome && typeof e.nome === 'object' ? e.nome : { it: String(e.nome || ''), en: String(e.nome || '') };
    const it = String(n.it || '').trim().slice(0, 30) || `Esempio ${i + 1}`;
    return { foto: e.foto, nome: { it, en: String(n.en || '').trim().slice(0, 30) || it } };
  });
  return out.length || Array.isArray(pc.esempi) ? out : ESEMPI_BASE;
}

export const PARETE = 1.3;        /* spessore del bordo della cover (mm) */
export const MARGINE_FORO = 1.2;  /* aria attorno al modulo fotocamera */
export const MARGINE_STAMPA = 2;  /* la stampa si ferma prima del bordo */

const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

/** Un modello valido o null (protegge l'anteprima da dati sbagliati del pannello). */
export function normalizzaModello(m) {
  if (!m || typeof m !== 'object') return null;
  const id = String(m.id || '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const nome = String(m.nome || '').trim().slice(0, 40);
  const marca = MARCHE[m.marca] ? m.marca : null;
  const l = num(m.l, 55, 95), a = num(m.a, 110, 185), r = num(m.r, 2, 20);
  const cam = CAMERE[m.cam] ? m.cam : null;
  if (!id || !nome || !marca || l == null || a == null || r == null || !cam) return null;
  return { id, marca, nome, l, a, r, cam, attivo: m.attivo !== false, nota: m.nota ? String(m.nota).slice(0, 80) : '' };
}

/** I modelli da mostrare: quelli del pannello (config.provaCover.modelli) se validi, altrimenti la base. */
export function modelliAttivi(cfg) {
  const pc = cfg && typeof cfg === 'object' ? cfg.provaCover : null;
  const lista = pc && Array.isArray(pc.modelli) && pc.modelli.length ? pc.modelli : MODELLI_BASE;
  const visti = new Set();
  const out = lista.map(normalizzaModello).filter(m => m && m.attivo && !visti.has(m.id) && visti.add(m.id));
  return out.length ? out : MODELLI_BASE.map(normalizzaModello);
}

/** Impostazioni generali della pagina dal pannello. */
export function impostazioni(cfg) {
  const pc = cfg && typeof cfg === 'object' && cfg.provaCover && typeof cfg.provaCover === 'object' ? cfg.provaCover : {};
  const prezzo = num(pc.prezzo, 1, 999);
  return { attivo: pc.attivo !== false, prezzo };
}

/** Geometria della cover in mm (origine: angolo in alto a sinistra della cover, vista retro). */
export function geometria(m) {
  const t = PARETE, W = m.l + 2 * t, H = m.a + 2 * t, R = m.r + t;
  const cam = modulo(m);
  const g = MARGINE_FORO;
  /* il foro segue il modulo; se il modulo tocca i bordi del telefono il foro si apre fino al bordo */
  let fx = cam.x + t - g, fy = cam.y + t - g, fw = cam.w + 2 * g, fh = cam.h + 2 * g;
  if (cam.pieno) { fx = t + 1.6; fw = m.l - 3.2; }
  const foro = { x: fx, y: fy, w: fw, h: fh, r: Math.min(cam.r + g, fw / 2, fh / 2) };
  /* area stampabile: dentro il bordo, meno il margine */
  const s = t + MARGINE_STAMPA;
  const stampa = { x: s, y: s, w: W - 2 * s, h: H - 2 * s, r: Math.max(2, R - s) };
  return { W, H, R, parete: t, camera: cam, foro, stampa, ox: t, oy: t };
}

/** Modulo fotocamera del telefono (mm, rispetto al retro del telefono). */
export function modulo(m) {
  const L = m.l, A = m.a, big = L >= 76 ? 1.06 : 1;
  switch (m.cam) {
    case 'piano-pro': {
      const h = A * 0.255;
      const d = 14.2 * big, cx = 7 + d / 2 + 1.2, top = 5.5 + d / 2;
      return { x: 0, y: 0, w: L, h, r: m.r, pieno: true, piano: true,
        isola: { x: 4.2, y: 4.2, w: d * 2.25, h: d * 2.25, r: 9 },
        lenti: [{ x: cx, y: top, d }, { x: cx, y: top + d + 3, d }, { x: cx + d + 2.2, y: top + (d + 3) / 2, d }],
        flash: [{ x: cx + d + 2.2, y: top - 3.5, d: 4 }, { x: cx + d + 2.2, y: top + d + 6.5, d: 3.4 }] };
    }
    case 'barra': {
      const h = 21;
      return { x: 0, y: 6, w: L, h, r: h / 2, pieno: true, piano: true,
        lenti: [{ x: 15, y: 6 + h / 2, d: 13 }], flash: [{ x: 30, y: 6 + h / 2, d: 4.5 }, { x: 37, y: 6 + h / 2, d: 3.2 }] };
    }
    case 'capsula-2': {
      const w = 17, h = 36;
      return { x: 7, y: 7, w, h, r: w / 2,
        lenti: [{ x: 7 + w / 2, y: 7 + w / 2, d: 12.5 }, { x: 7 + w / 2, y: 7 + h - w / 2, d: 12.5 }], flash: [{ x: 30, y: 12, d: 4.2 }] };
    }
    case 'singola': {
      const w = 17;
      return { x: 7, y: 7, w, h: w, r: 5.5, lenti: [{ x: 7 + w / 2, y: 7 + w / 2, d: 12 }], flash: [{ x: 29, y: 11.5, d: 4 }] };
    }
    case 'isola-3': case 'isola-4': {
      const n = m.cam === 'isola-4' ? 4 : 3, d = (n === 4 ? 11.8 : 11.6) * big, gap = n === 4 ? 2 : 2.6, w = d + 5, h = n * d + (n - 1) * gap + 5;
      const x = 6.5, y = 6.5;
      return { x, y, w, h, r: w / 2,
        lenti: Array.from({ length: n }, (_, i) => ({ x: x + w / 2, y: y + 2.5 + d / 2 + i * (d + gap), d: i === n - 1 && n === 4 ? d * 0.8 : d })),
        flash: [{ x: x + w + 5, y: y + 6, d: 4.2 }] };
    }
    case 'tre-lenti': default: {
      const d = 11.5 * big, gap = 3.5, x = 7, y = 7, h = 3 * d + 2 * gap;
      return { x, y, w: d, h, r: d / 2, separate: true,
        lenti: [0, 1, 2].map(i => ({ x: x + d / 2, y: y + d / 2 + i * (d + gap), d })), flash: [{ x: x + d + 5, y: y + 5, d: 4.2 }] };
    }
  }
}

/** Disegna un rettangolo arrotondato (CanvasRenderingContext2D o Path2D). */
export function rettangolo(c, x, y, w, h, r) {
  const k = Math.max(0, Math.min(r, w / 2, h / 2));
  c.moveTo(x + k, y);
  c.arcTo(x + w, y, x + w, y + h, k); c.arcTo(x + w, y + h, x, y + h, k);
  c.arcTo(x, y + h, x, y, k); c.arcTo(x, y, x + w, y, k);
  c.closePath();
}

/** Scala (mm per pixel della foto) perché la foto copra tutta l'area di stampa. */
export function scalaCopertura(fw, fh, area) {
  if (!(fw > 0 && fh > 0)) return 1;
  return Math.max(area.w / fw, area.h / fh);
}

/** Risoluzione effettiva di stampa (punti per pollice) con quella foto a quella scala. */
export function dpi(mmPerPx) { return mmPerPx > 0 ? 25.4 / mmPerPx : 0; }

/** Giudizio sulla qualità: la stampa UV rende bene da ~200 dpi, sotto 120 si vede sgranata. */
export function qualita(d) { return d >= 200 ? 'ottima' : d >= 120 ? 'buona' : 'bassa'; }

export const FINITURE = { lucida: { it: 'Lucida', en: 'Glossy' }, opaca: { it: 'Opaca', en: 'Matte' } };
export const COVER = {
  trasparente: { it: 'Trasparente', en: 'Clear', bordo: 'rgba(235,240,248,.55)', retro: '#d8dbe2' },
  nera: { it: 'Nera', en: 'Black', bordo: '#16171a', retro: '#1c1d21' },
  bianca: { it: 'Bianca', en: 'White', bordo: '#f2f2f0', retro: '#f6f6f4' },
};

/** Testo per WhatsApp e per il preventivo. */
export function descrizione(L, { modello, cover, finitura, base, testo, qual }) {
  const c = (COVER[cover] || COVER.trasparente)[L], f = (FINITURE[finitura] || FINITURE.lucida)[L];
  const extra = cover === 'trasparente' ? (L === 'en' ? (base ? ', white underbase' : ', no white underbase') : (base ? ', con base bianca' : ', senza base bianca')) : '';
  const t = testo ? (L === 'en' ? `, text «${testo}»` : `, testo «${testo}»`) : '';
  const q = qual ? (L === 'en' ? ` (photo quality: ${qual})` : ` (qualità foto: ${qual})`) : '';
  return L === 'en'
    ? `Custom UV-printed case from the website: ${modello}, ${c.toLowerCase()} case, ${f.toLowerCase()} finish${extra}${t}${q}.`
    : `Cover personalizzata con stampa UV dal sito: ${modello}, cover ${c.toLowerCase()}, finitura ${f.toLowerCase()}${extra}${t}${q}.`;
}
