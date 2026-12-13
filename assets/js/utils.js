/* ============ UTILS (modulo) ============
   Helper condivisi: lingua, traduzioni, prezzi, toast, foto prodotto. */
import { altFoto } from './varianti.js';
const { D, CONFIG } = window.INGLY;

export let L = 'it';
export function setL(v){ L = v }

export const $ = id => document.getElementById(id);
export const T = k => D[L][k] || k;
export const eur = n => '€' + n.toFixed(2).replace('.', L==='it' ? ',' : '.');
export const imgV = src => src + (src.includes('?') ? '' : '?v=' + ((window.INGLY && window.INGLY.__v) || 0));
/* srcset: usato solo per le immagini che hanno davvero le varianti (elenco MV) */
/* MV è una mappa percorso → larghezze realmente presenti nel repository, es. {"img/1.webp":[400,800]}.
   Se una variante non esiste NON deve finire nel srcset: il browser la sceglierebbe e otterrebbe un 404,
   lasciando l'immagine vuota. Il vecchio formato ad array viene ignorato di proposito. */
export const variantsOf = src => {
  const mv = window.INGLY && window.INGLY.MV;
  if (!mv || Array.isArray(mv) || typeof mv !== 'object') return [];
  const w = mv[src];
  return Array.isArray(w) ? w.filter(x => x === 400 || x === 800) : [];
};
export const hasVariants = src => variantsOf(src).length > 0;
export const srcsetFor = src => {
  const ws = variantsOf(src);
  if (!ws.length) return '';
  const parts = ws.map(w => `${imgV(src.replace(/\.webp$/, '-' + w + '.webp'))} ${w}w`);
  parts.push(`${imgV(src)} 1600w`);
  /* larghezze misurate il 2026-11-30 (schede prodotto, raccolte): ~45% dello
     schermo fino a 900 px, ~30% fino a 1100, poi ~230 px. Prima «92vw» faceva
     scaricare ai telefoni ad alta densità la foto originale per ogni scheda. */
  return ` srcset="${parts.join(', ')}" sizes="(max-width:900px) 46vw, (max-width:1100px) 31vw, 240px"`;
};
export const focalOf = src => { const f = window.INGLY && window.INGLY.FOCAL; const v = f && f[src];
  return v ? ` style="object-position:${v}"` : ''; };
/* Una foto si chiede solo se esiste.
   `data/immagini.json` elenca i file presenti in img/. Se l'elenco non c'è
   — repository vecchio, pubblicazione parziale — si chiede comunque, come
   prima: meglio una richiesta in più che una foto vera non mostrata. */
export const esiste = s => {
  const src = String(s || '').split(/[?#]/)[0];
  if (!src) return false;
  /* L'inventario certifica solo `img/`. URL remoti e asset editoriali
     non sono nel manifest locale e non devono essere falsi negativi. */
  if (/^(?:https?:)?\/\//i.test(src) || /^data:image\//i.test(src) || src.startsWith('assets/')) return true;
  if (!src.startsWith('img/')) return true;
  const elenco = window.INGLY?.IMMAGINI?.file;
  if (!Array.isArray(elenco)) return true; /* vecchio deploy, manifest assente */
  if (elenco.includes(src.slice(4))) return true;
  /* 2026-12-13: una foto caricata dal pannello ha sempre la sua voce nella
     mappa delle varianti (MV). Se l'elenco non l'ha ancora (pubblicazione da
     una versione vecchia del pannello) la si chiede lo stesso: meglio una
     richiesta in più che una foto vera nascosta. */
  const mv = window.INGLY?.MV;
  return !!(mv && !Array.isArray(mv) && typeof mv === 'object' && Object.prototype.hasOwnProperty.call(mv, src));
};

/* Una sola fonte di verità per card, pagina prodotto e lightbox.
   Se la foto principale manca ma una foto gallery esiste, la usiamo come
   copertina. I file mancanti non entrano mai nel DOM: niente 404 fittizi,
   slider vuoti o lightbox che visualizzano un'immagine rotta. */
export function fotoDisponibili(x = {}) {
  const main = x.img || ((CONFIG.cartellaImmagini || 'img/') + x.id + '.webp');
  const sources = [main, ...(Array.isArray(x.gallery) ? x.gallery : [])];
  const seen = new Set();
  return sources.filter(src => {
    if (typeof src !== 'string' || !src.trim() || !esiste(src)) return false;
    const key = src.split(/[?#]/)[0];
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const escapeAlt = s => String(s == null ? '' : s)
  .replace(/&/g,'&amp;').replace(/"/g,'&quot;')
  .replace(/</g,'&lt;').replace(/>/g,'&gt;');
/* `pos`: posizione della scheda nella griglia dello Shop. Le prime quattro
   sono quelle che si vedono subito (anche sul telefono): si chiedono senza
   «lazy», le prime due con priorità alta (2026-12-01, contenuto principale
   dello Shop). Le altre restano «lazy». */
export const imgTag = (x, pos = 99) => {
  const src = fotoDisponibili(x)[0];
  if (!src) return ''; /* gradiente e icona esistenti, non una foto inventata */
  const alt = altFoto(x, src, L);
  const carica = pos < 2 ? 'loading="eager" fetchpriority="high"' : pos < 4 ? 'loading="eager"' : 'loading="lazy"';
  return `<img class="pimgph" src="${imgV(src)}"${srcsetFor(src)}${focalOf(src)} alt="${escapeAlt(alt)}" ${carica} decoding="async" onerror="this.remove()">`;
};

let toastT;
export function toast(msg){
  const message=$('toastMsg');
  if(message) message.textContent=String(msg==null?'':msg);
  const t=$('toast');
  if(!t) return;
  t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove('on'), 2600);
}

/* ===== INGLY ICON SYSTEM =====
   icon('casa') → SVG vettoriale dello sprite. Se il nome non esiste si usa l'emoji di riserva. */
export const ICON_SET = ['home','shop','portfolio','digital','b2b','about','faq','quote','contact','cart','search','user',
 'casa','eventi','animali','accessori','aziendale','bambini','stagionale','digitale','custom','limited',
 'tecnologie','laser','uv','dtf','3d','incisione','taglio','stampa','legno','materiali','metallo',
 'instagram','whatsapp','check','truck','shield'];
export const icon = (name, fallback = '', cls = '') =>
  (name && ICON_SET.includes(name))
    ? `<svg class="ic-svg ${cls}" aria-hidden="true" focusable="false"><use href="assets/icons/ingly-icons.svg#ic-${name}"></use></svg>`
    : (fallback ? `<span class="ic-emoji ${cls}" aria-hidden="true">${fallback}</span>` : '');
