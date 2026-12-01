/* Foto indicative (2026-11-30): i prodotti senza foto vera possono avere una
   foto principale creata con AI, ma SEMPRE con l'etichetta «Immagine
   indicativa» (scheda e pagina prodotto), con l'interruttore nell'Admin e
   mai su prodotti con personaggi o marchi su licenza. */
import { readFileSync, existsSync } from 'fs';
let ok = 0, ko = 0;
const t = (c, m, d = '') => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m + (d ? ' — ' + d : '')); } };
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const P = J('data/products.json'), T = J('data/texts.json'), cfg = J('data/config.json');
const js = readFileSync('assets/js/products.js', 'utf8'), css = readFileSync('assets/css/restyle-2026.css', 'utf8'), A = readFileSync('admin.html', 'utf8');

t(/x\.imgIndicativa&&foto\)\?`<span class="pindic">/.test(js), 'etichetta sulla scheda prodotto');
t(/cur\.imgIndicativa&&galIdx===0/.test(js) && /pp-indicativa/.test(js), 'etichetta sulla foto grande della pagina prodotto');
t(T.it.imgIndicativa === 'Immagine indicativa' && T.en.imgIndicativa && T.it.imgIndicativaLunga && T.en.imgIndicativaLunga, 'testi in italiano e inglese');
t(/\.pimg \.pindic\{/.test(css) && /#ppMain \.pp-indicativa\{/.test(css), 'stile delle etichette');
t(/id="ep_indic"/.test(A) && /fresh\.imgIndicativa=true/.test(A) && /delete fresh\.imgIndicativa/.test(A), 'interruttore nell\'Admin');

const ind = P.filter(p => p.imgIndicativa);
t(ind.every(p => p.img && existsSync(p.img)), 'ogni prodotto con foto indicativa ha davvero la foto (' + ind.length + ')', ind.filter(p => !(p.img && existsSync(p.img))).map(p => p.id).join(','));
const nascoste = (cfg.catalogo && cfg.catalogo.categorieNascoste) || [];
const licenza = /spider|batman|hulk|flash|marvel|disney|inter\b|juventus|milan\b|ferrari|porsche|harley/i;
t(!ind.some(p => nascoste.includes(p.cat) || licenza.test(p.n.it)), 'mai foto AI su personaggi o marchi su licenza');
const P93 = P.find(p => p.id === 93);
t(P93.img === 'img/93.webp' && !P93.imgIndicativa, 'il prodotto 93 usa la sua foto vera');
const C = J('data/categories.json').find(c => c.id === 'stampa-3d');
t(C.img === 'img/cat-stampa-3d.webp' && existsSync(C.img) && C.assetKind === 'ingly-original' && C.isDemo === false, 'copertina «Stampa 3D» con foto vera INGLY');
t(['400', '800'].every(w => existsSync('img/cat-stampa-3d-' + w + '.webp')) && J('data/content.json').MV['img/cat-stampa-3d.webp'], 'varianti 400/800 dichiarate (regola 2)');

console.log(`\n=========== FOTO INDICATIVE: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
