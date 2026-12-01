/* RIFINITURE (2026-12-01) — difetti trovati con lo stress test e il
   controllo grafico automatico (PC e telefono, tema chiaro e scuro).
   Ogni controllo ricorda un difetto vero: se torna, il test lo dice. */
import { readFileSync } from 'fs';

let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const CSS = readFileSync('assets/css/restyle-2026.css', 'utf8');
const MIN = readFileSync('assets/css/ingly.min.css', 'utf8');
const PJ = readFileSync('assets/js/products.js', 'utf8');
const UT = readFileSync('assets/js/utils.js', 'utf8');

console.log('\n=== Scheda prodotto sul telefono ===');
t(/body\.on-product \.stickybuy\{bottom:calc\(max\(10px, env\(safe-area-inset-bottom\)\) \+ 74px\)/.test(CSS) && !/on-product:has\(\.stickybuy/.test(CSS),
  'la barra «Richiedi il prezzo» sta sopra la barra di navigazione, che resta (Carrello, Tema, WhatsApp)');
t(/#sbPrice\{color:var\(--rs-ink\)!important\}/.test(CSS) && /\.stickybuy\{background:color-mix\(in srgb,var\(--rs-bg\)/.test(CSS),
  'la barra d\'acquisto segue il tema (prima testo bianco anche nel tema chiaro)');

console.log('\n=== Grafica ===');
t(/\.about-media--link \.about-media__link\{position:absolute/.test(CSS), '«Chi siamo»: «Guarda il video» sta sopra la foto e si vede');
t(/\.ft-col--brand \.socials a\{display:inline-grid;place-items:center;width:40px;height:40px/.test(CSS),
  'social nel piè di pagina: pulsanti da 40 px con icona centrata');
t(/#mm\.mobile-menu\{background:var\(--rs-bg\)!important\}/.test(CSS), 'menu laterale del telefono con fondo pieno (niente scritte in trasparenza)');
t(/\.fgroup--coll \.scoll-et\{display:none\}/.test(CSS), 'filtri: «Collezioni» scritto una volta sola');
t(MIN.includes('body.on-product .stickybuy{bottom:calc(') && MIN.includes('#mm.mobile-menu{background:var(--rs-bg)!important}'),
  'le correzioni sono nel CSS pubblicato (ingly.min.css)');

console.log('\n=== Shop più leggero ===');
t(/conMouse=typeof matchMedia==='function'&&matchMedia\('\(hover:hover\) and \(pointer:fine\)'\)\.matches/.test(PJ) && /const alt2=conMouse\?/.test(PJ),
  'seconda foto della scheda solo con il mouse (sul telefono non si scarica)');
t(/pos < 2 \? 'loading="eager" fetchpriority="high"'/.test(UT) && /res\.map\(\(x,i\)=>card\(x,shopAperto\(\)\?i:99\)\)/.test(PJ),
  'Shop: le prime foto si chiedono subito, le prime due con priorità alta');
t(!/\.map\(card\)/.test(PJ), 'altre griglie (correlati, raccolte): nessuna priorità alta per errore');

console.log('\n=== Preferiti e carrello ===');
t(/:is\(\.wish-item,\.ditem\) \.di-img\{position:relative;overflow:hidden\}/.test(CSS),
  'la foto di un prodotto salvato resta nella sua miniatura (prima copriva tutto il pannello e non si chiudeva)');
const WJ = readFileSync('assets/js/wishlist.js', 'utf8');
t(!/\+🛒/.test(WJ) && /icon\('cart'/.test(WJ), 'preferiti: icona del carrello del sito, non l\'emoji');

console.log(`\n=========== RIFINITURE: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
