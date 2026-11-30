/* Effetti pro (2026-11-27, rivisti il 2026-11-30): luce viva nell'apertura e titoli incisi dal laser.
   Controlla che restino sicuri: niente sezioni invisibili, niente animazioni
   sulle immagini, rispetto di «riduci movimento», GSAP locale e con licenza. */
import { readFileSync, existsSync } from 'node:fs';
let ok = 0, ko = 0;
const t = (n, c) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✖ ') + n); };
const js = readFileSync('assets/js/effetti-pro.js', 'utf8');
const css = readFileSync('assets/css/restyle-2026.css', 'utf8');
const fx = css.slice(css.indexOf('EFFETTI PRO'));

console.log('\n=== LUCE VIVA (2026-11-30: niente più WebGL a tutto schermo) ===');
t('nessuno sfondo WebGL a tutto schermo (bloccava lo scorrimento ed era coperto dalle sezioni)', !/getContext\('webgl'/.test(js) && !/#fxSfondo\{/.test(css));
t('la tela vecchia, se presente in cache, viene tolta', /getElementById\('fxSfondo'\)/.test(js) && /classList\.remove\('fx-sfondo'\)/.test(js));
t('la luce sta nell\'apertura, dove si vede', /querySelector\('#page-home \.hmosaico-velo'\)/.test(js) && /:root\.fx-luce \.hmosaico-velo::before\{/.test(css));
t('solo transform/opacity nelle animazioni della luce', /@keyframes fx-luce-giro\{from\{transform:[^}]*\}to\{transform:[^}]*\}\}/.test(css));
t('lampada solo col mouse, mai sui telefoni', /pointer:coarse/.test(js) && /fx-lampada/.test(js));
t('«riduci movimento»: luce ferma e lampada spenta', /if \(riduci\(\)\) fermaLuce\(\); else avviaLuce\(\);/.test(js) && /prefers-reduced-motion:reduce\)\{:root\.fx-luce \.hmosaico-velo::before\{animation:none\}/.test(css));
t('sfondo di pagina fermo e senza sfocatura (era coperto e costava)', !/body::after\{[^}]*filter:blur\(30px\);animation:au-deriva/.test(css));
t('il mosaico si muove davvero (prima 70 s per pochi pixel)', /animation:hm-scorri 46s/.test(css) && /translate3d\(-3\.5%,-9%,0\)/.test(css));
console.log('\n=== TITOLI INCISI ===');
t('si nascondono solo titoli fuori schermo', /r\.top < alt \* \.9\) \{ el\.classList\.add\('lz-fatto'\); return; \}/.test(js));
t('se GSAP non arriva il titolo torna visibile', /\.catch\(\(\) => mostra\(el\)\)/.test(js));
t('paracadute: titoli passati vengono mostrati', /setTimeout\(\(\) => document\.querySelectorAll\('h2\.lz-pronto'\)/.test(js));
t('si osserva il contenitore (il titolo ritagliato ha area zero)', /CONT\.set\(c, el\); IO\.observe\(c\)/.test(js));
t('con «riduci movimento» nessun ritaglio né raggio', /prefers-reduced-motion:reduce\)\{:root\[data-mode\] h2\.lz-pronto\{clip-path:none/.test(fx));
t('GSAP caricato solo quando serve, dal sito stesso', /assets\/vendor\/gsap\/gsap\.min\.js/.test(js) && existsSync('assets/vendor/gsap/gsap.min.js'));
t('licenza GSAP annotata', existsSync('assets/vendor/gsap/LICENZA.txt') && /standard-license/.test(readFileSync('assets/vendor/gsap/LICENZA.txt', 'utf8')));

console.log('\n=== REGOLE DEL SITO ===');
t('regola 1: nessuna animazione sulle immagini prodotto/galleria/categoria', !/img\.(pimgph|gimg|bimg)/.test(fx) && !/pimgph|gimg|bimg/.test(js));
t('regola 11: lo script scrive solo variabili CSS, niente sfondi inline', !/style\.background/.test(js));
t('collegato all\'avvio del sito', /initEffettiPro/.test(readFileSync('assets/js/main.js', 'utf8')));

console.log(`\n=========== EFFETTI PRO: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
