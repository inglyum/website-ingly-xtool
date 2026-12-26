/* Parti comuni delle guide xTool (2026-12-27): foto delle macchine, barra
   fissa sul telefono (demo + WhatsApp), indice che segue lo scorrimento.
   Le foto sono quelle che usa già il sito (lab.js fotoMacchina: prima la foto
   scelta dal titolare nel pannello, poi il manifest con licenza «consentito»);
   se esiste la copia locale img/mx-<id>.webp con le varianti, si usa quella. */
import { readFileSync, existsSync } from 'fs';
import { fotoMacchina } from '../assets/js/lab.js';

const J = f => JSON.parse(readFileSync(f, 'utf8'));
const D = { MACCHINE: J('data/macchine.json'), IMMAGINI_MACCHINE: J('data/immagini-macchine.json') };
const LOCALE = { 'o1-uv': 'omni-o1' };
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function foto(id) {
  const f = fotoMacchina(D, id) || {};
  const alt = (f.alt && (f.alt.it || f.alt.en)) || '';
  const loc = 'img/mx-' + (LOCALE[id] || id) + '.webp';
  if ((!f.foto || /^https:/.test(f.foto)) && existsSync(loc)) {
    const v400 = loc.replace('.webp', '-400.webp');
    return { src: loc, srcset: existsSync(v400) ? v400 + ' 400w, ' + loc + ' 900w' : '', alt };
  }
  return f.foto ? { src: f.foto, srcset: '', alt } : null;
}

/* <img> della macchina; senza foto un riquadro con l'iniziale del modello */
export function imgMacchina(m, nome, cls = 'gu-foto', sizes = '(max-width:640px) 45vw, 220px') {
  const f = foto(m.id);
  if (!f) return `<span class="${cls} gu-foto-vuota" aria-hidden="true">${esc(nome)}</span>`;
  return `<img class="${cls}" src="${esc(f.src)}"${f.srcset ? ` srcset="${esc(f.srcset)}" sizes="${sizes}"` : ''} alt="${esc(f.alt || nome)}" loading="lazy" decoding="async" width="400" height="300">`;
}

export const CSS = `
 .gu-foto{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;border-radius:14px;background:#fff;padding:6%;box-sizing:border-box}
 .gu-foto-vuota{display:grid;place-items:center;font-size:1.05rem;font-weight:700;color:var(--rs-gold);letter-spacing:.02em;text-align:center;background:linear-gradient(160deg,#fff,#f1e9dd)}
 .gu-badge{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:3px 10px;border-radius:999px;background:rgba(176,124,46,.13);color:var(--rs-gold);white-space:nowrap}
 .gu-badge--neutro{background:transparent;border:1px solid var(--rs-line);color:var(--rs-muted);font-weight:600}
 .go-indice{position:sticky;top:0;z-index:5;padding:10px 0!important;background:color-mix(in srgb,var(--rs-bg,#f7f3ee) 88%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
 .go-indice a.on{background:var(--rs-gold);border-color:var(--rs-gold);color:var(--rs-on-gold,#fff)}
 .gu-barra{display:none}
 @media(max-width:640px){
  .go-indice{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;margin-left:-16px!important;margin-right:-16px!important;padding-left:16px!important;padding-right:16px!important}
  .go-indice::-webkit-scrollbar{display:none}
  .go-indice li{flex:0 0 auto}
  .gu-barra{display:flex;gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:20;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--rs-bg,#f7f3ee) 92%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid var(--rs-line)}
  .gu-barra .btn{flex:1;justify-content:center;text-align:center;padding-left:8px;padding-right:8px}
  body{padding-bottom:76px}
 }
`;

export const barra = (primo, secondo) => `<nav class="gu-barra" aria-label="Contatti rapidi">${primo}${secondo}</nav>`;

/* evidenzia nell'indice la sezione che stai leggendo */
export const SCRIPT_INDICE = `<script>(function(){var l=[].slice.call(document.querySelectorAll('.go-indice a'));if(!l.length||!('IntersectionObserver' in window))return;var m={};l.forEach(function(a){var id=(a.getAttribute('href')||'').split('#')[1];var s=id&&document.getElementById(id);if(s)m[id]=a});var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){l.forEach(function(a){a.classList.remove('on')});var a=m[x.target.id];if(a){a.classList.add('on');if(a.scrollIntoView&&innerWidth<=640)a.parentNode.parentNode.scrollTo({left:a.offsetLeft-16,behavior:'smooth'})}}})},{rootMargin:'-20% 0px -70% 0px'});Object.keys(m).forEach(function(id){o.observe(document.getElementById(id))})})();</script>`;
