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

/* domande con risposta immediata («Trova la tua…») */
export const CSS_QUIZ = ` .gs-quiz{margin-top:30px;padding:22px;border-radius:22px;border:1px solid var(--rs-line);background:linear-gradient(160deg,rgba(176,124,46,.10),rgba(176,124,46,.02))}
 .gs-quiz h2{margin:0 0 4px!important}
 .gs-quiz fieldset{border:0;margin:16px 0 0;padding:0}
 .gs-quiz legend{font-weight:700;margin-bottom:8px}
 .gs-quiz legend span{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--rs-gold);color:var(--rs-on-gold);font-size:13px;margin-right:8px}
 .gs-opz{display:flex;flex-wrap:wrap;gap:8px}
 .gs-opz label{cursor:pointer}
 .gs-opz input{position:absolute;opacity:0;pointer-events:none}
 .gs-opz label span{display:inline-block;padding:8px 14px;border:1px solid var(--rs-line);border-radius:999px;font-size:15px;background:var(--rs-bg);transition:background var(--dur,.2s),border-color var(--dur,.2s)}
 .gs-opz input:checked+span{background:var(--rs-gold);border-color:var(--rs-gold);color:var(--rs-on-gold)}
 .gs-opz input:focus-visible+span{outline:2px solid var(--rs-gold);outline-offset:2px}
 .gs-esito{margin-top:18px}
 .gs-esito[hidden]{display:none}
 .gs-esito>p{font-weight:700;margin:0 0 10px}
`;

/* Le guide xTool del sito, in un posto solo: Mondo xTool, menu (nav-ia.js) e
   il riquadro «Altre guide» in fondo a ogni guida. */
export const GUIDE = [
  { id: 'scegliere', href: 'quale-xtool-scegliere/', n: 'Quale xTool scegliere', d: 'Tre domande e ti diciamo quale macchina fa per te. Con confronti e tabella.', cta: 'Trova la tua', img: 'x1' },
  { id: 'o1', href: 'xtool-o1-omni/', n: 'xTool O1 Omni: quale versione', d: 'Single UV, Dual-Head UV o UV + DT Fabric a confronto. Guida da sfogliare e file di prova UV.', cta: 'Scegli la versione', img: 'o1-uv' },
  { id: 'manutenzione', href: 'manutenzione-xtool/', n: 'Manutenzione xTool', d: 'Cosa pulire e quando, macchina per macchina, e come risolvere i problemi comuni.', cta: 'Scegli la macchina', img: 'p3' },
  { id: 'o1-manutenzione', href: 'xtool-o1-omni/manutenzione/', n: 'Manutenzione O1 Omni', d: 'SmartCycle 2.0, testine, inchiostro bianco e pause lunghe della stampante UV.', cta: 'Leggi la guida', img: 'o1-uv' },
];
export const CSS_GUIDE = `
 .gu-guide{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,235px),1fr));gap:14px}
 .gu-guide a{display:flex;flex-direction:column;gap:6px;height:100%;box-sizing:border-box;padding:12px 12px 16px;border:1px solid var(--rs-line);border-radius:18px;text-decoration:none;color:inherit;background:var(--rs-bg)}
 .gu-guide a:hover,.gu-guide a:focus-visible{border-color:var(--rs-gold)}
 .gu-guide b{font-size:1.08rem;line-height:1.25;margin-top:4px}
 .gu-guide span.gu-d{color:var(--rs-muted);font-size:.95rem;line-height:1.5}
 .gu-guide span.gu-vai{margin-top:auto;padding-top:4px;font-weight:700;font-size:.95rem;color:var(--rs-gold)}
 @media(max-width:640px){.gu-guide{gap:10px}.gu-guide a{display:grid;grid-template-columns:92px minmax(0,1fr);column-gap:14px;row-gap:2px;padding:10px;align-items:center}.gu-guide .gu-foto{grid-row:1/4}.gu-guide b{margin:0}.gu-guide span.gu-d{font-size:.9rem}}
`;
export const carteGuide = (lista = GUIDE) => `<ul class="gu-guide">
  ${lista.map(x => `<li><a href="${x.href}">${imgMacchina({ id: x.img }, x.n, 'gu-foto', '(max-width:640px) 92px, 260px').replace(/ alt="[^"]*"/, ' alt=""')}<b>${esc(x.n)}</b><span class="gu-d">${esc(x.d)}</span><span class="gu-vai">${esc(x.cta)} →</span></a></li>`).join('\n  ')}
 </ul>`;
export const altreGuide = id => `<h2 id="altre-guide">Altre guide xTool</h2>
 ${carteGuide(GUIDE.filter(x => x.id !== id))}`;

export const barra = (primo, secondo) => `<nav class="gu-barra" aria-label="Contatti rapidi">${primo}${secondo}</nav>`;

/* evidenzia nell'indice la sezione che stai leggendo */
export const SCRIPT_INDICE = `<script>(function(){var l=[].slice.call(document.querySelectorAll('.go-indice a'));if(!l.length||!('IntersectionObserver' in window))return;var m={};l.forEach(function(a){var id=(a.getAttribute('href')||'').split('#')[1];var s=id&&document.getElementById(id);if(s)m[id]=a});var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){l.forEach(function(a){a.classList.remove('on')});var a=m[x.target.id];if(a){a.classList.add('on');if(a.scrollIntoView&&innerWidth<=640)a.parentNode.parentNode.scrollTo({left:a.offsetLeft-16,behavior:'smooth'})}}})},{rootMargin:'-20% 0px -70% 0px'});Object.keys(m).forEach(function(id){o.observe(document.getElementById(id))})})();</script>`;
