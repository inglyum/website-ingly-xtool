/* Velocità e bug trovati con Lighthouse e scansione completa (2026-11-30).
   Ogni controllo è un problema misurato che non deve tornare. */
import { readFileSync, existsSync } from 'fs';
import { rendiResponsive } from '../assets/js/img-responsive.js';
import { readdirSync as _rd, existsSync as _ex } from 'fs';
/* la scheda vera vive in product/<id>-<parole-chiave>/; product/<id>/ è il rimando */
const fileProdotto = id => { const d = _ex('product') && _rd('product').find(x => x.startsWith(id + '-')); return d ? 'product/' + d + '/index.html' : 'product/' + id + '/index.html'; };
let ok = 0, ko = 0;
const t = (c, m, d = '') => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m + (d ? ' — ' + d : '')); } };
const H = readFileSync('index.html', 'utf8');
const MV = JSON.parse(readFileSync('data/content.json', 'utf8')).MV || {};

/* 1. «&» al posto di «&&» negli script della pagina: popup, barra PWA, copia codice */
const sospetti = [];
for (const m of H.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
  if (/ld\+json/.test(m[1])) continue;
  const js = m[2].replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g, '""').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const x of js.matchAll(/[\w)\]]\s?&\s?[\w(!]/g)) sospetti.push(js.slice(Math.max(0, x.index - 25), x.index + 20).replace(/\s+/g, ' '));
}
t(!sospetti.length, 'nessun «&» al posto di «&&» negli script della pagina', sospetti.slice(0, 3).join(' | '));

/* 2. targa 3D: parte solo su richiesta, foto visibile finché non è pronta */
const I3 = readFileSync('assets/js/incisione-3d.js', 'utf8');
t(/var voluto = false;/.test(I3) && /if \(visibile && voluto\) \{ crea\(\); vai\(\); \}/.test(I3), 'la targa 3D non parte da sola al caricamento');
t(/if \(!mobile && !ridotto && document\.documentElement\.classList\.contains\('gl'\)\)/.test(I3) && /requestIdleCallback/.test(I3) && /addEventListener\('load', dopo/.test(I3), 'sul computer parte da sola solo a pagina caricata e processore libero; sul telefono no');
t(/stage\.addEventListener\('pointerdown', chiedi\)/.test(I3) && /inp\.addEventListener\('focus', chiedi\)/.test(I3) && /rs3d-play/.test(I3), 'parte con pulsante, tocco o scrivendo il nome');
const CSS = readFileSync('assets/css/restyle-2026.css', 'utf8');
t(/\.rs3d-stage\.rs3d--vivo \.rs3d-stage__foto\{opacity:0\}/.test(CSS) && !/\.rs3d-stage:not\(\.rs3d--foto\) \.rs3d-stage__foto\{opacity:0\}/.test(CSS), 'la foto resta visibile finché il 3D non è pronto (prima: riquadro vuoto)');
t(/class="rs3d-stage__foto" src="img\/hero-anteprima-3d\.webp" srcset="[^"]+" sizes="[^"]+" loading="eager" fetchpriority="high"/.test(H), 'Home: immagine della targa responsive e chiesta subito (è il contenuto principale)');
t(existsSync('img/hero-anteprima-3d.webp') && existsSync('img/hero-anteprima-3d-en.webp') && !/class="rs3d-stage__foto" src="img\/proj-1-1/.test(H), 'l\'immagine d\'attesa è la stessa targa 3D (niente salto dalla foto della mappa)');
const SHOP = readFileSync('shop/index.html', 'utf8');
t(/class="rs3d-stage__foto" loading="lazy" /.test(SHOP) && !/rs3d-stage__foto[^>]*fetchpriority="high"/.test(SHOP), 'altre pagine: la foto della targa (nascosta) non si scarica (353 KB prima)');

/* 3. foto responsive: nessuna <img> di img/ senza le varianti che esistono */
const r = rendiResponsive(H, MV, f => existsSync(f));
t(r.cambiate === 0, 'tutte le foto statiche hanno srcset quando le varianti esistono', r.cambiate + ' da sistemare');
t(rendiResponsive('<img src="img/nessuna.webp">', {}).cambiate === 0, 'regola 2: niente srcset per varianti che non esistono');

/* 4. modulepreload solo per il primo giro di moduli: misurato il 2026-11-30,
   annunciarne 47 rubava banda al CSS (FCP 2,4 s → 3,9 s sul telefono) */
const pre = [...H.matchAll(/rel="modulepreload"/g)].length;
t(pre > 0 && pre <= 8, 'modulepreload limitato al primo giro (' + pre + ')');

/* 5. niente download doppi o inutili */
t(!/rel="preload" as="fetch" href="data\/products\.json"/.test(H), 'niente preload di products.json (il sito lo scarica con ?v=, il preload andava sprecato)');
t(!/fetch\('data\/config\.json\?v='\+Date\.now\(\)\)/.test(H), 'statistiche: niente download di config.json che salta la cache');
t(!/fonts\.googleapis\.com\/css2\?family=(?:Inter|DM\+Serif|Playfair|Manrope)/.test(H), 'tolti i caratteri Google mai disegnati');

/* 6. pagine che non sono la Home: le foto della Home nascosta non si scaricano
   (19 file, ~450 KB, misurati su /product/2/ il 2026-11-30) */
const PROD = existsSync(fileProdotto(2)) ? readFileSync(fileProdotto(2), 'utf8') : '';
const iniH = PROD.indexOf('id="page-home"'), fineH = PROD.indexOf('<section class="page', iniH);
const homeNascosta = iniH >= 0 && fineH > iniH ? PROD.slice(iniH, fineH) : '';
const eager = [...homeNascosta.matchAll(/<img(?![^>]*\sloading=)[^>]*src="([^"]+)"/g)].map(m => m[1]).filter(s => !/\.svg/.test(s));
t(homeNascosta && eager.length === 0, 'scheda prodotto: nessuna foto della Home nascosta si scarica', eager.slice(0, 3).join(', '));
t(/id="exitPopProdImg"[^>]*loading="lazy"/.test(H), 'popup d\'uscita: la foto del prodotto si scarica solo se il popup si apre');
const PJ = readFileSync('assets/js/products.js', 'utf8');
t(/class="pimgph" src="\$\{src\}"\$\{set\}/.test(PJ) && /variantsOf\(raw\)/.test(PJ), 'scheda prodotto: foto grande con le varianti 400/800 che esistono (regola 2)');

/* 7. fluidità su PC (2026-11-30): niente vetro sfocato sui contenuti delle
   pagine (8 → 22 fotogrammi al secondo sulla Home), mosaico in pausa fuori schermo */
t(/main \.page \*\{-webkit-backdrop-filter:none!important;backdrop-filter:none!important\}/.test(CSS), 'vetro sfocato solo su barra, menu e popup, non su schede e pulsanti');
const FX = readFileSync('assets/js/effetti-pro.js', 'utf8');
t(/hero-fuori/.test(FX) && /:root\.hero-fuori \.hmosaico[^{]*\{animation-play-state:paused\}/.test(CSS), 'mosaico e luce in pausa quando l\'apertura non si vede');

/* 8. tutte le sezioni nascoste (2026-12-01): su /shop/ la pagina Personalizza
   e Business scaricavano le loro copertine (86 KB la prima) prima dello Shop */
import('../assets/js/prerender-engine.js').then(({ lazyFuoriPagina }) => {
  const prova = lazyFuoriPagina('<main><section class="page active" id="page-a"><img src="a.webp"></section><section class="page" id="page-b"><img src="b.webp"><img fetchpriority="high" src="c.webp"></section></main>');
  t(/<img src="a\.webp">/.test(prova) && /<img loading="lazy" src="b\.webp">/.test(prova) && /<img fetchpriority="high" src="c\.webp">/.test(prova),
    'sezioni nascoste: foto «lazy», sezione aperta e foto principali intatte');
  const SH = readFileSync('shop/index.html', 'utf8');
  const nasc = SH.slice(0, SH.indexOf('</main>')).split(/<section class="page/).slice(1).filter(x => !x.startsWith(' active'));
  const fuori = nasc.flatMap(x => [...x.matchAll(/<img(?![^>]*\sloading=)(?![^>]*fetchpriority="high")[^>]*src="([^"]+)"/g)].map(m => m[1]));
  t(fuori.length === 0, '/shop/: nessuna foto delle sezioni nascoste si scarica', fuori.slice(0, 3).join(', '));
  console.log(`\n=========== VELOCITÀ: ${ok} passati, ${ko} falliti ===========`);
  if (ko) process.exit(1);
});

