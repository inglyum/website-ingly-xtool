/* Test di «Prova la tua cover» (prova-cover.html): modelli, geometria, dati del pannello,
   qualità di stampa, collegamenti nel sito e nel pannello. */
import { readFileSync, existsSync } from 'node:fs';
import { MARCHE, CAMERE, MODELLI_BASE, ESEMPI_BASE, esempiAttivi, normalizzaModello, modelliAttivi, impostazioni, geometria, modulo,
  scalaCopertura, dpi, qualita, descrizione, COVER, FINITURE } from '../assets/js/prova-cover-motore.js';

let ok = 0, ko = 0;
const t = (nome, cond) => { if (cond) ok++; else { ko++; console.log('✗', nome); } };

/* modelli: 5 Apple + 5 Samsung, ultimi usciti, nessun pieghevole */
const base = modelliAttivi({});
t('10 modelli di base validi', base.length === 10 && MODELLI_BASE.every(m => normalizzaModello(m)));
t('5 Apple e 5 Samsung', base.filter(m => m.marca === 'apple').length === 5 && base.filter(m => m.marca === 'samsung').length === 5);
t('ultimi modelli presenti', ['iphone-18-pro-max', 'iphone-18-pro', 'iphone-air', 'iphone-17', 'iphone-17e', 'galaxy-s26-ultra', 'galaxy-s26-plus', 'galaxy-s26', 'galaxy-s26-fe', 'galaxy-a57'].every(id => base.some(m => m.id === id)));
t('nessun pieghevole', !base.some(m => /fold|flip|duo/i.test(m.nome)));
t('id unici', new Set(base.map(m => m.id)).size === base.length);
t('misure plausibili (mm)', base.every(m => m.l > 60 && m.l < 90 && m.a > 130 && m.a < 175 && m.a / m.l > 1.8 && m.a / m.l < 2.3));
t('misure ufficiali Galaxy S26 Ultra e iPhone 18 Pro', base.find(m => m.id === 'galaxy-s26-ultra').l === 78.1 && base.find(m => m.id === 'galaxy-s26-ultra').a === 163.6 && base.find(m => m.id === 'iphone-18-pro').a === 150.0);

/* geometria: foro fotocamere dentro la cover, area di stampa dentro il bordo */
for (const m of base) {
  const g = geometria(m), f = g.foro, s = g.stampa, cam = modulo(m);
  t(`${m.id}: foro dentro la cover`, f.x >= 0 && f.y >= 0 && f.x + f.w <= g.W + 0.01 && f.y + f.h <= g.H * 0.5);
  t(`${m.id}: area di stampa dentro il bordo`, s.x > g.parete && s.y > g.parete && s.x + s.w < g.W - g.parete && s.y + s.h < g.H - g.parete);
  t(`${m.id}: obiettivi dentro il foro`, cam.lenti.every(l => l.x + g.ox - l.d / 2 >= f.x - 0.01 && l.x + g.ox + l.d / 2 <= f.x + f.w + 0.01 && l.y + g.oy - l.d / 2 >= f.y - 0.01 && l.y + g.oy + l.d / 2 <= f.y + f.h + 0.01));
  t(`${m.id}: cover più grande del telefono`, g.W > m.l && g.H > m.a);
}
t('ogni tipo di fotocamera si disegna', Object.keys(CAMERE).every(cam => modulo({ l: 72, a: 150, r: 10, cam }).lenti.length >= 1));

/* dati dal pannello: righe sbagliate ignorate, mai pagina vuota */
t('riga senza misure scartata', normalizzaModello({ id: 'x', marca: 'apple', nome: 'X', l: 'abc', a: 150, r: 10, cam: 'singola' }) === null);
t('marca sconosciuta scartata', normalizzaModello({ id: 'x', marca: 'nokia', nome: 'X', l: 70, a: 150, r: 10, cam: 'singola' }) === null);
t('fotocamera sconosciuta scartata', normalizzaModello({ id: 'x', marca: 'apple', nome: 'X', l: 70, a: 150, r: 10, cam: 'laser' }) === null);
t('misure fuori scala scartate', normalizzaModello({ id: 'x', marca: 'apple', nome: 'X', l: 300, a: 150, r: 10, cam: 'singola' }) === null);
t('nome con markup ripulito nell\'id', normalizzaModello({ id: '<b>X</b>', marca: 'apple', nome: 'X', l: 70, a: 150, r: 10, cam: 'singola' }).id === 'b-x-b');
const propri = { provaCover: { modelli: [{ id: 'nuovo', marca: 'samsung', nome: 'Galaxy S27', l: 72, a: 150, r: 10, cam: 'isola-3' }, { id: 'rotto', nome: '' }, { id: 'nuovo', marca: 'apple', nome: 'Doppio', l: 72, a: 150, r: 10, cam: 'singola' }, { id: 'spento', marca: 'apple', nome: 'Spento', l: 72, a: 150, r: 10, cam: 'singola', attivo: false }] } };
t('modelli del pannello: validi, senza doppioni né spenti', JSON.stringify(modelliAttivi(propri).map(m => m.id)) === '["nuovo"]');
t('tutti non validi → elenco di base', modelliAttivi({ provaCover: { modelli: [{ x: 1 }] } }).length === 10);
t('config assente o rotta → elenco di base', modelliAttivi(null).length === 10 && modelliAttivi({ provaCover: 'x' }).length === 10);
t('impostazioni: attiva di serie, nessun prezzo inventato', impostazioni({}).attivo === true && impostazioni({}).prezzo === null);
t('impostazioni: spenta e prezzo dal pannello', impostazioni({ provaCover: { attivo: false, prezzo: 25 } }).attivo === false && impostazioni({ provaCover: { prezzo: 25 } }).prezzo === 25);
t('prezzo non valido ignorato', impostazioni({ provaCover: { prezzo: -3 } }).prezzo === null && impostazioni({ provaCover: { prezzo: 'gratis' } }).prezzo === null);

/* foto d'esempio */
t('esempi di base: logo INGLY e foto ricordo, file presenti', esempiAttivi({}).length === 2 && ESEMPI_BASE.every(e => existsSync(e.foto)));
const misureWebp = b => { const k = b.toString('ascii', 12, 16);
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; } return [0, 0]; };
t('esempi verticali (circa 1:2)', ESEMPI_BASE.every(e => { const [w, h] = misureWebp(readFileSync(e.foto)); return w > 0 && h / w > 1.6 && h / w < 2.3; }));
t('esempi dal pannello: solo foto in img/, massimo 4', esempiAttivi({ provaCover: { esempi: [{ foto: '../x.webp' }, { foto: 'https://x.it/a.jpg' }, { foto: 'img/a.jpg', nome: 'A' }, { foto: 'img/b.png' }, { foto: 'img/c.webp' }, { foto: 'img/d.webp' }, { foto: 'img/e.webp' }] } }).map(e => e.foto).join() === 'img/a.jpg,img/b.png,img/c.webp,img/d.webp');
t('esempi tolti tutti dal pannello → nessun esempio', esempiAttivi({ provaCover: { esempi: [] } }).length === 0);
t('nome esempio senza traduzione → usa l\'italiano', esempiAttivi({ provaCover: { esempi: [{ foto: 'img/a.jpg', nome: { it: 'Ciao' } }] } })[0].nome.en === 'Ciao');

/* qualità di stampa */
const area = geometria(base[0]).stampa;
const k = scalaCopertura(1200, 2600, area);
t('copertura: la foto riempie tutta l\'area', 1200 * k >= area.w - 0.01 && 2600 * k >= area.h - 0.01);
t('dpi: 4000 px su ~160 mm è ottima', qualita(dpi(scalaCopertura(1800, 4000, area))) === 'ottima');
t('dpi: 600 px è bassa', qualita(dpi(scalaCopertura(300, 600, area))) === 'bassa');
t('dpi: zero sicuro', dpi(0) === 0 && scalaCopertura(0, 0, area) === 1);

/* testi per preventivo e WhatsApp */
const d = descrizione('it', { modello: 'iPhone 17', cover: 'trasparente', finitura: 'opaca', base: false, testo: 'Giulia', qual: 'ottima' });
t('descrizione completa in italiano', /iPhone 17/.test(d) && /trasparente/.test(d) && /opaca/.test(d) && /senza base bianca/.test(d) && /Giulia/.test(d) && d.length < 500);
t('descrizione in inglese', /UV-printed case/.test(descrizione('en', { modello: 'Galaxy S26', cover: 'nera', finitura: 'lucida' })));
t('cover e finiture tradotte', Object.values(COVER).every(c => c.it && c.en) && Object.values(FINITURE).every(f => f.it && f.en) && MARCHE.apple && MARCHE.samsung);

/* pagina */
const page = readFileSync('prova-cover.html', 'utf8'), ui = readFileSync('assets/js/prova-cover.js', 'utf8');
t('pagina: modulo e motore collegati', /<script type="module" src="assets\/js\/prova-cover\.js"><\/script>/.test(page) && /from '\.\/prova-cover-motore\.js'/.test(ui));
t('pagina: tutti i controlli presenti', ['photo', 'marche', 'modelli', 'covers', 'finiture', 'base', 'zoom', 'rot', 'txt', 'tela', 'toQuote', 'wa', 'download', 'guides', 'langSwitch', 'modeSwitch'].every(id => page.includes(`id="${id}"`)));
t('pagina: ogni id usato nel codice esiste', [...ui.matchAll(/\$\('([A-Za-z0-9]+)'\)/g)].every(m => page.includes(`id="${m[1]}"`)));
t('pagina: titolo e testi IT/EN', /Custom photo phone cases for iPhone and Samsung/.test(ui) && /<title>Cover personalizzate con foto per iPhone e Samsung/.test(page) && /lang="it"/.test(page));
/* SEO */
const ld = JSON.parse((page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1] || '{}');
const tipi = (ld['@graph'] || []).map(x => x['@type']);
t('SEO: titolo con parole chiave (cover personalizzate, iPhone, Samsung, stampa UV) e H1', /<title>[^<]*Cover personalizzate[^<]*iPhone[^<]*Samsung[^<]*UV/.test(page) && /<h1[^>]*>Cover personalizzate/.test(page));
t('SEO: descrizione 120–220 caratteri', (() => { const d = (page.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''; return d.length >= 120 && d.length <= 220; })());
t('SEO: canonical, robots e Open Graph con immagine esistente', /<link rel="canonical" href="https:\/\/inglydesign\.it\/prova-cover\.html">/.test(page) && /og:image" content="https:\/\/inglydesign\.it\/assets\/images\/og-prova-cover\.jpg"/.test(page) && existsSync('assets/images/og-prova-cover.jpg') && /twitter:card/.test(page));
t('SEO: dati strutturati WebPage, Breadcrumb, Service, WebApplication, FAQPage', ['WebPage', 'BreadcrumbList', 'Service', 'WebApplication', 'FAQPage'].every(x => tipi.includes(x)));
t('SEO: FAQ nei dati = FAQ visibili nella pagina', (() => { const f = (ld['@graph'] || []).find(x => x['@type'] === 'FAQPage'); return f && f.mainEntity.length >= 6 && f.mainEntity.every(q => page.includes('>' + q.name.replace(/&/g, '&amp;').replace(/'/g, "'") + '<')); })());
t('SEO: nessun prezzo fisso scritto nella pagina statica (arriva dal pannello)', !/\d\s?€|€\s?\d/.test(page.replace(/<script[\s\S]*?<\/script>/g, '')));
t('SEO: prezzo nei dati strutturati solo se impostato nel pannello', /function datiPrezzo\(\)/.test(ui) && /if \(!IMP\.prezzo/.test(ui));
t('SEO: testo con link interni (UV, incisione, portachiavi, 3D, personalizzabili)', ['tecnologie/uv/', 'prova-incisione.html', 'collezioni/portachiavi/', 'stampa-3d/', 'collezioni/personalizzabili/'].every(u => page.includes('href="' + u + '"')));
t('SEO: ogni testo nuovo ha la traduzione inglese', [...page.matchAll(/data-i18n(?:-html)?="([^"]+)"/g)].every(m => (ui.match(new RegExp('\\b' + m[1] + ':', 'g')) || []).length >= 2));
t('pagina: ogni testo ha la traduzione', (() => { const it = [...page.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]); return it.every(k => new RegExp(`\\b${k}:`).test(ui)); })());
t('foto solo sul dispositivo: nessun invio automatico', !/fetch\([^)]*(upload|api)/i.test(ui) && /data\/config\.json/.test(ui));
t('preventivo: stesso passaggio di «Prova incisione»', /CHIAVE = 'ingly_prova_incisione'/.test(ui) && /quote\/\?da=prova-cover/.test(ui));
t('preventivo: se lo spazio manca, riprova con meno allegati', /const prove = \[/.test(ui) && /noSpace/.test(ui));
t('WhatsApp: numero dalla configurazione, con riserva', /CFG\.whatsapp/.test(ui) && /wa\.me\/393296904627/.test(ui));
t('nessun prezzo scritto nella pagina', !/€\s*\d/.test(page) && !/€ \$\{/.test(page));
t('nessuna chiave o token', !/api[_-]?key|token|sk-/i.test(ui + page));
t('niente animazioni su immagini del catalogo', !/pimgph|gimg|bimg/.test(page + ui));

/* collegamenti nel sito */
t('link dal modulo preventivo', /href="prova-cover\.html" data-i18n="qProvaCover"/.test(readFileSync('index.html', 'utf8')));
const tx = JSON.parse(readFileSync('data/texts.json', 'utf8'));
t('testo del link IT/EN', JSON.stringify(tx).includes('"qProvaCover":"Una cover') || /"qProvaCover": "Una cover/.test(readFileSync('data/texts.json', 'utf8')) && /"qProvaCover": "A case/.test(readFileSync('data/texts.json', 'utf8')));
const gen = readFileSync('generatori.html', 'utf8');
t('nel catalogo dei generatori', /id:'prova-cover',modulo:'link-interno'/.test(gen) && /PAGINE_INTERNE=\[[^\]]*'prova-cover\.html'/.test(gen));
t('nella sitemap e in llms', readFileSync('assets/js/sitemap-sito.js', 'utf8').includes("file: 'prova-cover.html'") && readFileSync('assets/js/llms-sito.js', 'utf8').includes('/prova-cover.html'));
t('foto responsive nel build', /'prova-cover\.html'/.test(readFileSync('scripts/build.mjs', 'utf8')));

/* pannello */
const adm = readFileSync('admin.html', 'utf8');
t('pannello: voce «Prova cover» e vista', adm.includes("['cover','📱','Prova cover']") && adm.includes('cover:renderCover') && adm.includes('id="v-cover"'));
t('pannello: usa lo stesso motore della pagina', /import\('\.\/assets\/js\/prova-cover-motore\.js'\)/.test(adm));
t('pannello: salva in config → provaCover e segna la bozza', /S\.CONFIG\.provaCover/.test(adm) && /function renderCover[\s\S]{0,15000}markDirty/.test(adm));
t('pannello: chiede conferma prima di eliminare', /Eliminare «'\+\(ms\[i\]\.nome/.test(adm));
t('pannello: foto d\'esempio modificabili e protette nella Media Library', /data-pc-esup/.test(adm) && /function pcEsempi/.test(adm) && /S\.CONFIG\.provaCover\.esempi\)\?S\.CONFIG\.provaCover\.esempi:\[\{foto:'img\/cover-esempio-1\.webp'\}/.test(adm));
t('pagina: primo esempio caricato all\'apertura', /if \(ESEMPI\.length\) caricaEsempio\(0\)/.test(ui) && /id="esempi"/.test(page));
t('prezzo «da 35 €» nella configurazione', JSON.parse(readFileSync('data/config.json', 'utf8')).provaCover.prezzo === 35 && impostazioni(JSON.parse(readFileSync('data/config.json', 'utf8'))).prezzo === 35);
t('prezzo mai da solo: nota «indicativo» e tasto «Contattaci per il prezzo»', /id="prezzoBox" hidden/.test(page) && /data-i18n="priceNote"/.test(page) && /id="contatta"/.test(page) && /Contattaci per il prezzo/.test(ui) && /waPrezzo/.test(ui));
t('file esistenti', existsSync('assets/js/prova-cover-motore.js') && existsSync('assets/js/prova-cover.js'));

/* ---------- vetrina «Crea la tua cover» (home, Personalizza, Shop) ---------- */
const CV = await import('../assets/js/cover-vetrina.js');
t('vetrina: prezzo dal pannello', CV.testoPrezzo({ provaCover: { prezzo: 35 } }, 'it') === 'Da 35 €' && CV.testoPrezzo({ provaCover: { prezzo: 35 } }, 'en') === 'From €35');
t('vetrina: niente prezzo nel pannello = niente prezzo', CV.testoPrezzo({}, 'it') === '' && CV.testoPrezzo({ provaCover: { prezzo: 0 } }) === '' && CV.testoPrezzo({ provaCover: { prezzo: 'x' } }) === '');
t('vetrina: decimali scritti all\'italiana', CV.testoPrezzo({ provaCover: { prezzo: 34.9 } }, 'it') === 'Da 34,90 €');
const idx = readFileSync('index.html', 'utf8');
const vetrine = [...idx.matchAll(/<section class="cover-vetrina"[\s\S]*?<\/section>/g)].map(m => m[0]);
t('vetrina in home e in Personalizza', vetrine.length === 2);
const posHome = idx.indexOf('id="coverVetrina"'), posHero = idx.indexOf('id="rs3d"'), posMondi = idx.indexOf('id="maisonWorlds"');
t('in home subito dopo l\'apertura (prima di «Materiali, idee…»)', posHero > 0 && posHome > posHero && posHome < posMondi);
t('in Personalizza dentro la sua pagina', idx.indexOf('id="coverVetrinaPers"') > idx.indexOf('id="page-personalizza"') && idx.indexOf('id="coverVetrinaPers"') < idx.indexOf('id="page-digital"'));
t('vetrina: porta allo strumento', vetrine.every(v => (v.match(/href="prova-cover\.html"/g) || []).length >= 2));
t('vetrina: nessuna classe .reveal (regola 12)', vetrine.every(v => !/class="[^"]*\breveal\b/.test(v)));
t('vetrina: immagini e variante dichiarata esistono (regola 2)', ['img/cover-vetrina.webp', 'img/cover-vetrina-640.webp', 'img/cover-vetrina-menu.webp'].every(existsSync));
const cssV = readFileSync('assets/css/cover-vetrina.css', 'utf8');
t('vetrina: nessuna animazione sull\'immagine (regola 1)', !/\.cv__img[^{]*\{[^}]*animation/.test(cssV) && /\.cv__fluttua\{[^}]*animation/.test(cssV) && /prefers-reduced-motion/.test(cssV));
t('vetrina: in home subito dopo l\'apertura anche con il riordino del restyle (order:1)', /#page-home > section\.cover-vetrina\{\s*order:1/.test(cssV) && /#page-home \.hero\.signature-hero\{order:1\}/.test(readFileSync('assets/css/restyle-2026.css', 'utf8')));
t('vetrina: foglio nel bundle', readFileSync('scripts/css-bundle.mjs', 'utf8').includes("'cover-vetrina.css'"));
const TX = JSON.parse(readFileSync('data/texts.json', 'utf8'));
const chiaviV = [...new Set([...idx.matchAll(/data-i18n="(cv[A-Za-z0-9]+)"/g)].map(m => m[1]))];
t('vetrina: ogni testo in italiano e inglese', chiaviV.length >= 12 && chiaviV.every(k => TX.it[k] && TX.en[k]));
const TZ = await import('../assets/js/admin/testi-zone.js');
t('vetrina: testi modificabili dal pannello nella loro zona', chiaviV.every(k => TZ.zonaDi(k) === 'cover'));
t('vetrina: Shop con la tessera della cover', /class="ingly-commerce-spot ingly-commerce-spot--cover" href="prova-cover\.html"/.test(idx));
t('vetrina: il prezzo si aggiorna dal sito (main.js)', /CV\.applicaVetrina\(CONFIG,L\)/.test(readFileSync('assets/js/main.js', 'utf8')));

console.log(`prova-cover: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
