/* HOME: SEZIONI MODIFICABILI DAL PANNELLO (2026-12-02)
   Richiesta del titolare: la sezione «Materiali, idee e infinite possibilità»
   era scritta a mano nella pagina, e dal pannello non si poteva cambiare
   nulla (foto, testi, aggiungere, togliere). Lo stesso per le foto della
   sezione «INGLY DESIGN × xTool» (foto host e foto delle macchine).

   Dati (pannello → Home & Hero):
   - content.json → MONDI = { attivo, eyebrow, titolo, enfasi, sottotitolo, nota,
       schede:[{ id, titolo, sotto, img, link, repertorio, alt }] }
     scripts/build.mjs la scrive nella pagina (primo disegno); nel browser
     applicaMondi la ridisegna se i dati sono cambiati dal pannello.
   - CONFIG.homeXtool = { host: "img/…", macchine: { "0": "img/…", … } }
     sostituisce la foto host e le foto delle macchine (per posizione).

   Regole: solo foto locali img/… (le foto ufficiali xTool di partenza restano
   finché non ne metti una tua); srcset solo con varianti esistenti (regola
   2); nessuna animazione sulle immagini (regola 1); testi = testo, mai codice. */

export const valida = p => typeof p === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p) && !p.includes('..');
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const lingua = (x, L) => (x && typeof x === 'object') ? String(x[L] || x.it || x.en || '') : String(x || '');
const linkValido = l => typeof l === 'string' && /^[a-z0-9][a-z0-9\-/]*\/?$/.test(l) && !l.includes('..') && !l.includes('//');

export function srcsetDi(p, mv) {
  const w = mv && !Array.isArray(mv) && typeof mv === 'object' ? mv[p] : null;
  const v = Array.isArray(w) ? w.filter(x => x === 400 || x === 800) : [];
  if (!v.length || !/\.webp$/i.test(p)) return '';
  return v.map(x => p.replace(/\.webp$/i, '-' + x + '.webp') + ' ' + x + 'w').concat(p + ' 1200w').join(', ');
}

/* ---------- «Materiali, idee e infinite possibilità» ---------- */
const S = (id, it, en, sit, sen, img, link, rep, ait, aen) => ({ id, titolo: { it, en }, sotto: { it: sit, en: sen }, img, link, repertorio: rep, alt: { it: ait, en: aen } });
export const MONDI_BASE = {
  attivo: true,
  eyebrow: { it: 'MATERIALI & IDEE', en: 'MATERIALS & IDEAS' },
  titolo: { it: 'Materiali, idee e', en: 'Materials, ideas and' },
  enfasi: { it: 'infinite possibilità.', en: 'endless possibilities.' },
  sottotitolo: { it: 'Scegli un mondo creativo: ogni progetto parte dalla tua idea.', en: 'Explore what we make: every project begins with your idea.' },
  /* compare solo se almeno una foto è segnata «di repertorio» */
  nota: { it: 'Alcune fotografie sono di repertorio, a scopo illustrativo.', en: 'Some photos are stock images, for illustration only.' },
  schede: [
    /* le foto dei materiali sono quelle caricate dal titolare (materiali.json: ingly-original);
       Stampa UV e Regali usano ancora le copertine di repertorio delle categorie */
    S('legno', 'Legno', 'Wood', 'Calore naturale, dettagli incisi', 'Natural warmth, engraved detail', 'img/material-legno.webp', 'shop', false,
      'Legno: calore naturale, dettagli incisi', 'Wood: natural warmth, engraved detail'),
    S('acrilico', 'Acrilico', 'Acrylic', 'Luce, trasparenza, emozione', 'Light, clarity, emotion', 'img/material-plexiglass.webp', 'shop', false,
      'Acrilico: luce, trasparenza, emozione', 'Acrylic: light, clarity, emotion'),
    S('metallo', 'Metallo', 'Metal', 'Dettagli che restano', 'Details made to last', 'img/material-metallo.webp', 'shop', false,
      'Metallo: dettagli che restano', 'Metal: details made to last'),
    S('stampa-uv', 'Stampa UV', 'UV Printing', 'Colore per le tue idee', 'Colour for your ideas', 'img/cat-tecnologie.webp', 'tecnologie', true,
      'Laser in lavorazione: fotografia di repertorio, non una realizzazione INGLY', 'Laser at work: stock photo, not INGLY work'),
    S('stampa-3d', 'Stampa 3D', '3D Printing', 'Dall\'idea al volume', 'From idea to object', 'img/material-pla.webp', 'stampa-3d', false,
      'Stampa 3D: dall\'idea al volume', '3D printing: from idea to object'),
    S('regali', 'Regali unici', 'Unique Gifts', 'Un pensiero per ogni occasione', 'A thoughtful gift for every occasion', 'img/cat-eventi.webp', 'shop', true,
      'Segnaposto reale per eventi: fotografia di repertorio, non una realizzazione INGLY', 'Event place card: stock photo, not INGLY work'),
  ],
};

/** La sezione com'è nei dati, ripulita (schede senza titolo scartate, link e id sicuri). */
export function mondi(M) {
  const m = M && typeof M === 'object' && !Array.isArray(M) ? M : MONDI_BASE;
  const schede = (Array.isArray(m.schede) ? m.schede : []).filter(s => s && typeof s === 'object' && lingua(s.titolo, 'it').trim())
    .map((s, i) => ({ ...s, id: /^[a-z0-9-]+$/.test(String(s.id || '')) ? s.id : 'mondo-' + (i + 1), link: linkValido(s.link) ? s.link : 'shop' }));
  return { ...MONDI_BASE, ...m, schede, attivo: m.attivo !== false && schede.length > 0 };
}

/** Firma dei dati: la pagina si ridisegna solo se cambia. */
export function firmaMondi(M) {
  const s = JSON.stringify(mondi(M));
  let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const duo = (tag, x, L, attr = '') => '<' + tag + attr + ' data-maison-it="' + esc(lingua(x, 'it')) + '" data-maison-en="' + esc(lingua(x, 'en')) + '">' + esc(lingua(x, L)) + '</' + tag + '>';

/** Il contenuto della sezione (dentro <section id="maisonWorlds">). */
export function htmlMondi(M, { L = 'it', mv = {} } = {}) {
  const m = mondi(M);
  if (!m.attivo) return '';
  const carte = m.schede.map(s => {
    const nav = /^[a-z0-9-]+$/.test(s.link) ? ' data-nav="' + esc(s.link) + '"' : '';
    const ss = valida(s.img) ? srcsetDi(s.img, mv) : '';
    const img = valida(s.img)
      ? '<img src="' + esc(s.img) + '"' + (ss ? ' srcset="' + esc(ss) + '" sizes="(max-width: 640px) 92vw, 570px"' : '') + ' alt="' + esc(lingua(s.alt, L) || lingua(s.titolo, L)) + '" width="570" height="420" loading="lazy" decoding="async">'
      : '';
    return '<a class="maison-world' + (img ? '' : ' maison-world--missing') + '" href="' + esc(s.link) + '"' + nav + '>' + img
      + '<span class="maison-world__shade" aria-hidden="true"></span><span class="maison-world__content">'
      + duo('strong', s.titolo, L) + duo('small', s.sotto, L) + '<span class="maison-world__arrow" aria-hidden="true">↗</span></span></a>';
  }).join('');
  const repertorio = m.schede.some(s => s.repertorio === true && valida(s.img));
  return '<div class="wrap"><div class="maison-worlds__heading">' + duo('span', m.eyebrow, L, ' class="eyebrow"')
    + '<h2 id="maisonWorldsTitle">' + duo('span', m.titolo, L) + ' ' + duo('em', m.enfasi, L) + '</h2>' + duo('p', m.sottotitolo, L) + '</div>'
    + '<div class="maison-worlds__grid">' + carte + '</div>'
    + (repertorio && lingua(m.nota, 'it').trim() ? duo('p', m.nota, L, ' class="ingly-stock-disclaimer"') : '')
    + '</div>';
}

/** Per scripts/build.mjs: riscrive la sezione nella pagina. */
export function sezioneMondiInPagina(html, M, mv = {}) {
  const re = /<section class="maison-worlds" id="maisonWorlds"[^>]*>[^]*?<\/section>/;
  if (!re.test(html)) return html;
  const m = mondi(M);
  const sez = '<section class="maison-worlds" id="maisonWorlds" aria-labelledby="maisonWorldsTitle" data-firma="' + firmaMondi(M) + '"' + (m.attivo ? '' : ' hidden') + '>' + htmlMondi(M, { L: 'it', mv }) + '</section>';
  return html.replace(re, () => sez);
}

/** Nel browser: ridisegna la sezione se i dati del pannello sono diversi da quelli scritti nella pagina. */
export function applicaMondi(M, L = 'it', doc = document) {
  const sez = doc.getElementById('maisonWorlds');
  if (!sez || M === undefined) return false;
  const f = firmaMondi(M);
  const m = mondi(M);
  sez.hidden = !m.attivo;
  if (sez.dataset.firma === f) return false;
  sez.innerHTML = htmlMondi(M, { L, mv: (window.INGLY && window.INGLY.MV) || {} });
  sez.dataset.firma = f;
  sez.querySelectorAll('.maison-world img').forEach(img => img.addEventListener('error', () => { const a = img.closest('.maison-world'); if (a) a.classList.add('maison-world--missing'); }, { once: true }));
  return true;
}

/* ---------- «INGLY DESIGN × xTool»: foto host e foto delle macchine ---------- */
/** Le foto scritte nella pagina (per il pannello): { host:{path}, macchine:[{indice, titolo, path}] } */
export function fotoXtoolInPagina(html = '') {
  const h = String(html);
  const host = (h.match(/<img class="ihost__foto" src="([^"]+)"/) || [])[1] || '';
  const g = h.indexOf('ingly-photographic-lab__grid'), fine = h.indexOf('ingly-photographic-lab__footer', g);
  const grid = g >= 0 ? h.slice(g, fine > g ? fine : undefined) : '';
  const macchine = [];
  for (const m of grid.matchAll(/<a [^>]*class="ingly-machine-photo[^"]*"[^>]*>[^]*?<img src="([^"]+)"[^]*?<strong>([^<]*)<\/strong>/g))
    macchine.push({ indice: macchine.length, titolo: m[2].replace(/&amp;/g, '&'), path: m[1].replace(/&amp;/g, '&') });
  return { host: { path: host }, macchine };
}

export function applicaXtool(cfg, L = 'it', doc = document) {
  const x = cfg && cfg.homeXtool;
  if (!x || typeof x !== 'object') return 0;
  const mv = (window.INGLY && window.INGLY.MV) || {};
  let n = 0;
  const metti = (img, p) => {
    if (!img || !valida(p) || img.getAttribute('src') === p) return false;
    const ss = srcsetDi(p, mv);
    if (ss) img.setAttribute('srcset', ss); else img.removeAttribute('srcset');
    img.removeAttribute('onerror');
    img.setAttribute('src', p);
    n++; return true;
  };
  metti(doc.querySelector('#page-home .ihost__foto'), x.host);
  const tessere = doc.querySelectorAll('#page-home .ingly-photographic-lab__grid .ingly-machine-photo');
  const mac = x.macchine && typeof x.macchine === 'object' ? x.macchine : {};
  tessere.forEach((t, i) => {
    const p = mac[i] !== undefined ? mac[i] : mac[String(i)];
    if (!valida(p)) return;
    const img = t.querySelector('img');
    if (metti(img, p) || img.getAttribute('src') === p) {
      const nome = (t.querySelector('strong') || {}).textContent || '';
      img.setAttribute('alt', nome + (L === 'en' ? ' — INGLY DESIGN photo' : ' — foto INGLY DESIGN'));
      const fonte = t.querySelector('.ingly-machine-photo__source');
      if (fonte) fonte.textContent = L === 'en' ? 'INGLY DESIGN photo' : 'Foto INGLY DESIGN';
    }
  });
  return n;
}
