/* PAGINA BUSINESS: FOTO DAL PANNELLO (2026-12-01)
   Richiesta del titolare: le immagini della pagina Business si cambiano dal
   pannello.

   Dati (modificabili nel pannello → Sezione Business):
   - CONFIG.bizHero            foto grande in alto (vuoto = quella di partenza)
   - BIZ[i][3]                 foto del servizio i (vuoto = illustrazione)
   - VERTICALI[k].img          foto del settore (vuoto = illustrazione)
   (i corsi di gruppo stanno nella pagina Corsi: assets/js/corsi-gruppo.js)

   Regole: solo foto locali img/… (niente indirizzi esterni né codice); srcset
   solo con le varianti che esistono (MV, regola 2); nessuna animazione sulle
   immagini (regola 1); i testi scritti nel pannello sono testo, mai markup. */

/* le illustrazioni di partenza (assets/images/business-editorial/<id>.svg) */
export const ILLUSTRAZIONI_SERVIZI = ['targhe-professionali', 'gadget-aziendali', 'qr-menu-branding', 'produzione-conto-terzi', 'incisioni-industriali', 'prototipazione-laser'];
export const ILLUSTRAZIONI_SETTORI = ['ristoranti', 'uffici-studi', 'hotel', 'eventi-aziendali'];
export const HERO_BASE = 'img/cat-b2b.webp';

export const valida = p => typeof p === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p) && !p.includes('..');
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const lingua = (x, L) => (x && typeof x === 'object') ? String(x[L] || x.it || x.en || '') : String(x || '');
const ver = () => (typeof window !== 'undefined' && window.INGLY && window.INGLY.__v) || 0;
const conV = p => p + (p.includes('?') ? '' : '?v=' + ver());

/** srcset con le sole varianti presenti in MV (o ''). */
export function srcsetDi(p, mv) {
  const w = mv && !Array.isArray(mv) && typeof mv === 'object' ? mv[p] : null;
  const v = Array.isArray(w) ? w.filter(x => x === 400 || x === 800) : [];
  if (!v.length || !/\.webp$/i.test(p)) return '';
  return v.map(x => conV(p.replace(/\.webp$/i, '-' + x + '.webp')) + ' ' + x + 'w').concat(conV(p) + ' 1600w').join(', ');
}

/** <img> di una foto caricata dal titolare (stesse misure delle illustrazioni, 3:2). */
export function imgFoto(p, alt, { base = '', mv = {}, sizes = '(max-width:640px) 92vw, 420px', w = 1200, h = 800 } = {}) {
  if (!valida(p)) return '';
  const pre = String(base || '').replace(/\/+$/, '');
  const ss = srcsetDi(p, mv);
  /* come le illustrazioni: percorso dalla radice del sito, così funziona
     anche nelle pagine di settore (/business/ristoranti) */
  const sset = ss ? ' srcset="' + esc(ss.split(', ').map(x => pre + '/' + x).join(', ')) + '" sizes="' + esc(sizes) + '"' : '';
  return '<img src="' + esc(pre + '/' + conV(p)) + '"' + sset + ' alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">';
}

/* ---------- foto grande in alto ---------- */
/** Applica CONFIG.bizHero alla figura in alto (scritta nella pagina). */
export function applicaHero(cfg, L = 'it', doc = document) {
  const fig = doc.querySelector('#page-business .signature-b2b-visual');
  if (!fig) return false;
  const img = fig.querySelector('img'), cap = fig.querySelector('figcaption');
  const p = cfg && cfg.bizHero;
  if (!img || !valida(p)) return false;
  const mv = (window.INGLY && window.INGLY.MV) || {};
  if (img.getAttribute('src') !== p && img.getAttribute('src') !== conV(p)) {
    const ss = srcsetDi(p, mv);
    if (ss) img.setAttribute('srcset', ss); else img.removeAttribute('srcset');
    img.setAttribute('src', conV(p));
  }
  img.setAttribute('alt', L === 'en' ? 'INGLY DESIGN business work' : 'Lavori INGLY DESIGN per aziende');
  /* la didascalia «immagine dimostrativa» vale solo per la foto di partenza */
  if (cap) cap.hidden = true;
  return true;
}

/* ---------- servizi e settori ---------- */
export function coperturaServizio(b, i, { L = 'it', base = '', mv = {}, illustrazione }) {
  const titolo = lingua(b && b[1], L);
  const foto = b && valida(b[3]) ? imgFoto(b[3], titolo, { base, mv }) : '';
  if (foto) return '<figure class="ingly-biz-cover ingly-biz-cover--foto">' + foto + '</figure>';
  return typeof illustrazione === 'function' ? illustrazione(i, titolo) : '';
}
