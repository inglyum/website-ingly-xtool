/* ============ MAPPA DELLE IMMAGINI DEL SITO (dati) ============
   Richiesta del titolare (01/12/2026): «dal pannello devo VEDERE l'immagine
   che c'è adesso nel sito, per ogni posto, e poterla cambiare da lì».

   Questo modulo non tocca il DOM: elenca ogni posto del sito che mostra
   un'immagine (lo «slot»), dice quale file usa ADESSO e sa collegarne un
   altro. L'interfaccia è in mappa-immagini.js; i caricamenti passano dalla
   stessa logica della Media Library (applicaDestinazione nell'Admin).

   Tipi di slot:
   - dest     → una destinazione della Media Library (p:, c:, t:, m:, x:, d:, a:, hero, about)
   - galleria → la n-esima foto della gallery di un prodotto
   - mosaico  → la n-esima foto del mosaico dietro il titolo della Home
   - menu     → la foto di una voce del menu
   - sponsor  → il logo di uno sponsor
   - bizhero / biz / vert → pagina Business: foto in alto, servizi, settori
   - att      → pagina Corsi: riquadri «Creare insieme» (corsi di gruppo, scuole)
   - mondo / hxhost / hx → Home: «Materiali, idee e infinite possibilità»,
                foto host e foto delle macchine della sezione «INGLY DESIGN × xTool»
   - fissa    → un'immagine scritta nella pagina (logo, ritratto…): si cambia
                sostituendo il file con lo stesso nome

   Verificato da tests/test-mappa-immagini.mjs. */

export const ZONE = [
  { id: 'home',      icona: '🏠', titolo: 'Home',                aiuto: 'Foto principale, mosaico dietro il titolo, «Chi siamo»' },
  { id: 'menu',      icona: '🧭', titolo: 'Menu',                aiuto: 'La foto accanto a ogni voce del menu' },
  { id: 'prodotti',  icona: '📦', titolo: 'Prodotti',            aiuto: 'Foto principale e gallery di ogni prodotto' },
  { id: 'categorie', icona: '🗂', titolo: 'Categorie',           aiuto: 'Copertina di ogni categoria dello Shop' },
  { id: 'portfolio', icona: '🏆', titolo: 'Portfolio',           aiuto: 'I lavori realizzati' },
  { id: 'business',  icona: '🏢', titolo: 'Business',            aiuto: 'Foto in alto, servizi, settori' },
  { id: 'materiali', icona: '🪵', titolo: 'Materiali',           aiuto: 'Le foto del Material Lab' },
  { id: 'macchine',  icona: '◇',  titolo: 'Macchine xTool',      aiuto: 'Foto delle macchine (ufficiali o tue)' },
  { id: 'digitali',  icona: '💾', titolo: 'File digitali',       aiuto: 'Copertine dei file in vendita' },
  { id: 'corsi',     icona: '🎓', titolo: 'Corsi',               aiuto: 'Copertine dell\'Academy' },
  { id: 'sponsor',   icona: '🤝', titolo: 'Sponsor',             aiuto: 'Loghi di partner e sponsor' },
  { id: 'fisse',     icona: '📌', titolo: 'Immagini fisse',      aiuto: 'Logo, ritratto e foto scritte nella pagina: si sostituisce il file' },
];

import { ILLUSTRAZIONI_SERVIZI, ILLUSTRAZIONI_SETTORI, HERO_BASE } from '../business-ui.js';
import { urlProdotto, segmentoMacchina } from '../indirizzo-prodotto.js';

const valido = p => typeof p === 'string' && /^(img|assets\/images)\/[\w\-./]+\.(webp|jpe?g|png|svg)$/i.test(p) && !p.includes('..');
const remoto = p => typeof p === 'string' && /^https:\/\//i.test(p);
const it = x => (x && (x.it || x.en)) || '';

/** Lo stato di un file: 'ok' esiste · 'manca' non c'è · 'remota' immagine esterna · '?' non si sa (repository non letto). */
export function statoFile(path, esiste) {
  if (!path) return 'manca';
  if (remoto(path)) return 'remota';
  if (typeof esiste !== 'function') return '?';
  const r = esiste(path);
  return r === true ? 'ok' : r === false ? 'manca' : '?';
}

/**
 * Tutti i posti del sito che mostrano un'immagine, raggruppati per zona.
 * D: { P, CATS, PORT, CONFIG, MAT, MAC, DIG, COR, SPONSORS, MOSAICO_BASE,
 *      IMMAGINI_MENU, FAMIGLIE, FISSE, esiste(path) }
 */
export function slotDelSito(D = {}) {
  const {
    P = [], CATS = [], PORT = [], CONFIG = {}, MAT = [], MAC = [], DIG = [], COR = [],
    SPONSORS = [], MOSAICO_BASE = [], IMMAGINI_MENU = {}, FAMIGLIE = [], FISSE = [], esiste,
    BIZ = [], VERT = [], ATT = null, MONDI = null, HX = null,
  } = D;
  const out = [];
  const add = (zona, s) => {
    s.zona = zona;
    s.stato = (s.automatica || s.video) && !s.path ? 'auto' : statoFile(s.path, esiste);
    s.modificabile = s.modificabile !== false;
    out.push(s);
  };

  /* --- Home --- */
  add('home', { chiave: 'hero', tipo: 'dest', dest: 'hero', titolo: 'Foto principale della Home',
    sotto: 'Sfondo dell\'apertura (quando è attivo)', path: CONFIG.heroImage || '', pagina: '' });
  const am = CONFIG.aboutMedia || {};
  add('home', { chiave: 'about', tipo: 'dest', dest: 'about', titolo: 'Pagina «Chi siamo»',
    sotto: am.tipo === 'video' ? 'Ora è un video: caricando una foto diventa immagine' : 'Immagine della pagina',
    path: am.tipo === 'immagine' ? (am.src || '') : '', pagina: 'about/', video: am.tipo === 'video', link: am.tipo === 'video' ? (am.src || '') : '' });
  const mos = (CONFIG.heroMosaico && Array.isArray(CONFIG.heroMosaico.foto)) ? CONFIG.heroMosaico.foto : MOSAICO_BASE;
  mos.forEach((p, i) => add('home', { chiave: 'mos:' + i, tipo: 'mosaico', indice: i,
    titolo: 'Mosaico · tessera ' + (i + 1), sotto: 'Dietro il titolo della Home', path: p, pagina: '' }));

  /* «Materiali, idee e infinite possibilità» */
  ((MONDI && Array.isArray(MONDI.schede)) ? MONDI.schede : []).forEach((m, i) => { if (!m) return;
    add('home', { chiave: 'mondo:' + i, tipo: 'mondo', indice: i, idMondo: m.id, titolo: 'Materiali e idee · ' + (it(m.titolo) || (i + 1)),
      sotto: m.repertorio === true ? 'Ora: foto di repertorio' : 'Home, sezione «Materiali, idee…»', path: valido(m.img) ? m.img : '', pagina: '', repertorio: m.repertorio === true }); });
  /* «INGLY DESIGN × xTool»: foto host e foto delle macchine (di partenza quelle scritte nella pagina) */
  if (HX && HX.host) {
    const hx = (CONFIG.homeXtool && typeof CONFIG.homeXtool === 'object') ? CONFIG.homeXtool : {};
    const mac = hx.macchine && typeof hx.macchine === 'object' ? hx.macchine : {};
    add('home', { chiave: 'hx:host', tipo: 'hxhost', titolo: 'xTool · foto host (Giuseppe)', sotto: valido(hx.host) ? 'Scelta da te' : 'Foto di partenza',
      path: valido(hx.host) ? hx.host : (HX.host.path || ''), pagina: '' });
    (HX.macchine || []).forEach(t => { const tua = valido(mac[t.indice]);
      add('home', { chiave: 'hx:' + t.indice, tipo: 'hx', indice: t.indice, titolo: 'xTool · ' + t.titolo, sotto: tua ? 'Foto tua' : 'Foto ufficiale xTool',
        path: tua ? mac[t.indice] : t.path, pagina: '', ufficiale: !tua }); });
  }

  /* --- Menu --- */
  const mi = CONFIG.menuImmagini || {};
  FAMIGLIE.forEach(f => add('menu', { chiave: 'menu:' + f.id, tipo: 'menu', id: f.id,
    titolo: 'Menu · ' + (it(f.n) || f.id), sotto: mi[f.id] ? 'Scelta da te' : 'Foto di partenza',
    path: mi[f.id] || IMMAGINI_MENU[f.id] || '', pagina: '' }));

  /* --- Prodotti: prima quelli visibili sul sito, poi i nascosti --- */
  [...P].sort((a, b) => (a.hidden === true) - (b.hidden === true) || a.id - b.id).forEach(p => {
    const main = p.img || ('img/' + p.id + '.webp');
    add('prodotti', { chiave: 'p:' + p.id, tipo: 'dest', dest: 'p:' + p.id, ruolo: 'main',
      titolo: '#' + p.id + ' · ' + (it(p.n) || 'Prodotto'), sotto: 'Foto principale',
      path: main, pagina: urlProdotto(p).slice(1), nascosto: p.hidden === true,
      indicativa: p.imgIndicativa === true, prodotto: p.id });
    (Array.isArray(p.gallery) ? p.gallery : []).forEach((g, i) => add('prodotti', {
      chiave: 'p:' + p.id + ':g' + i, tipo: 'galleria', prodotto: p.id, indice: i,
      titolo: '#' + p.id + ' · gallery ' + (i + 1), sotto: it(p.n), path: g,
      pagina: urlProdotto(p).slice(1), nascosto: p.hidden === true }));
  });

  /* --- Categorie --- */
  CATS.forEach(c => add('categorie', { chiave: 'c:' + c.id, tipo: 'dest', dest: 'c:' + c.id,
    titolo: ((c.ic || '') + ' ' + (it(c.n) || c.id)).trim(), sotto: 'Copertina categoria',
    path: c.img || '', pagina: 'shop/', repertorio: c.assetKind === 'licensed-stock' || c.isDemo === true }));

  /* --- Portfolio --- */
  PORT.forEach((t, i) => add('portfolio', { chiave: 't:' + i, tipo: 'dest', dest: 't:' + i,
    titolo: 'Lavoro ' + (i + 1) + ' · ' + it(t && t[1]), sotto: 'Portfolio', path: (t && t[3]) || '', pagina: 'portfolio/' }));

  /* --- Business: foto in alto, servizi, settori --- */
  add('business', { chiave: 'bizhero', tipo: 'bizhero', titolo: 'Business · foto in alto',
    sotto: valido(CONFIG.bizHero) ? 'Scelta da te' : 'Ora: foto dimostrativa', path: valido(CONFIG.bizHero) ? CONFIG.bizHero : HERO_BASE,
    pagina: 'business', indicativa: !valido(CONFIG.bizHero) });
  BIZ.forEach((b, i) => { if (!Array.isArray(b)) return; const ill = ILLUSTRAZIONI_SERVIZI[i];
    add('business', { chiave: 'biz:' + i, tipo: 'biz', indice: i, titolo: 'Servizio · ' + (it(b[1]) || (i + 1)),
      sotto: valido(b[3]) ? 'Foto tua' : 'Ora: illustrazione', path: valido(b[3]) ? b[3] : (ill ? 'assets/images/business-editorial/' + ill + '.svg' : ''),
      pagina: 'business', indicativa: !valido(b[3]), logo: !valido(b[3]) }); });
  VERT.forEach(v => { if (!v || !/^[a-z0-9-]+$/.test(String(v.id || ''))) return; const ill = ILLUSTRAZIONI_SETTORI.includes(v.id);
    add('business', { chiave: 'vert:' + v.id, tipo: 'vert', id: v.id, titolo: 'Settore · ' + (it(v.n) || v.id),
      sotto: valido(v.img) ? 'Foto tua' : 'Ora: illustrazione', path: valido(v.img) ? v.img : (ill ? 'assets/images/business-editorial/' + v.id + '.svg' : ''),
      pagina: 'business/' + v.id, indicativa: !valido(v.img), logo: !valido(v.img), nascosto: v.attivo === false }); });

  /* --- Materiali --- */
  MAT.forEach(m => add('materiali', { chiave: 'm:' + m.id, tipo: 'dest', dest: 'm:' + m.id,
    titolo: it(m.n) || m.id, sotto: m.assetKind === 'licensed-stock' ? 'Foto di repertorio' : 'Foto del materiale',
    path: m.img || '', pagina: 'materiali/' + m.id, repertorio: m.assetKind === 'licensed-stock' || m.isDemo === true }));

  /* --- Macchine --- */
  MAC.forEach(m => add('macchine', { chiave: 'x:' + m.id, tipo: 'dest', dest: 'x:' + m.id,
    titolo: m.modello || m.id, sotto: m.file ? 'Foto tua' : 'Foto ufficiale xTool',
    path: m.file || (remoto(m.origine) ? m.origine : ''), pagina: 'macchine/' + segmentoMacchina(m), ufficiale: !m.file }));

  /* --- Digitali e corsi --- */
  DIG.forEach(d => add('digitali', { chiave: 'd:' + d.id, tipo: 'dest', dest: 'd:' + d.id,
    titolo: it(d.n) || String(d.id), sotto: 'Copertina file digitale', path: d.img || '', pagina: 'digital/' }));
  /* «Creare insieme» nella pagina Corsi: corsi di gruppo, scuole, gruppi */
  ((ATT && Array.isArray(ATT.schede)) ? ATT.schede : []).forEach((a, i) => { if (!a) return;
    add('corsi', { chiave: 'att:' + i, tipo: 'att', indice: i, titolo: 'Creare insieme · ' + (it(a.titolo) || (i + 1)),
      sotto: 'Corsi di gruppo, scuole, gruppi', path: valido(a.img) ? a.img : '', pagina: 'academy', idAtt: a.id }); });
  COR.forEach(c => add('corsi', { chiave: 'a:' + c.id, tipo: 'dest', dest: 'a:' + c.id,
    titolo: it(c.n) || String(c.id), sotto: c.img ? 'Copertina del corso' : 'Ora usa un\'immagine automatica',
    path: c.img || '', pagina: 'academy/' + c.id, automatica: !c.img }));

  /* --- Sponsor --- */
  SPONSORS.forEach((s, i) => add('sponsor', { chiave: 'sp:' + i, tipo: 'sponsor', indice: i,
    titolo: s.nome || ('Sponsor ' + (i + 1)), sotto: 'Logo', path: s.logo || '', pagina: '', logo: true }));

  /* --- Immagini fisse (scritte nella pagina) --- */
  const giaElencate = new Set(out.map(s => s.path));
  FISSE.filter(f => valido(f.path) && !giaElencate.has(f.path)).forEach(f => add('fisse', {
    chiave: 'f:' + f.path, tipo: 'fissa', titolo: f.titolo || f.path.split('/').pop(), sotto: f.dove || 'Nella pagina',
    path: f.path, pagina: '', logo: /\.svg$/i.test(f.path), modificabile: !/\.svg$/i.test(f.path) }));

  return out;
}

/** Conteggi per zona e totali, per la barra in alto. */
export function riepilogo(slot = []) {
  const per = {};
  let manca = 0, indicative = 0;
  slot.forEach(s => {
    const z = per[s.zona] = per[s.zona] || { totale: 0, manca: 0 };
    z.totale++;
    if (s.stato === 'manca') { z.manca++; manca++; }
    if (s.indicativa || s.repertorio) indicative++;
  });
  return { totale: slot.length, manca, indicative, per };
}

/** Filtro della ricerca e dei bottoni «Tutte / Da sistemare / …». */
export function filtra(slot = [], { testo = '', vista = 'tutte', inBozza = () => false } = {}) {
  const q = String(testo).trim().toLowerCase();
  return slot.filter(s => {
    if (q && !(s.titolo + ' ' + s.sotto + ' ' + s.path).toLowerCase().includes(q)) return false;
    if (vista === 'manca') return s.stato === 'manca';
    if (vista === 'indicative') return !!(s.indicativa || s.repertorio || s.ufficiale);
    if (vista === 'bozza') return inBozza(s.path);
    return true;
  });
}

/** Nome del file nuovo per i tipi che la Media Library non conosce. */
export function percorsoNuovo(slot, ext = 'webp', occupati = []) {
  const usa = base => {
    let p = base + '.' + ext, k = 2;
    while (occupati.includes(p)) { p = base + '-' + k + '.' + ext; k++; }
    return p;
  };
  if (slot.tipo === 'mosaico') return usa('img/mosaico-' + (slot.indice + 1));
  if (slot.tipo === 'menu') return usa('img/menu-' + String(slot.id).replace(/[^a-z0-9-]/gi, ''));
  if (slot.tipo === 'sponsor') return usa('img/sponsor-' + (slot.indice + 1));
  if (slot.tipo === 'bizhero') return usa('img/business-foto');
  if (slot.tipo === 'mondo') return usa('img/mondo-' + String(slot.idMondo || slot.indice + 1).replace(/[^a-z0-9-]/gi, ''));
  if (slot.tipo === 'hxhost') return usa('img/host-foto');
  if (slot.tipo === 'hx') return usa('img/home-xtool-' + (slot.indice + 1));
  if (slot.tipo === 'biz') return usa('img/business-servizio-' + (slot.indice + 1));
  if (slot.tipo === 'vert') return usa('img/business-' + String(slot.id).replace(/[^a-z0-9-]/gi, ''));
  if (slot.tipo === 'att') return usa('img/attivita-' + String(slot.idAtt || slot.indice + 1).replace(/[^a-z0-9-]/gi, ''));
  /* galleria e immagini fisse: stesso nome, si sostituisce il file */
  if (slot.tipo === 'galleria' || slot.tipo === 'fissa') return slot.path;
  return '';
}

/**
 * Collega un file GIÀ presente (scelto dalla libreria) allo slot.
 * Lavora sugli oggetti veri dell'Admin (gli stessi passati a slotDelSito).
 * Restituisce una frase che dice cosa è cambiato, o lancia un errore.
 */
export function collega(D, slot, path) {
  if (!valido(path)) throw new Error('Percorso non valido: scegli un\'immagine della libreria');
  const { P = [], CATS = [], PORT = [], CONFIG = {}, MAT = [], MAC = [], DIG = [], COR = [], SPONSORS = [], MOSAICO_BASE = [] } = D;
  const trova = (lista, id) => lista.find(x => String(x.id) === String(id));
  if (slot.tipo === 'galleria') {
    const p = trova(P, slot.prodotto); if (!p || !Array.isArray(p.gallery)) throw new Error('Prodotto non trovato');
    p.gallery[slot.indice] = path; return 'Gallery ' + (slot.indice + 1) + ' del prodotto #' + p.id + ' → ' + path;
  }
  if (slot.tipo === 'mosaico') {
    if (!CONFIG.heroMosaico || !Array.isArray(CONFIG.heroMosaico.foto)) CONFIG.heroMosaico = { attivo: true, foto: MOSAICO_BASE.slice() };
    CONFIG.heroMosaico.foto[slot.indice] = path; return 'Mosaico, tessera ' + (slot.indice + 1) + ' → ' + path;
  }
  if (slot.tipo === 'menu') {
    if (!CONFIG.menuImmagini || typeof CONFIG.menuImmagini !== 'object') CONFIG.menuImmagini = {};
    CONFIG.menuImmagini[slot.id] = path; return 'Menu «' + slot.id + '» → ' + path;
  }
  if (slot.tipo === 'sponsor') {
    const s = SPONSORS[slot.indice]; if (!s) throw new Error('Sponsor non trovato');
    s.logo = path; return 'Logo di ' + (s.nome || 'sponsor') + ' → ' + path;
  }
  if (slot.tipo === 'mondo') {
    const M = D.MONDI; const m = M && Array.isArray(M.schede) ? M.schede[slot.indice] : null; if (!m) throw new Error('Riquadro non trovato');
    if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)');
    if (typeof D.MONDI_ATTACCA === 'function') D.MONDI_ATTACCA();
    m.img = path; m.repertorio = false; m.alt = { it: it(m.titolo), en: (m.titolo && m.titolo.en) || it(m.titolo) };
    return 'Home, «' + it(m.titolo) + '» → ' + path;
  }
  if (slot.tipo === 'hxhost' || slot.tipo === 'hx') {
    if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)');
    if (!CONFIG.homeXtool || typeof CONFIG.homeXtool !== 'object') CONFIG.homeXtool = {};
    if (slot.tipo === 'hxhost') { CONFIG.homeXtool.host = path; return 'Home xTool, foto host → ' + path; }
    if (!CONFIG.homeXtool.macchine || typeof CONFIG.homeXtool.macchine !== 'object') CONFIG.homeXtool.macchine = {};
    CONFIG.homeXtool.macchine[slot.indice] = path; return 'Home xTool, ' + slot.titolo.replace(/^xTool · /, '') + ' → ' + path;
  }
  if (slot.tipo === 'bizhero') { if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)'); CONFIG.bizHero = path; return 'Business, foto in alto → ' + path; }
  if (slot.tipo === 'biz') {
    const b = (D.BIZ || [])[slot.indice]; if (!Array.isArray(b)) throw new Error('Servizio non trovato');
    if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)');
    while (b.length < 3) b.push({ it: '', en: '' }); b[3] = path; return 'Servizio «' + it(b[1]) + '» → ' + path;
  }
  if (slot.tipo === 'vert') { const v = (D.VERT || []).find(x => x && x.id === slot.id); if (!v) throw new Error('Settore non trovato');
    if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)'); v.img = path; return 'Settore «' + it(v.n) + '» → ' + path; }
  if (slot.tipo === 'att') {
    const A = D.ATT; const a = A && Array.isArray(A.schede) ? A.schede[slot.indice] : null; if (!a) throw new Error('Riquadro non trovato');
    if (!/^img\//.test(path)) throw new Error('Scegli una foto (img/…)');
    if (typeof D.ATT_ATTACCA === 'function') D.ATT_ATTACCA();
    a.img = path; return 'Attività «' + it(a.titolo) + '» → ' + path;
  }
  if (slot.tipo === 'fissa') throw new Error('Le immagini fisse si cambiano caricando un file nuovo');
  const d = String(slot.dest || '');
  if (d.startsWith('p:')) { const p = trova(P, d.slice(2)); if (!p) throw new Error('Prodotto non trovato'); p.img = path; return 'Foto principale #' + p.id + ' → ' + path; }
  if (d.startsWith('c:')) { const c = trova(CATS, d.slice(2)); if (!c) throw new Error('Categoria non trovata'); c.img = path; return 'Categoria ' + c.id + ' → ' + path; }
  if (d.startsWith('t:')) { const t = PORT[+d.slice(2)]; if (!t) throw new Error('Lavoro non trovato'); t[3] = path; return 'Portfolio ' + (+d.slice(2) + 1) + ' → ' + path; }
  if (d.startsWith('m:')) { const m = trova(MAT, d.slice(2)); if (!m) throw new Error('Materiale non trovato'); m.img = path; return 'Materiale ' + m.id + ' → ' + path; }
  if (d.startsWith('x:')) { const m = trova(MAC, d.slice(2)); if (!m) throw new Error('Macchina non trovata'); m.file = path; return 'Macchina ' + (m.modello || m.id) + ' → ' + path; }
  if (d.startsWith('d:')) { const m = trova(DIG, d.slice(2)); if (!m) throw new Error('File digitale non trovato'); m.img = path; return 'File digitale ' + m.id + ' → ' + path; }
  if (d.startsWith('a:')) { const m = trova(COR, d.slice(2)); if (!m) throw new Error('Corso non trovato'); m.img = path; return 'Corso ' + m.id + ' → ' + path; }
  if (d === 'hero') { CONFIG.heroImage = path; return 'Foto principale della Home → ' + path; }
  if (d === 'about') { CONFIG.aboutMedia = Object.assign({}, CONFIG.aboutMedia, { tipo: 'immagine', src: path }); return '«Chi siamo» → ' + path; }
  throw new Error('Posto sconosciuto');
}

/** Le <img> scritte in una pagina HTML (per le «immagini fisse»). */
export function immaginiFisse(html = '') {
  const visti = new Map();
  for (const m of String(html).matchAll(/<img\b[^>]*\bsrc="([^"?#]+)[^"]*"[^>]*>/gi)) {
    const path = m[1].replace(/^\.?\//, '');
    if (!valido(path) || visti.has(path)) continue;
    if (/-(400|800)\.webp$/.test(path)) continue;
    const alt = (m[0].match(/\balt="([^"]*)"/) || [])[1] || '';
    visti.set(path, { path, titolo: alt || path.split('/').pop(), dove: 'Scritta nella pagina' });
  }
  return [...visti.values()];
}
