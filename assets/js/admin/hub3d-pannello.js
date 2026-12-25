/* =========================================================================
   PANNELLO «PRODOTTI 3D» — accessori xTool e universali (staging privato)
   Base funzionale: prototipo V5.1, integrato nel pannello originale.
   - I dati restano nel browser (IndexedDB) e nei backup esportati: NON
     finiscono nel repository pubblico né nel sito.
   - Nessuna pubblicazione diretta: esportazioni = bozze; checkout assente.
     «Metti nel sito» copia UNA scheda scelta nel catalogo del sito come
     prodotto nascosto (bozza dell'Admin): va online solo con «Pubblica».
   - Smart Quoter: costi e prezzi suggeriti con parametri modificabili;
     esportazione nel formato catalogo di INGLY OS (Smart Quoter).
   Usa del pannello: modal, closeModal, toast (funzioni globali).
   ========================================================================= */
import * as H from '../hub3d/hub-dati.js';
import { materiale3d } from '../stampa3d.js';

const g = globalThis;
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const avviso = m => { try { g.toast(m); } catch (_) {} };
const euro = v => v == null ? '—' : Number(v).toFixed(2).replace('.', ',') + ' €';
const oggi = () => new Date().toISOString().slice(0, 10);

/* ---------- archivio (IndexedDB, con riserva in localStorage) ---------- */
const DB = 'ingly-hub3d', ST = 'kv', CHIAVE = 'stato';
function idb(){ return new Promise((ok, no) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); }
async function leggi(){
  try { const d = await idb(); return await new Promise((ok, no) => { const q = d.transaction(ST).objectStore(ST).get(CHIAVE); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); }
  catch (_) { try { return JSON.parse(localStorage.getItem('ingly-hub3d') || 'null'); } catch (e) { return null; } }
}
async function scrivi(v){
  try { const d = await idb(); await new Promise((ok, no) => { const t = d.transaction(ST, 'readwrite'); t.objectStore(ST).put(v, CHIAVE); t.oncomplete = ok; t.onerror = () => no(t.error); }); return true; }
  catch (_) { try { localStorage.setItem('ingly-hub3d', JSON.stringify(v)); return true; } catch (e) { avviso('Spazio del browser esaurito: esporta un backup e riduci le foto'); return false; } }
}

let STATO = null, VISTA = 'nelsito', FSITO = { q: '', gruppo: '', cat: '', online: false }, FILTRO = { q: '', cat: '', mac: '', stato: '', lic: '', sel: false, ord: 'domanda' }, TAB = 'griglia', box = null;

async function carica(){
  if (STATO) return STATO;
  const s = await leggi();
  if (s && Array.isArray(s.catalogo)) { STATO = { catalogo: s.catalogo.map(H.normalizza), parametri: H.parametri(s.parametri || {}), registro: s.registro || [] }; return STATO; }
  STATO = { catalogo: [], parametri: H.parametri({}), registro: [] };
  /* staging: catalogo iniziale (bozze) da file privato; in produzione parte vuoto */
  const seme = g.INGLY_HUB3D_SEME;
  if (seme) {
    try { const r = await fetch(seme, { cache: 'no-store' }); if (r.ok) { const d = H.leggiJSON(await r.text()); const u = H.unisci([], d.voci); STATO.catalogo = u.catalogo; if (d.parametri) STATO.parametri = H.parametri(d.parametri); STATO.registro.push({ data: new Date().toISOString(), voce: 'Catalogo iniziale importato: ' + u.aggiunti.length + ' schede, ' + u.scartati.length + ' scartate' }); await salva(); } } catch (e) { console.warn('[INGLY] hub3d seme:', e); }
  }
  return STATO;
}
async function salva(voce){ if (voce) STATO.registro.push({ data: new Date().toISOString(), voce }); STATO.registro = STATO.registro.slice(-300); return scrivi({ catalogo: STATO.catalogo, parametri: STATO.parametri, registro: STATO.registro }); }

/* ---------- helpers di disegno ---------- */
const chipMacchine = p => p.compatibilita.map(id => `<span class="h3-chip">${esc(H.nomeMacchina(id).replace(/^xTool /, ''))}</span>`).join('') || '<span class="h3-chip h3-warn">compatibilità da definire</span>';
const statoNome = id => (H.STATI.find(s => s.id === id) || { nome: id }).nome;
const licBadge = p => { const v = p.fonte.venditaFisica; const c = v === 'Autorizzata' ? 'ok' : v === 'Vietata' ? 'no' : 'dub'; return `<span class="h3-lic h3-${c}" title="${esc(p.fonte.licenza || '')}">${p.provenienza === 'Progetto originale' ? 'Progetto originale' : v === 'Autorizzata' ? 'Vendita consentita' : v === 'Vietata' ? 'Vendita vietata' : 'Licenza da verificare'}</span>`; };
const foto = p => p.fotoProprie[0] ? `<img src="${esc(p.fotoProprie[0])}" alt="${esc(p.titolo.it)}">` : '<div class="h3-vuota">Foto da acquisire</div>';
/* prezzo: manuale, suggerito dal costo vero, o stima dichiarata (sempre segnata) */
function prezzoTesto(p){ const m = H.prezzoMostrato(p, STATO.parametri); if (!m) return 'Prezzo da definire'; return (m.tipo === 'stima' ? '≈ ' : '') + euro(m.valore) + (m.tipo === 'stima' ? ' <span class="h3-stima" title="' + esc('Stima con ipotesi: ' + m.ipotesi.join(', ')) + '">stima</span>' : m.tipo === 'manuale' ? ' <span class="h3-stima">manuale</span>' : ' <span class="h3-stima">suggerito</span>'); }
function prezzoShop(p){ const m = H.prezzoMostrato(p, STATO.parametri); if (!m) return 'Prezzo da definire'; return (m.tipo === 'stima' ? 'Prezzo stimato ' : 'Prezzo proposto ') + euro(m.valore); }
function filtrati(){
  const q = FILTRO.q.toLowerCase();
  const L = STATO.catalogo.filter(p => !p.archiviato && (!FILTRO.sel || p.selezione) && (!FILTRO.cat || p.categoria === FILTRO.cat) && (!FILTRO.mac || p.compatibilita.includes(FILTRO.mac)) && (!FILTRO.stato || p.stato === FILTRO.stato)
    && (!FILTRO.lic || p.fonte.venditaFisica === FILTRO.lic) && (!q || [p.sku, p.titolo.it, p.titolo.en, p.fonte.autore, p.compatibilitaTesto].join(' ').toLowerCase().includes(q)));
  if (FILTRO.ord === 'domanda') L.sort((a, b) => (!!b.selezione - !!a.selezione) || ((b.domanda && b.domanda.punteggio) || 0) - ((a.domanda && a.domanda.punteggio) || 0));
  return L;
}

/* ---------- vista principale ---------- */
export async function render(el){
  box = el || box; if (!box) return;
  await carica();
  const tabs = [['nelsito', '🛒 Nel sito (' + nelSito().length + ')'], ['panoramica', '📊 Panoramica'], ['catalogo', '🗂 Catalogo'], ['quoter', '🧮 Smart Quoter'], ['dati', '⇅ Import / Export'], ['shop', '🛍 Anteprima shop']];
  box.innerHTML = `<div class="card h3-testa"><h3>🧩 Prodotti 3D — accessori xTool e universali</h3>
    <p class="hint"><b>«Nel sito»</b> mostra i prodotti stampati in 3D già nel catalogo del sito (gli stessi della pagina pubblica Stampa 3D). Le altre schede sono il catalogo <b>privato</b> in preparazione: ricerca, licenza, prototipo, controllo qualità, approvazione. Nessun prodotto viene pubblicato da qui; i dati restano in questo browser e nei backup che esporti (mai nel sito pubblico).</p>
    <div class="h3-tabs" role="tablist">${tabs.map(([id, t]) => `<button type="button" role="tab" class="btn sm${VISTA === id ? ' pri' : ''}" aria-selected="${VISTA === id}" data-h3v="${id}">${t}</button>`).join('')}</div></div><div id="h3Corpo"></div>`;
  box.querySelectorAll('[data-h3v]').forEach(b => b.onclick = () => { VISTA = b.dataset.h3v; render(); });
  ({ nelsito: vistaSito, panoramica, catalogo, quoter, dati, shop })[VISTA]($('h3Corpo'));
}

function panoramica(c){
  const L = STATO.catalogo, P = STATO.parametri;
  const per = (f) => L.reduce((m, p) => { const k = f(p); m[k] = (m[k] || 0) + 1; return m; }, {});
  const st = per(p => p.stato), lic = per(p => p.fonte.venditaFisica), cat = per(p => p.categoria);
  const conCosto = L.filter(p => H.costo(p, 'p2s', P) !== null).length, pronti = L.filter(p => !H.blocchi(p).length).length;
  const mac = {}; L.forEach(p => p.compatibilita.forEach(m => mac[m] = (mac[m] || 0) + 1));
  c.innerHTML = `<div class="h3-kpi">
    <div class="card"><b>${L.length}</b><span>schede</span></div><div class="card"><b>${cat.xTool || 0} / ${cat.Universali || 0}</b><span>xTool / universali</span></div>
    <div class="card"><b>${lic.Autorizzata || 0}</b><span>licenza che consente la vendita</span></div><div class="card"><b>${lic.Vietata || 0}</b><span>vendita vietata (serve permesso o progetto originale)</span></div>
    <div class="card"><b>${conCosto}</b><span>con costo calcolabile</span></div><div class="card"><b>${pronti}</b><span>pronte per approvazione</span></div><div class="card"><b>${nelSito().filter(p => p._v.online).length}</b><span>online nel sito (scheda «Nel sito»)</span></div></div>
    <div class="card"><h3>Avanzamento</h3><div class="h3-flusso">${H.STATI.map(s => `<button type="button" class="h3-fase" data-h3stato="${s.id}"><b>${st[s.id] || 0}</b><span>${s.nome}</span></button>`).join('<span aria-hidden="true">→</span>')}</div>
    <p class="hint">Ogni passaggio richiede i suoi controlli: fonte → licenza provata → misure e slicing verificati → prototipo approvato e foto proprie → approvazione finale.</p></div>
    <div class="card"><h3>Per macchina</h3><div class="h3-macchine">${H.MACCHINE.map(m => `<button type="button" class="h3-chip h3-chipbtn" data-h3mac="${m.id}">${esc(m.nome.replace(/^xTool /, ''))} <b>${mac[m.id] || 0}</b>${m.verificato ? '' : ' <i title="nome da verificare su xtool.com">?</i>'}</button>`).join('')}</div>
    <p class="hint">Nomi delle macchine verificati su ${esc(H.VERIFICA_NOMI.fonte)} il ${esc(H.VERIFICA_NOMI.data)}. Escluse dal catalogo: D1, D1 Pro, M1, M1 Ultra, F1 Lite, Smart Press.</p></div>
    <div class="card"><h3>Registro</h3><ul class="h3-reg">${STATO.registro.slice(-8).reverse().map(r => `<li><small>${esc(r.data.slice(0, 16).replace('T', ' '))}</small> ${esc(r.voce)}</li>`).join('') || '<li class="hint">Nessuna attività</li>'}</ul></div>`;
  c.querySelectorAll('[data-h3stato]').forEach(b => b.onclick = () => { FILTRO = Object.assign({}, FILTRO, { stato: b.dataset.h3stato }); VISTA = 'catalogo'; render(); });
  c.querySelectorAll('[data-h3mac]').forEach(b => b.onclick = () => { FILTRO = Object.assign({}, FILTRO, { mac: b.dataset.h3mac }); VISTA = 'catalogo'; render(); });
}

function catalogo(c){
  const P = STATO.parametri;
  c.innerHTML = `<div class="card"><div class="h3-filtri">
    <input type="search" id="h3q" placeholder="Cerca SKU, nome, autore, macchina" value="${esc(FILTRO.q)}" aria-label="Cerca">
    <select id="h3cat" aria-label="Categoria"><option value="">Tutte le categorie</option>${['xTool', 'Universali'].map(v => `<option${FILTRO.cat === v ? ' selected' : ''}>${v}</option>`).join('')}</select>
    <select id="h3mac" aria-label="Macchina"><option value="">Tutte le macchine</option>${H.MACCHINE.map(m => `<option value="${m.id}"${FILTRO.mac === m.id ? ' selected' : ''}>${esc(m.nome)}</option>`).join('')}</select>
    <select id="h3st" aria-label="Fase"><option value="">Tutte le fasi</option>${H.STATI.map(s => `<option value="${s.id}"${FILTRO.stato === s.id ? ' selected' : ''}>${s.nome}</option>`).join('')}</select>
    <select id="h3lic" aria-label="Licenza"><option value="">Tutte le licenze</option>${H.DIRITTI.map(v => `<option${FILTRO.lic === v ? ' selected' : ''}>${v}</option>`).join('')}</select>
    <label class="h3-check"><input type="checkbox" id="h3sel" ${FILTRO.sel ? 'checked' : ''}> Solo selezione shop</label>
    <select id="h3ord" aria-label="Ordine"><option value="domanda"${FILTRO.ord === 'domanda' ? ' selected' : ''}>Più richiesti prima</option><option value="sku"${FILTRO.ord === 'sku' ? ' selected' : ''}>Per SKU</option></select>
    <button type="button" class="btn sm" id="h3vista">${TAB === 'griglia' ? '☰ Tabella' : '▦ Griglia'}</button>
    <button type="button" class="btn sm pri" id="h3nuovo">＋ Nuova scheda</button></div>
    <p class="hint" id="h3conta"></p><div id="h3lista"></div></div>`;
  const disegna = () => {
    const L = filtrati();
    $('h3conta').textContent = L.length + ' schede su ' + STATO.catalogo.length;
    $('h3lista').innerHTML = TAB === 'griglia' ? `<div class="h3-griglia">${L.map(p => { const r = H.prezzi(H.costo(p, 'p2s', P), P), b = H.blocchi(p);
      return `<article class="h3-scheda"><button type="button" class="h3-apri" data-h3ed="${esc(p.sku)}" aria-label="Apri ${esc(p.titolo.it)}">${foto(p)}</button>
        <small>${esc(p.sku)} · ${esc(statoNome(p.stato))}</small><h4>${esc(p.titolo.it)}</h4><div>${chipMacchine(p)}</div><div>${licBadge(p)}</div>
        <p class="h3-num">${prezzoTesto(p)}</p>${p.selezione ? '<span class="h3-sel">★ Selezione shop</span>' : ''}${p.domanda ? `<small class="hint"> Domanda: ${esc(p.domanda.download)} download${p.domanda.base === 'modelli simili' ? ' (modelli simili)' : ''}</small>` : ''}<small class="hint">Manca: ${esc(b.join(', ') || 'niente')}</small></article>`; }).join('')}</div>`
      : `<div class="h3-tabella"><table class="tbl"><thead><tr><th>SKU</th><th>Prodotto</th><th>Macchine</th><th>Licenza</th><th>Fase</th><th>Domanda</th><th>Selezione</th><th>Prezzo</th><th>Blocchi</th></tr></thead><tbody>${L.map(p => { const r = H.prezzi(H.costo(p, 'p2s', P), P);
      return `<tr data-h3ed="${esc(p.sku)}" tabindex="0"><td>${esc(p.sku)}</td><td>${esc(p.titolo.it)}</td><td>${p.compatibilita.map(id => esc(H.nomeMacchina(id).replace(/^xTool /, ''))).join(', ')}</td><td>${esc(p.fonte.licenza || '—')}</td><td>${esc(statoNome(p.stato))}</td><td>${p.domanda ? esc(p.domanda.download) : '—'}</td><td>${p.selezione ? '★' : ''}</td><td>${prezzoTesto(p)}</td><td>${H.blocchi(p).length}</td></tr>`; }).join('')}</tbody></table></div>`;
    $('h3lista').querySelectorAll('[data-h3ed]').forEach(x => { x.onclick = () => editor(x.dataset.h3ed); x.onkeydown = e => { if (e.key === 'Enter') editor(x.dataset.h3ed); }; });
  };
  const leg = (id, k) => { $(id).oninput = $(id).onchange = () => { FILTRO[k] = $(id).value; disegna(); }; };
  $('h3sel').onchange = () => { FILTRO.sel = $('h3sel').checked; disegna(); }; leg('h3ord', 'ord');
  leg('h3q', 'q'); leg('h3cat', 'cat'); leg('h3mac', 'mac'); leg('h3st', 'stato'); leg('h3lic', 'lic');
  $('h3vista').onclick = () => { TAB = TAB === 'griglia' ? 'tabella' : 'griglia'; catalogo(c); };
  $('h3nuovo').onclick = () => editor(null);
  disegna();
}

/* ---------- nel sito: i prodotti 3D del catalogo del sito (S.P) ----------
   Stessa regola della pagina pubblica Stampa 3D (materiale PLA/PETG/3D, vedi
   stampa3d.js). Qui si vedono anche i nascosti. Sola lettura: si modificano
   con «✎ Modifica» (editor prodotto del pannello) e vanno online con «Pubblica». */
function visSito(){ try { if (typeof g.visibilitaProdotti === 'function') return g.visibilitaProdotti(); } catch (_) {} try { if (typeof visibilitaProdotti === 'function') return visibilitaProdotti(); } catch (_) {} return null; }
function nelSito(){
  const s = sito(); if (!s) return [];
  const V = visSito();
  return s.P.filter(materiale3d).map(p => Object.assign({}, p, { _v: (V && V.get(p.id)) || { online: !p.hidden, motivo: p.hidden ? 'Nascosto da te' : 'Online nello Shop' } })).sort((a, b) => (b._v.online - a._v.online) || (b.id - a.id));
}
const terzi = p => !!(p && p.bozzaDiritti);
/* prezzo come sul sito: con le opzioni (es. stampata / file STL) mostra l'intervallo */
function prezzoSito(p){
  const v = (Array.isArray(p.opzioni) ? p.opzioni.map(o => Number(o && o.price)) : []).filter(n => n > 0);
  if (v.length > 1) { const lo = Math.min(...v), hi = Math.max(...v); if (lo !== hi) return euro(lo) + ' – ' + euro(hi) + ' <span class="h3-stima">' + v.length + ' versioni</span>'; }
  return p.price == null || p.price === '' ? 'Prezzo da definire' : euro(p.price);
}
function fotoSito(p){ const path = p.img || 'img/' + p.id + '.webp'; try { if (typeof prodImgSrc === 'function') return prodImgSrc(p); } catch (_) {} return path; }
function liveSito(){ try { if (typeof LIVE === 'function') return LIVE(); } catch (_) {} return ''; }
function vistaSito(c){
  const s = sito();
  if (!s) { c.innerHTML = '<div class="card"><p class="hint">Catalogo del sito non disponibile in questa pagina.</p></div>'; return; }
  const T = nelSito(), on = T.filter(p => p._v.online).length, nT = T.filter(terzi).length;
  const cats = [...new Set(T.map(p => p.cat))].map(id => s.CATS.find(x => x.id === id) || { id, n: { it: id } });
  c.innerHTML = `<div class="card"><h3>🛒 Prodotti 3D nel sito</h3>
    <p class="hint"><b>${T.length}</b> prodotti stampati in 3D nel catalogo del sito: <b>${on}</b> online, ${T.length - on} non visibili. ${T.length - nT} progetti INGLY, ${nT} design MakerWorld (bloccati e nascosti finché non scrivi l'autorizzazione dell'autore nella scheda). <b>🗑 Elimina</b> toglie un prodotto (dal sito con «Pubblica»); <b>＋ Nuovo prodotto 3D</b> ne crea uno in qualsiasi categoria. Sono gli stessi della pagina pubblica <a href="${esc(liveSito() + 'stampa-3d/')}" target="_blank" rel="noopener">Stampa 3D ↗</a>.</p>
    <div class="h3-filtri"><input type="search" id="h3wq" placeholder="Cerca nome, #, autore" value="${esc(FSITO.q)}" aria-label="Cerca nei prodotti del sito">
    <select id="h3wg" aria-label="Provenienza"><option value="">Tutte le provenienze</option><option value="ingly"${FSITO.gruppo === 'ingly' ? ' selected' : ''}>Progetti INGLY</option><option value="terzi"${FSITO.gruppo === 'terzi' ? ' selected' : ''}>Design MakerWorld</option></select>
    <select id="h3wc" aria-label="Categoria del sito"><option value="">Tutte le categorie</option>${cats.map(x => `<option value="${esc(x.id)}"${FSITO.cat === x.id ? ' selected' : ''}>${esc((x.n && x.n.it) || x.id)}</option>`).join('')}</select>
    <label class="h3-check"><input type="checkbox" id="h3won" ${FSITO.online ? 'checked' : ''}> Solo online</label>
    <button type="button" class="btn sm pri" id="h3wnuovo">＋ Nuovo prodotto 3D</button></div>
    <p class="hint" id="h3wconta"></p><div id="h3wlista" class="h3-griglia"></div></div>`;
  const disegna = () => {
    const q = FSITO.q.toLowerCase();
    const L = T.filter(p => (!FSITO.online || p._v.online) && (!FSITO.cat || p.cat === FSITO.cat) && (!FSITO.gruppo || (FSITO.gruppo === 'terzi') === terzi(p))
      && (!q || ['#' + p.id, (p.n && p.n.it) || '', (p.n && p.n.en) || '', p.sku || '', (p.bozzaDiritti && p.bozzaDiritti.autore) || ''].join(' ').toLowerCase().includes(q)));
    $('h3wconta').textContent = L.length + ' su ' + T.length;
    $('h3wlista').innerHTML = L.map(p => { const cat = s.CATS.find(x => x.id === p.cat), sub = cat && cat.sub && cat.sub[p.sub - 1], b = p.bozzaDiritti;
      return `<article class="h3-scheda"><button type="button" class="h3-apri" data-h3w="${p.id}" aria-label="Modifica ${esc(p.n && p.n.it)}"><img src="${esc(fotoSito(p))}" alt="" loading="lazy" onerror="this.style.opacity=.15"></button>
        <small>#${esc(p.id)} · ${esc(cat ? cat.n.it : p.cat)}${sub ? ' › ' + esc(sub.it) : ''}</small><h4>${esc(p.n && p.n.it)}</h4>
        <div><span class="h3-lic h3-${p._v.online ? 'ok' : 'dub'}">${p._v.online ? '● Online' : '○ ' + esc(p._v.motivo || 'Non visibile')}</span>${p.imgIndicativa ? ' <span class="h3-chip">Foto indicativa (render)</span>' : ''}</div>
        <p class="h3-num">${prezzoSito(p)}</p>
        <small class="hint">${b ? 'Design: ' + esc(b.autore || '—') + ' (MakerWorld) · solo pezzo stampato' : 'Progetto originale INGLY'}</small>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto"><button type="button" class="btn sm pri" data-h3w="${p.id}">✎ Modifica</button><button type="button" class="btn sm err" data-h3del="${p.id}" aria-label="Elimina ${esc(p.n && p.n.it)}">🗑 Elimina</button>${p._v.online ? `<a class="btn sm" href="${esc(liveSito() + 'product/' + p.id + '/')}" target="_blank" rel="noopener">↗ Sul sito</a>` : ''}</div></article>`; }).join('') || (T.length ? '<p class="hint">Nessun prodotto con questi filtri.</p>' : `<div class="h3-vuoto"><b>Nessun prodotto 3D nel sito, per ora.</b><p class="hint">Inseriscili uno a uno con <b>＋ Nuovo prodotto 3D</b>: nasce <b>nascosto</b> nella categoria che scegli, carichi foto, prezzo e descrizione, lo rendi visibile e va online solo con <b>Pubblica</b>. Le categorie «Stampa 3D su misura» e «Accessori per xTool» restano pronte.</p></div>`);
    $('h3wlista').querySelectorAll('[data-h3w]').forEach(x => x.onclick = () => { if (typeof g.editProd === 'function') g.editProd(+x.dataset.h3w); else avviso('Editor prodotto non disponibile'); });
    $('h3wlista').querySelectorAll('[data-h3del]').forEach(x => x.onclick = e => { e.stopPropagation(); eliminaDalSito(s, +x.dataset.h3del); });
  };
  $('h3wnuovo').onclick = () => nuovoProdotto3D(s);
  const leg = (id, k, v = el => el.value) => { $(id).oninput = $(id).onchange = () => { FSITO[k] = v($(id)); disegna(); }; };
  leg('h3wq', 'q'); leg('h3wg', 'gruppo'); leg('h3wc', 'cat'); leg('h3won', 'online', el => el.checked);
  disegna();
}

/* Elimina un prodotto dal catalogo del sito (bozza: sparisce dal sito solo con «Pubblica»).
   Toglie anche i riferimenti: prodotti in evidenza, correlati, «sostituito da». */
export function eliminaProdotto(D, id){
  const P = (D && D.P) || [], i = P.findIndex(p => p && +p.id === +id);
  if (i < 0) return false;
  P.splice(i, 1);
  const C = D.CONFIG || {};
  if (Array.isArray(C.heroFeatured)) C.heroFeatured = C.heroFeatured.filter(x => +x !== +id);
  P.forEach(p => { if (Array.isArray(p.rel)) { p.rel = p.rel.filter(x => +x !== +id); if (!p.rel.length) delete p.rel; } if (+p.sostituitoDa === +id) delete p.sostituitoDa; });
  return true;
}
function eliminaDalSito(s, id){
  const p = s.P.find(x => +x.id === +id); if (!p) return;
  if (!confirm('Eliminare «' + ((p.n && p.n.it) || '#' + id) + '» (#' + id + ')?\nSparisce dal sito quando premi «Pubblica». Le foto restano nella Media Library.')) return;
  eliminaProdotto(s, id);
  try { g.markDirty(); } catch (_) {}
  try { if (typeof g.renderProd === 'function') g.renderProd(); } catch (_) {}
  avviso('Prodotto #' + id + ' eliminato (in bozza: premi «Pubblica»)');
  render();
}
/* la scheda prodotto del pannello è stata chiusa / un prodotto eliminato: ridisegna «Nel sito» */
let _ridisegno = 0;
function aggiornaVista(){ if (!box || !box.isConnected || VISTA !== 'nelsito') return; clearTimeout(_ridisegno); _ridisegno = setTimeout(() => { if (!$('ovl') || !$('ovl').classList.contains('on')) render(); }, 60); }
try { g.addEventListener('ingly:catalogo', aggiornaVista); g.addEventListener('ingly:modal-chiuso', aggiornaVista); } catch (_) {}

/* Materiali veri dei prodotti (content.json → MAT_ART): gli stessi dello Shop. */
function materialiSito(s){ const M = s.C && s.C.MAT_ART; const k = M ? Object.keys(M).filter(x => x !== 'File') : []; return k.length ? k : ['PLA', 'PETG']; }
function nomeMat(s, k){ const N = s.C && s.C.MATN; return (N && N[k] && N[k].it) || k; }

/* Nuovo prodotto nel catalogo del sito: nasce NASCOSTO nella categoria e
   sottocategoria scelte (qualsiasi, con «＋ Nuova sottocategoria»), con
   materiale, macchine xTool e tag; si completa nell'editor prodotto. */
function nuovoProdotto3D(s){
  const pref = ['accessori-xtool', 'stampa-3d'];
  const cats = [...pref.map(id => s.CATS.find(c => c.id === id)).filter(Boolean), ...s.CATS.filter(c => !pref.includes(c.id) && !c.go)];
  if (!cats.length) { avviso('Nessuna categoria trovata'); return; }
  const MX = g.MX_MOD, TAG = g.TAGP, mats = materialiSito(s);
  let tags = [];
  g.modal(`<h3>＋ Nuovo prodotto</h3><p class="hint">Nasce <b>nascosto</b>: lo completi (foto, prezzo, descrizione) e lo rendi visibile quando è pronto. Va online solo con «Pubblica».</p>
    <div class="h3-campi"><label class="h3-f h3-larga"><span>Nome (italiano) *</span><input id="h3nn" maxlength="140" placeholder="Es. Dima per 12 portachiavi – xTool F1"></label>
    <label class="h3-f"><span>Categoria</span><select id="h3nc">${cats.map(c => `<option value="${esc(c.id)}">${esc(c.n.it)}</option>`).join('')}</select></label>
    <label class="h3-f"><span>Sottocategoria</span><select id="h3ns"></select><button type="button" class="btn sm" id="h3nsnuova" style="margin-top:6px">＋ Nuova sottocategoria</button></label>
    <label class="h3-f"><span>Materiale</span><select id="h3nm">${mats.map(m => `<option value="${esc(m)}"${m === 'PETG' ? ' selected' : ''}>${esc(nomeMat(s, m))}</option>`).join('')}</select></label>
    <div class="h3-f h3-larga" id="h3nmxBox"></div>
    <div class="h3-f h3-larga"><span>🏷 Compare anche in… <small class="hint">(tag: altre categorie o sottocategorie dello Shop)</small></span><div id="h3ntag"></div></div></div>
    <p class="hint" id="h3nerr" style="color:var(--err)"></p>
    <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn pri" id="h3nok">Crea e apri la scheda</button><button type="button" class="btn" id="h3nno">Annulla</button></div>`);
  const catSel = () => cats.find(x => x.id === $('h3nc').value) || cats[0];
  const subs = (scelta) => { const c = catSel(); $('h3ns').innerHTML = (c.sub || []).map((x, i) => `<option value="${i + 1}"${scelta === i + 1 ? ' selected' : ''}>${i + 1} · ${esc(x.it)}</option>`).join(''); };
  const mxLetti = () => [...document.querySelectorAll('#h3nmxBox [data-h3nmx]:checked')].map(x => x.dataset.h3nmx);
  const macchine = () => { const c = catSel(), box = $('h3nmxBox');
    if (!Array.isArray(c.macchine) || !c.macchine.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<span>🧩 Per quale macchina xTool? <small class="hint">(la sottocategoria si sceglie da sola)</small></span><div class="h3-compat">${c.macchine.map(m => `<label><input type="checkbox" data-h3nmx="${esc(m.id)}"> ${esc(m.id === 'universale' ? '🌐 Universale' : 'xTool ' + (m.n || m.id))}</label>`).join('')}</div>`;
    box.querySelectorAll('[data-h3nmx]').forEach(x => x.onchange = () => { if (MX && MX.subPerMacchine) { subs(MX.subPerMacchine(mxLetti(), catSel(), +$('h3ns').value)); disegnaTag(); } }); };
  const disegnaTag = () => { const c = catSel(), sub = +$('h3ns').value || 1;
    const ok = TAG ? TAG.tagValidi({ cat: c.id, sub, tags }, s.CATS) : tags; tags = ok;
    const opz = TAG ? TAG.opzioniTag(s.CATS) : [];
    const nome = t => (opz.find(o => o.tag === t) || {}).nome || t;
    $('h3ntag').innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:4px 0">${tags.map(t => `<span class="h3-chip">${esc(nome(t))} <button type="button" class="btn sm" data-h3ntd="${esc(t)}" aria-label="Togli ${esc(nome(t))}">✕</button></span>`).join('') || '<small class="hint">Nessun tag: compare solo nella sua categoria.</small>'}</div>
      <select id="h3ntadd"><option value="">＋ Aggiungi a un'altra categoria o sottocategoria…</option>${opz.filter(o => !tags.includes(o.tag) && o.tag !== c.id + '/' + sub && o.tag !== c.id).map(o => `<option value="${esc(o.tag)}">${esc(o.nome)}</option>`).join('')}</select>`;
    $('h3ntadd').onchange = () => { const v = $('h3ntadd').value; if (v) { tags = tags.concat(v); disegnaTag(); } };
    $('h3ntag').querySelectorAll('[data-h3ntd]').forEach(b => b.onclick = () => { tags = tags.filter(t => t !== b.dataset.h3ntd); disegnaTag(); }); };
  $('h3nc').onchange = () => { subs(1); macchine(); disegnaTag(); };
  $('h3ns').onchange = disegnaTag;
  $('h3nsnuova').onclick = () => { const c = catSel(); const it = (prompt('Nome della nuova sottocategoria in «' + c.n.it + '» (italiano):', '') || '').trim(); if (!it) return;
    const en = (prompt('Nome in inglese (vuoto = uguale):', it) || '').trim() || it;
    try { const n = g.CATEGORIE_DATI.aggiungiSottocategoria(s.CATS, c.id, { it, en }); subs(n); disegnaTag(); try { g.markDirty(); } catch (_) {} avviso('Sottocategoria «' + it + '» creata (in bozza)'); } catch (e) { $('h3nerr').textContent = e.message; } };
  subs(1); macchine(); disegnaTag();
  $('h3nno').onclick = () => g.closeModal();
  $('h3nok').onclick = () => {
    const nome = $('h3nn').value.trim();
    if (nome.length < 3) { $('h3nerr').textContent = 'Scrivi il nome del prodotto (almeno 3 caratteri).'; $('h3nn').focus(); return; }
    const doppio = s.P.find(p => p && p.n && String(p.n.it).trim().toLowerCase() === nome.toLowerCase());
    if (doppio && !confirm('Esiste già «' + doppio.n.it + '» (#' + doppio.id + '). Crearne un altro uguale?')) return;
    const id = typeof g.nuovoIdProdotto === 'function' ? g.nuovoIdProdotto() : Math.max(+(s.CONFIG && s.CONFIG.ultimoIdProdotto) || 0, ...s.P.map(p => +p.id || 0)) + 1;
    if (s.CONFIG) s.CONFIG.ultimoIdProdotto = Math.max(+s.CONFIG.ultimoIdProdotto || 0, id);
    const c = catSel(), mx = mxLetti();
    const p = { id, cat: c.id, sub: +$('h3ns').value || 1, n: { it: nome, en: nome }, mat: $('h3nm').value, price: null, icon: '🧩', rev: 0, prod: 3, hidden: true, creato: oggi() };
    if (mx.length) p.mx = mx;
    if (tags.length) p.tags = tags.slice();
    s.P.push(p);
    try { g.markDirty(); } catch (_) {}
    g.closeModal(); avviso('Prodotto #' + id + ' creato (nascosto, in bozza)');
    if (typeof g.editProd === 'function') g.editProd(id); else render();
  };
  setTimeout(() => { const n = $('h3nn'); if (n) n.focus(); }, 0);
}

/* ---------- scheda ---------- */
const campo = (id, et, v, t = 'text', extra = '') => `<label class="h3-f"><span>${et}</span><input type="${t}" id="${id}" value="${esc(v ?? '')}" ${t === 'number' ? 'min="0" step="any"' : ''} ${extra}></label>`;
const area = (id, et, v) => `<label class="h3-f h3-larga"><span>${et}</span><textarea id="${id}">${esc(v ?? '')}</textarea></label>`;
const scelta = (id, et, v, opz) => `<label class="h3-f"><span>${et}</span><select id="${id}">${opz.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;

function editor(sku){
  const orig = sku ? STATO.catalogo.find(p => p.sku === sku) : null;
  const p = orig ? JSON.parse(JSON.stringify(orig)) : H.normalizza({ sku: '', categoria: 'xTool', materiale: 'PETG', creato: oggi() });
  const P = STATO.parametri, pr = p.produzione, r = p.ricerca || {};
  const prof = (k, n) => `<fieldset class="h3-prof"><legend>${n}</legend>${campo('h3' + k + 'ore', 'Ore di stampa', pr[k].ore, 'number')}${campo('h3' + k + 'g', 'Grammi', pr[k].grammi, 'number')}${campo('h3' + k + 'pi', 'Piatti', pr[k].piatti, 'number')}${scelta('h3' + k + 'su', 'Supporti', pr[k].supporti === true ? 'Sì' : pr[k].supporti === false ? 'No' : '—', ['—', 'Sì', 'No'])}${campo('h3' + k + 'ug', 'Ugello mm', pr[k].ugello, 'number')}${campo('h3' + k + 'la', 'Layer mm', pr[k].layer, 'number')}${campo('h3' + k + 'in', 'Infill %', pr[k].infill, 'number')}${campo('h3' + k + 'sc', 'Scarto % (vuoto = generale)', pr[k].scartoPct, 'number')}</fieldset>`;
  g.modal(`<h3>🧩 ${orig ? 'Scheda ' + esc(p.sku) : 'Nuova scheda'}</h3>
   <div class="h3-fasi">${H.STATI.map(s => `<button type="button" class="btn sm${p.stato === s.id ? ' pri' : ''}" data-h3fase="${s.id}" ${H.puoAvanzare(p, s.id) || s.id === 'ricerca' ? '' : 'disabled title="Mancano i controlli di questa fase"'}>${s.nome}</button>`).join('')}</div>
   <div id="h3blocchi" class="hint"></div>
   <details open><summary>Identità e compatibilità</summary><div class="h3-campi">
    ${campo('h3sku', 'SKU *', p.sku)}${scelta('h3cat2', 'Categoria', p.categoria, ['xTool', 'Universali'])}${scelta('h3prov', 'Provenienza', p.provenienza, H.PROVENIENZE)}
    ${campo('h3tit', 'Nome IT *', p.titolo.it)}${campo('h3titen', 'Nome EN', p.titolo.en)}${campo('h3mat', 'Materiale (PETG non è universale)', p.materiale)}
    </div><div class="h3-compat">${H.MACCHINE.map(m => `<label><input type="checkbox" data-h3comp="${m.id}" ${p.compatibilita.includes(m.id) ? 'checked' : ''}> ${esc(m.nome)}${m.verificato ? '' : ' (nome da verificare)'}</label>`).join('')}</div>
    ${p.compatibilitaTesto ? `<p class="hint">Compatibilità indicata dalla fonte: «${esc(p.compatibilitaTesto)}»${p.compatibilitaDaVerificare.length ? ' · non riconosciuto: ' + esc(p.compatibilitaDaVerificare.join(', ')) : ''}</p>` : ''}</details>
   <details open><summary>Fonte, licenza e permessi</summary><div class="h3-campi">
    ${campo('h3url', 'URL diretto del modello (https)', p.fonte.url)}${campo('h3aut', 'Autore', p.fonte.autore)}${campo('h3dl', 'Download', p.fonte.download, 'number')}
    ${campo('h3lic2', 'Licenza (testo esatto)', p.fonte.licenza)}${campo('h3ver', 'Verificato il (AAAA-MM-GG)', p.fonte.verificatoIl, 'date')}${scelta('h3ven', 'Vendita di oggetti stampati', p.fonte.venditaFisica, H.DIRITTI)}
    ${scelta('h3mod', 'Modifica del modello', p.fonte.modifica, H.DIRITTI)}${campo('h3attr', 'Attribuzione richiesta', p.fonte.attribuzione)}${area('h3prova', 'Prova dei permessi (link, email dell\'autore, testo licenza)', p.fonte.provaPermessi)}
    ${scelta('h3etsy', 'Idoneità Etsy', p.etsy.stato, ['Da verificare', 'Approvata', 'Non idonea'])}<label class="h3-f"><span>Design originale INGLY</span><input type="checkbox" id="h3orig" ${p.etsy.designOriginale ? 'checked' : ''}></label>${scelta('h3fdir', 'Diritti sulle foto', p.etsy.fotoDiritti, ['Da verificare', 'Autorizzati'])}
    </div>${r.candidati && r.candidati.length ? `<p class="hint">Ricerca MakerWorld del ${esc(r.data || '')}: ${esc(r.esito || '')}</p><ul class="h3-cand">${r.candidati.map(x => `<li><a href="${esc(H.urlSicuro(x.url))}" target="_blank" rel="noopener noreferrer">${esc(x.titolo)}</a> · ${esc(x.autore || '?')} · <b>${esc(x.licenza || '?')}</b> · ${esc(x.download ?? '?')} download</li>`).join('')}</ul>` : ''}</details>
   <details><summary>Testi e SEO</summary><div class="h3-campi">${area('h3dit', 'Descrizione IT', p.descrizione.it)}${area('h3den', 'Descrizione EN', p.descrizione.en)}
    ${campo('h3seot', 'Titolo SEO', p.seo.titolo)}${campo('h3seod', 'Meta description', p.seo.descrizione)}${campo('h3kw', 'Parole chiave (virgola)', p.seo.keywords.join(', '))}</div></details>
   <details><summary>Dati tecnici</summary><div class="h3-campi">${campo('h3x', 'Larghezza X mm', p.misure.x, 'number')}${campo('h3y', 'Profondità Y mm', p.misure.y, 'number')}${campo('h3z', 'Altezza Z mm', p.misure.z, 'number')}
    ${campo('h3comp', 'Componenti (viti, magneti…)', p.componenti)}${campo('h3mont', 'Montaggio', p.montaggio)}${campo('h3var', 'Varianti (virgola)', p.varianti.join(', '))}
    ${campo('h3stl', 'File STL autorizzato (percorso o link)', p.file.stl)}${campo('h33mf', 'File 3MF', p.file['3mf'])}${campo('h3step', 'File STEP', p.file.step)}</div></details>
   <details open><summary>Produzione e Smart Quoter</summary><div class="h3-profili">${prof('p2s', 'Bambu P2S')}${prof('a1', 'Bambu A1')}</div><div class="h3-campi">
    ${campo('h3lav', 'Minuti di lavoro (finitura, montaggio, imballo)', pr.minutiLavoro, 'number')}${campo('h3pack', 'Packaging €', pr.packaging, 'number')}${campo('h3licc', 'Licenza € per pezzo', pr.licenzaCosto, 'number')}
    ${campo('h3compc', 'Componenti €', pr.componentiCosto, 'number')}${campo('h3proff', 'Fonte dei tempi/grammi', pr.profiloFonte)}<label class="h3-f"><span>Slicing verificato da INGLY</span><input type="checkbox" id="h3slic" ${pr.slicingVerificato ? 'checked' : ''}></label>
    ${campo('h3qty', 'Quantità per il preventivo', 1, 'number', 'min="1" step="1"')}${campo('h3man', 'Prezzo manuale lordo € (vuoto = suggerito)', p.prezzoManuale, 'number')}</div>
    <div id="h3calcolo" class="h3-calcolo" aria-live="polite"></div></details>
   <details><summary>Controllo qualità e foto proprie</summary><div class="h3-campi">${scelta('h3qc', 'Prototipo', p.qc.prototipo, ['Da fare', 'Fallito', 'Approvato'])}${area('h3qcn', 'Note QC e sicurezza', p.qc.note)}</div>
    <p class="hint">Solo foto <b>tue</b> del prodotto reale (JPEG, PNG, WebP). Le immagini di riferimento di terzi restano link e non vanno mai in vendita.</p>
    <input type="file" id="h3foto" multiple accept="image/jpeg,image/png,image/webp"><div id="h3fotolista" class="h3-foto"></div>
    ${p.immaginiRiferimento.length ? `<p class="hint">Riferimenti: ${p.immaginiRiferimento.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">immagine ${i + 1}</a>`).join(' · ')}</p>` : ''}</details>
   <div class="h3-campi"><label class="h3-f"><span><input type="checkbox" id="h3insel" ${p.selezione ? 'checked' : ''}> ★ Nella selezione dello shop (pochi prodotti, i più richiesti)</span></label>
    ${p.domanda ? `<p class="hint">Domanda: ${esc(p.domanda.download)} download, ${esc(p.domanda.stampe ?? 0)} stampe, ${esc(p.domanda.like ?? 0)} «mi piace» (${esc(p.domanda.base || '')}, ${esc(p.domanda.fonte || '')}, ${esc(p.domanda.data || '')})${p.selezione && p.selezione.motivo ? ' — ' + esc(p.selezione.motivo) : ''}</p>` : '<p class="hint">Nessun dato di domanda.</p>'}</div>
   ${area('h3note', 'Note', p.note)}
   <label class="h3-f"><span><input type="checkbox" id="h3appr" ${p.approvato ? 'checked' : ''} ${H.blocchi(Object.assign({}, p, { approvato: true })).length ? 'disabled' : ''}> Approvo la scheda (possibile solo senza altri blocchi)</span></label>
   <div id="h3err" class="h3-err" hidden></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn pri" id="h3salva">✔ Salva bozza</button>${orig ? sitoBottone(orig) : ''}${orig ? '<button type="button" class="btn" id="h3dup">⧉ Duplica</button><button type="button" class="btn err" id="h3arch">Archivia (non cancella)</button><button type="button" class="btn err" id="h3elim">🗑 Elimina definitivamente</button>' : ''}<button type="button" class="btn" id="h3chiudi">Chiudi</button></div>`);
  let fotoP = p.fotoProprie.slice();
  const disegnaFoto = () => { $('h3fotolista').innerHTML = fotoP.map((s, i) => `<figure><img src="${esc(s)}" alt="Foto ${i + 1}"><button type="button" class="btn sm err" data-h3fx="${i}" aria-label="Togli foto ${i + 1}">✕</button></figure>`).join(''); $('h3fotolista').querySelectorAll('[data-h3fx]').forEach(b => b.onclick = () => { fotoP.splice(+b.dataset.h3fx, 1); disegnaFoto(); aggiorna(); }); };
  const n = id => { const v = $(id).value; return v === '' ? null : Number(v); };
  const t = id => $(id).value.trim();
  const leggiForm = () => {
    const q = JSON.parse(JSON.stringify(p));
    Object.assign(q, { sku: t('h3sku'), categoria: $('h3cat2').value, provenienza: $('h3prov').value, materiale: t('h3mat') || null, note: t('h3note') || null, prezzoManuale: n('h3man') });
    q.titolo = { it: t('h3tit'), en: t('h3titen') }; q.descrizione = { it: t('h3dit'), en: t('h3den') };
    q.seo = { titolo: t('h3seot'), descrizione: t('h3seod'), keywords: t('h3kw').split(',').map(x => x.trim()).filter(Boolean) };
    q.compatibilita = [...document.querySelectorAll('[data-h3comp]:checked')].map(x => x.dataset.h3comp);
    q.fonte = Object.assign({}, q.fonte, { url: H.urlSicuro(t('h3url')) || null, autore: t('h3aut') || null, download: n('h3dl'), licenza: t('h3lic2') || null, verificatoIl: t('h3ver') || null, venditaFisica: $('h3ven').value, modifica: $('h3mod').value, attribuzione: t('h3attr') || null, provaPermessi: t('h3prova') || null });
    q.idFonte = H.idFonte(q.fonte.url) || q.idFonte;
    q.etsy = { stato: $('h3etsy').value, designOriginale: $('h3orig').checked, fotoDiritti: $('h3fdir').value };
    q.misure = { x: n('h3x'), y: n('h3y'), z: n('h3z') };
    q.componenti = t('h3comp') || null; q.montaggio = t('h3mont') || null; q.varianti = t('h3var').split(',').map(x => x.trim()).filter(Boolean);
    q.file = { stl: t('h3stl') || null, '3mf': t('h33mf') || null, step: t('h3step') || null };
    for (const k of ['p2s', 'a1']) { const su = $('h3' + k + 'su').value; q.produzione[k] = { ore: n('h3' + k + 'ore'), grammi: n('h3' + k + 'g'), piatti: n('h3' + k + 'pi'), supporti: su === 'Sì' ? true : su === 'No' ? false : null, ugello: n('h3' + k + 'ug'), layer: n('h3' + k + 'la'), infill: n('h3' + k + 'in'), scartoPct: n('h3' + k + 'sc') }; }
    Object.assign(q.produzione, { minutiLavoro: n('h3lav'), packaging: n('h3pack'), licenzaCosto: n('h3licc'), componentiCosto: n('h3compc'), profiloFonte: t('h3proff') || null, slicingVerificato: $('h3slic').checked });
    q.qc = { prototipo: $('h3qc').value, note: t('h3qcn') || null };
    q.fotoProprie = fotoP.slice(); q.approvato = $('h3appr').checked; q.aggiornato = new Date().toISOString();
    q.selezione = $('h3insel').checked ? (p.selezione || { motivo: 'Scelta manuale', data: oggi() }) : null;
    return q;
  };
  const aggiorna = () => {
    const q = leggiForm(), c1 = H.costo(q, 'p2s', P), c2 = H.costo(q, 'a1', P), r1 = H.prezzi(c1, P), r2 = H.prezzi(c2, P), pv = H.preventivo(q, n('h3qty') || 1, P);
    $('h3calcolo').innerHTML = `<table class="tbl"><thead><tr><th></th><th>Costo</th><th>Netto</th><th>Sito (IVA incl.)</th><th>Etsy</th><th>Utile</th></tr></thead><tbody>
      <tr><th>P2S</th><td>${euro(r1 && r1.costo)}</td><td>${euro(r1 && r1.netto)}</td><td>${euro(r1 && r1.sito)}</td><td>${euro(r1 && r1.etsy)}</td><td>${euro(r1 && r1.utile)}</td></tr>
      <tr><th>A1</th><td>${euro(r2 && r2.costo)}</td><td>${euro(r2 && r2.netto)}</td><td>${euro(r2 && r2.sito)}</td><td>${euro(r2 && r2.etsy)}</td><td>${euro(r2 && r2.utile)}</td></tr></tbody></table>
      ${(() => { const st = H.stima(q, 'p2s', P) || H.stima(q, 'a1', P); return c1 === null && st ? `<p class="h3-stimabox"><b>Stima</b> (ipotesi: ${esc(st.ipotesi.join(', ') || 'nessuna')}${st.daProfiloAutore ? '; tempi e grammi dal profilo dell\'autore, non da slicing INGLY' : ''}): costo ${euro(st.costo)} · sito ${euro(st.prezzi.sito)} · Etsy ${euro(st.prezzi.etsy)}</p>` : ''; })()}
      <p class="hint">${c1 === null ? 'Costo non calcolabile: manca almeno un dato (tempi, grammi, minuti o costi extra). Un dato mancante non vale zero.' : 'Preventivo ' + (pv ? pv.quantita + ' pz: ' + euro(pv.merce) + (pv.spedizione == null ? ' + spedizione da definire' : ' + spedizione ' + euro(pv.spedizione) + ' = ' + euro(pv.totale)) : '—')} · Prezzi <b>suggeriti</b>, non definitivi.</p>`;
    const b = H.blocchi(q);
    $('h3blocchi').innerHTML = b.length ? 'Per essere pronta manca: <b>' + esc(b.join(' · ')) + '</b>' : '<b style="color:var(--ok)">Nessun blocco</b>';
  };
  $('modal').addEventListener('input', aggiorna); $('modal').addEventListener('change', aggiorna);
  $('h3foto').onchange = async () => {
    for (const f of $('h3foto').files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 15e6) { avviso('Foto non supportata: ' + f.name); continue; }
      try { fotoP.push(await riduci(f)); } catch (e) { avviso('Foto non leggibile: ' + f.name); }
    }
    $('h3foto').value = ''; disegnaFoto(); aggiorna();
  };
  $('modal').querySelectorAll('[data-h3fase]').forEach(b => b.onclick = () => { const q = leggiForm(); if (!H.puoAvanzare(q, b.dataset.h3fase) && b.dataset.h3fase !== 'ricerca') { avviso('Mancano i controlli per «' + statoNome(b.dataset.h3fase) + '»'); return; } p.stato = b.dataset.h3fase; $('modal').querySelectorAll('[data-h3fase]').forEach(x => x.classList.toggle('pri', x === b)); });
  $('h3salva').onclick = async () => {
    const q = leggiForm(); q.stato = p.stato; const err = [];
    if (!q.sku) err.push('Lo SKU è obbligatorio'); if (!q.titolo.it) err.push('Il nome italiano è obbligatorio');
    if (STATO.catalogo.some(x => x !== orig && x.sku === q.sku)) err.push('SKU già usato da un\'altra scheda');
    if (q.idFonte && STATO.catalogo.some(x => x !== orig && x.idFonte === q.idFonte)) err.push('Lo stesso modello sorgente è già in un\'altra scheda (' + q.idFonte + ')');
    if (t('h3url') && !q.fonte.url) err.push('L\'URL della fonte deve iniziare con https://');
    if (q.approvato && H.blocchi(q).length) err.push('Non si approva una scheda con blocchi');
    if (err.length) { $('h3err').hidden = false; $('h3err').innerHTML = err.map(esc).join('<br>'); return; }
    const nq = H.normalizza(q); nq.ricerca = p.ricerca; nq.archiviato = p.archiviato;
    if (orig) STATO.catalogo[STATO.catalogo.indexOf(orig)] = nq; else STATO.catalogo.push(nq);
    await salva((orig ? 'Aggiornata ' : 'Creata ') + nq.sku); g.closeModal(); avviso('Scheda salvata (bozza privata)'); render();
  };
  if ($('h3dup')) $('h3dup').onclick = async () => { const q = H.normalizza(Object.assign(leggiForm(), { sku: p.sku + '-COPIA', idFonte: '', approvato: false, stato: 'ricerca' })); q.fonte.url = null; STATO.catalogo.push(q); await salva('Duplicata ' + p.sku); g.closeModal(); editor(q.sku); };
  if ($('h3arch')) $('h3arch').onclick = async () => { if (!confirm('Archiviare «' + p.titolo.it + '»? Resta nei backup e si può ripristinare.')) return; orig.archiviato = true; orig.stato = 'ricerca'; await salva('Archiviata ' + p.sku); g.closeModal(); render(); };
  if ($('h3elim')) $('h3elim').onclick = async () => { if (!confirm('Eliminare DEFINITIVAMENTE «' + p.titolo.it + '» (' + p.sku + ') dal catalogo privato?\nNon resta neanche negli archiviati. Il sito non cambia.')) return; STATO.catalogo = STATO.catalogo.filter(x => x !== orig); await salva('Eliminata ' + p.sku); g.closeModal(); avviso('Scheda eliminata'); render(); };
  $('h3chiudi').onclick = () => g.closeModal();
  if ($('h3sito')) $('h3sito').onclick = () => mettiNelSito(leggiForm());
  disegnaFoto(); aggiorna();
}
/* ---------- dalla scheda allo Shop ----------
   Crea il prodotto NASCOSTO nella bozza del sito (S.P dell'Admin) e apre
   l'editor prodotto per le foto. Va online solo con «Pubblica» (validaBozza). */
function sito(){ try { return (typeof S !== 'undefined' && S && Array.isArray(S.P) && Array.isArray(S.CATS)) ? S : null; } catch (_) { return null; } }
function sitoBottone(p){
  const s = sito(); if (!s) return '';
  const e = H.nelSito(p, s.P);
  if (e) return `<button type="button" class="btn" id="h3sito" title="Apri il prodotto nel catalogo del sito">🛒 Nel sito: #${esc(e.id)}${e.hidden ? ' (nascosto)' : ''}</button>`;
  return `<button type="button" class="btn" id="h3sito" title="Crea il prodotto nascosto nel catalogo del sito">🛒 Metti nel sito</button>`;
}
function mettiNelSito(q){
  const s = sito(); if (!s) { avviso('Catalogo del sito non disponibile in questa pagina'); return; }
  const apri = id => { g.closeModal(); if (typeof g.editProd === 'function') g.editProd(id); };
  const r = H.perSito(q, { P: s.P, CATS: s.CATS, par: STATO.parametri, idMinimo: (s.CONFIG && +s.CONFIG.ultimoIdProdotto) || 0 });
  if (!r.ok) { if (r.esistente) apri(r.esistente); else avviso(r.motivo); return; }
  const c = s.CATS.find(x => x.id === r.prodotto.cat), sub = c && c.sub[r.prodotto.sub - 1];
  if (!confirm('Creo il prodotto #' + r.prodotto.id + ' nel catalogo del sito, NASCOSTO:\n\n«' + r.prodotto.n.it + '»\nCategoria: ' + (c ? c.n.it : r.prodotto.cat) + (sub ? ' › ' + sub.it : '') + '\nPrezzo: ' + euro(r.prodotto.price) + (r.prezzo && r.prezzo.tipo === 'stima' ? ' (stima: da confermare)' : '') + '\n\nPoi carichi le foto e lo rendi visibile; va online solo con «Pubblica».')) return;
  s.P.push(r.prodotto);
  if (s.CONFIG) s.CONFIG.ultimoIdProdotto = Math.max(+s.CONFIG.ultimoIdProdotto || 0, r.prodotto.id);
  try { g.markDirty(); } catch (_) {}
  avviso('Prodotto #' + r.prodotto.id + ' creato (nascosto, in bozza): carica le foto');
  apri(r.prodotto.id);
}
/* foto: ridotte a 1600 px in WebP, mai originali enormi nel browser */
function riduci(file){
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/webp', .85); H.fotoSicura(d) ? ok(d) : ok(c.toDataURL('image/jpeg', .85)); }; im.onerror = no; im.src = r.result; };
    r.onerror = no; r.readAsDataURL(file);
  });
}

/* ---------- Smart Quoter ---------- */
function quoter(c){
  const P = STATO.parametri;
  const f = (k, et, step = 'any') => `<label class="h3-f"><span>${et}</span><input type="number" min="0" step="${step}" data-h3par="${k}" value="${esc(P[k] ?? '')}"></label>`;
  c.innerHTML = `<div class="card"><h3>🧮 Parametri dello Smart Quoter</h3>
    <p class="hint">Valori iniziali dal mandato, tutti modificabili. <b>Margine</b> = utile sul prezzo netto (50% → prezzo = costo × 2); <b>ricarico</b> = utile sul costo (50% → prezzo = costo × 1,5). L'IVA si aggiunge dopo; la commissione Etsy si calcola sul prezzo pagato dal cliente e il fisso si conta una volta. Verifica con il commercialista fiscalità e base delle commissioni.</p>
    <div class="h3-campi">${f('kg', 'Filamento € al kg')}${f('ora', 'Macchina € all\'ora')}${f('lavoro', 'Lavoro € all\'ora')}${f('scarto', 'Scarto % (stampe fallite)')}${f('margine', 'Margine o ricarico %')}
    <label class="h3-f"><span>Modo</span><select data-h3par="modo"><option value="margine"${P.modo === 'margine' ? ' selected' : ''}>Margine sul prezzo</option><option value="ricarico"${P.modo === 'ricarico' ? ' selected' : ''}>Ricarico sul costo</option></select></label>
    ${f('iva', 'IVA %')}${f('etsyPct', 'Commissioni Etsy % (indicative)')}${f('etsyFisso', 'Etsy fisso € per vendita')}${f('spedizione', 'Spedizione € (vuoto = da definire)')}${f('ipotesiMinuti', 'Ipotesi: minuti di lavoro per pezzo (solo stime)')}${f('ipotesiPackaging', 'Ipotesi: imballo € (solo stime)')}</div>
    <p class="hint">Le <b>ipotesi</b> servono solo a mostrare una stima finché i dati veri mancano: ogni prezzo stimato porta l'etichetta «stima» e non entra nelle bozze né nell'export per INGLY OS.</p>
    <button type="button" class="btn pri" id="h3parsalva">Salva parametri</button></div>
    <div class="card"><h3>Esempio con i parametri attuali</h3><div id="h3es"></div></div>
    <div class="card"><h3>➜ INGLY OS (Smart Quoter, ordini, produzione)</h3><p class="hint">INGLY OS importa il catalogo da CSV con le colonne Nome, Descrizione, Prezzo, Costo, Categoria, SKU (Catalogo → Importa → CSV). Dopo l'import, nel Quoter scegli la risorsa «Catalogo» e il prodotto: il costo arriva già calcolato; dal preventivo nascono ordine e produzione. Si esportano solo le schede con costo calcolabile.</p>
    <button type="button" class="btn" id="h3os">⬇ Esporta per INGLY OS</button> <button type="button" class="btn" id="h3prod">⬇ Foglio di produzione (CSV)</button></div>`;
  const esempio = () => { const pp = H.parametri(leggiPar()); const q = H.normalizza({ produzione: { p2s: { ore: 2, grammi: 60 }, minutiLavoro: 10, packaging: 0.5, licenzaCosto: 0, componentiCosto: 0 } }); const r = H.prezzi(H.costo(q, 'p2s', pp), pp);
    $('h3es').innerHTML = `<p>Pezzo da 2 ore e 60 g, 10 minuti di lavoro, 0,50 € di imballo → costo <b>${euro(r.costo)}</b>, netto ${euro(r.netto)}, sito <b>${euro(r.sito)}</b>, Etsy ${euro(r.etsy)}, utile ${euro(r.utile)}.</p>`; };
  const leggiPar = () => { const o = {}; c.querySelectorAll('[data-h3par]').forEach(i => { o[i.dataset.h3par] = i.dataset.h3par === 'modo' ? i.value : (i.value === '' ? null : Number(i.value)); }); return o; };
  c.oninput = c.onchange = esempio;
  $('h3parsalva').onclick = async () => { const o = leggiPar(); if (o.modo === 'margine' && o.margine >= 100) { avviso('Il margine deve essere sotto il 100%'); return; } if (o.etsyPct >= 100) { avviso('Commissione non valida'); return; } STATO.parametri = Object.assign(H.parametri(o), { spedizione: o.spedizione }); await salva('Parametri Smart Quoter aggiornati'); avviso('Parametri salvati'); };
  $('h3os').onclick = () => { const r = H.perInglyOS(STATO.catalogo.filter(p => !p.archiviato), STATO.parametri); scarica('ingly-os-catalogo-prodotti-3d.csv', '\uFEFF' + r.testo, 'text/csv'); avviso(r.righe + ' schede esportate; ' + r.esclusi.length + ' senza costo calcolabile escluse'); };
  $('h3prod').onclick = () => scarica('produzione-prodotti-3d.csv', '\uFEFF' + H.foglioProduzione(STATO.catalogo.filter(p => !p.archiviato)), 'text/csv');
  esempio();
}

/* ---------- import / export ---------- */
function scarica(nome, testo, tipo = 'application/json'){ const a = document.createElement('a'); const u = URL.createObjectURL(new Blob([testo], { type: tipo })); a.href = u; a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
async function leggiXLSX(file){
  if (!g.XLSX) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = ok; s.onerror = () => no(new Error('Lettore Excel non disponibile')); document.head.appendChild(s); });
  const wb = g.XLSX.read(await file.arrayBuffer(), { type: 'array' });
  return g.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: null });
}
function dati(c){
  c.innerHTML = `<div class="card"><h3>⬆ Importa</h3><p class="hint">JSON (backup di questa sezione o del prototipo V5/V5.1), CSV o Excel (.xlsx). L'import <b>aggiunge</b> soltanto: SKU e modelli sorgente già presenti vengono saltati, niente viene cancellato o sovrascritto.</p>
    <input type="file" id="h3imp" accept=".json,.csv,.xlsx"><div id="h3impesito"></div></div>
    <div class="card"><h3>⬇ Esporta</h3><div style="display:flex;gap:8px;flex-wrap:wrap">
    <button type="button" class="btn pri" id="h3bk">Backup completo (JSON, foto incluse)</button><button type="button" class="btn" id="h3bsito">Bozze sito</button><button type="button" class="btn" id="h3betsy">Bozze Etsy</button></div>
    <p class="hint">Le bozze includono solo schede senza blocchi e restano non pubblicate. Il sync con Etsy e la pubblicazione automatica sono spenti.</p></div>
    <div class="card"><h3>↺ Ripristina un backup</h3><p class="hint">Sostituisce il catalogo di questo browser con quello del file. Prima ti scarico in automatico una copia di quello attuale.</p><input type="file" id="h3rip" accept=".json"></div>
    <div class="card"><h3>🧹 Svuota il catalogo privato</h3><p class="hint">Toglie da <b>questo browser</b> tutte le schede in preparazione (${STATO.catalogo.length}). Prima ti scarico in automatico un backup completo, che puoi ripristinare qui sopra. Non tocca il sito né i prodotti del catalogo del sito.</p>
    <button type="button" class="btn" id="h3svuota" ${STATO.catalogo.length ? '' : 'disabled'}>Svuota (con backup)</button></div>`;
  $('h3imp').onchange = async () => {
    const f = $('h3imp').files[0]; if (!f) return; let voci = [], par = null;
    try {
      if (/\.xlsx$/i.test(f.name)) voci = await leggiXLSX(f); else if (/\.csv$/i.test(f.name)) voci = H.leggiCSV(await f.text()); else { const d = H.leggiJSON(await f.text()); voci = d.voci; par = d.parametri; }
    } catch (e) { $('h3impesito').innerHTML = '<p class="h3-err">✖ ' + esc(e.message) + '</p>'; return; }
    const u = H.unisci(STATO.catalogo, voci);
    const nc = (u.completati || []).length, cosa = [u.aggiunti.length ? 'aggiungi ' + u.aggiunti.length + ' schede come bozze' : '', nc ? 'completa link e autore di ' + nc + ' schede' : ''].filter(Boolean).join(' e ');
    $('h3impesito').innerHTML = `<p><b>${u.aggiunti.length}</b> nuove schede · <b>${nc}</b> da completare (solo link e autore mancanti) · <b>${u.scartati.length}</b> saltate</p>${u.scartati.length ? '<details><summary>Saltate</summary><ul>' + u.scartati.slice(0, 200).map(s => '<li>' + esc(s.motivo) + '</li>').join('') + '</ul></details>' : ''}
      ${cosa ? '<button type="button" class="btn pri" id="h3impok">' + esc(cosa.charAt(0).toUpperCase() + cosa.slice(1)) + '</button>' : ''}`;
    if ($('h3impok')) $('h3impok').onclick = async () => { const prima = STATO.catalogo.length; STATO.catalogo = u.catalogo; if (par && !STATO.catalogo.length) STATO.parametri = H.parametri(par); await salva('Import ' + f.name + ': ' + (STATO.catalogo.length - prima) + ' schede nuove, ' + nc + ' completate'); avviso('Import completato'); render(); };
  };
  $('h3bk').onclick = () => scarica('ingly-prodotti-3d-backup-' + oggi() + '.json', JSON.stringify(Object.assign(H.backup(STATO.catalogo, STATO.parametri), { registro: STATO.registro })));
  $('h3bsito').onclick = () => { const b = H.bozze(STATO.catalogo, 'sito', STATO.parametri); scarica('bozze-sito-prodotti-3d.json', JSON.stringify(b, null, 1)); avviso(b.length + ' schede idonee'); };
  $('h3betsy').onclick = () => { const b = H.bozze(STATO.catalogo, 'etsy', STATO.parametri); scarica('bozze-etsy-prodotti-3d.json', JSON.stringify(b, null, 1)); avviso(b.length + ' schede idonee'); };
  $('h3svuota').onclick = async () => {
    const n = STATO.catalogo.length; if (!n) return;
    const domanda = 'Svuotare il catalogo privato di questo browser (' + n + ' schede)?\nPrima scarico il backup completo.';
    const si = typeof g.chiedi === 'function' ? await g.chiedi(domanda, { titolo: '🧹 Svuota il catalogo privato', si: 'Scarica backup e svuota' }) : confirm(domanda);
    if (!si) return;
    scarica('ingly-prodotti-3d-prima-di-svuotare-' + oggi() + '.json', JSON.stringify(Object.assign(H.backup(STATO.catalogo, STATO.parametri), { registro: STATO.registro })));
    STATO.catalogo = []; await salva('Catalogo privato svuotato (' + n + ' schede, backup scaricato)'); avviso('Catalogo privato svuotato: backup scaricato'); render();
  };
  $('h3rip').onchange = async () => {
    const f = $('h3rip').files[0]; if (!f) return;
    try { const d = H.leggiJSON(await f.text()); const u = H.unisci([], d.voci); if (!confirm('Sostituire il catalogo di questo browser con ' + u.catalogo.length + ' schede del file?')) return;
      scarica('ingly-prodotti-3d-prima-del-ripristino-' + oggi() + '.json', JSON.stringify(H.backup(STATO.catalogo, STATO.parametri)));
      STATO.catalogo = u.catalogo; if (d.parametri) STATO.parametri = H.parametri(d.parametri); await salva('Ripristino da ' + f.name); avviso('Backup ripristinato'); render(); }
    catch (e) { avviso('Backup non valido: ' + e.message); }
  };
}

/* ---------- anteprima shop (privata, senza checkout) ---------- */
function shop(c){
  const P = STATO.parametri;
  c.innerHTML = `<div class="h3-shop"><div class="h3-hero"><small>ANTEPRIMA PRIVATA · NON IN VENDITA</small><h2>Accessori 3D per il tuo laboratorio</h2><p>Dime, supporti e accessori per macchine xTool e universali, progettati e stampati da INGLY DESIGN.</p></div>
    <div class="h3-filtri"><input type="search" id="h3sq" placeholder="Cerca un accessorio" aria-label="Cerca un accessorio"><select id="h3smac" aria-label="Macchina"><option value="">Tutte le macchine</option>${H.MACCHINE.map(m => `<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select>
    <label><input type="checkbox" id="h3ssel" checked> Solo la selezione (i più richiesti)</label><label><input type="checkbox" id="h3spronte"> Solo schede pronte</label></div>
    <p class="hint">Lo shop mostra pochi prodotti, scelti per domanda (download, stampe e «mi piace» su MakerWorld): l'archivio di ricerca completo resta nel pannello.</p><div id="h3sgriglia" class="h3-griglia"></div></div>`;
  const disegna = () => {
    const q = $('h3sq').value.toLowerCase(), m = $('h3smac').value, solo = $('h3spronte').checked, sel = $('h3ssel').checked;
    const L = STATO.catalogo.filter(p => !p.archiviato && (!sel || p.selezione) && (!m || p.compatibilita.includes(m)) && (!q || (p.titolo.it + ' ' + p.titolo.en).toLowerCase().includes(q)) && (!solo || !H.blocchi(p).length));
    $('h3sgriglia').innerHTML = L.map(p => { const r = H.prezzi(H.costo(p, 'p2s', P), P);
      return `<article class="h3-scheda h3-scheda-shop">${foto(p)}<small>${esc(p.categoria)}</small><h4>${esc(p.titolo.it)}</h4><div>${chipMacchine(p)}</div>
        <p class="h3-prezzo">${prezzoShop(p)}</p><small class="hint">${H.blocchi(p).length ? 'Bozza non verificata' : 'Pronta per revisione'}</small>
        <button type="button" class="btn sm" data-h3sd="${esc(p.sku)}">Scopri</button></article>`; }).join('') || '<p class="hint">Nessun prodotto.</p>';
    $('h3sgriglia').querySelectorAll('[data-h3sd]').forEach(b => b.onclick = () => dettaglio(b.dataset.h3sd));
  };
  $('h3sq').oninput = $('h3smac').onchange = $('h3spronte').onchange = $('h3ssel').onchange = disegna; disegna();
}
function dettaglio(sku){
  const p = STATO.catalogo.find(x => x.sku === sku); if (!p) return; const P = STATO.parametri, r = H.prezzi(H.costo(p, 'p2s', P), P);
  g.modal(`<small>ANTEPRIMA PRIVATA · NON IN VENDITA</small><h3>${esc(p.titolo.it)}</h3><div class="h3-det"><div>${p.fotoProprie.length ? p.fotoProprie.map(s => `<img src="${esc(s)}" alt="${esc(p.titolo.it)}">`).join('') : '<div class="h3-vuota">Fotografie da acquisire</div>'}</div>
    <div><p class="h3-prezzo">${prezzoShop(p)}</p><p>${esc(p.descrizione.it || 'Descrizione da completare')}</p>
    <p><b>Compatibile con:</b> ${p.compatibilita.map(id => esc(H.nomeMacchina(id))).join(', ') || 'da definire'}</p><p><b>Materiale:</b> ${esc(p.materiale || 'da definire')}</p>
    <p><b>Misure:</b> ${[p.misure.x, p.misure.y, p.misure.z].map(v => v ?? '—').join(' × ')} mm</p>${p.varianti.length ? '<p><b>Varianti:</b> ' + p.varianti.map(esc).join(', ') + '</p>' : ''}
    ${p.fonte.attribuzione && p.fonte.venditaFisica === 'Autorizzata' ? `<p class="hint">Design: ${esc(p.fonte.autore || '')} — ${esc(p.fonte.licenza || '')}</p>` : ''}
    <p class="hint">Controlli mancanti: ${esc(H.blocchi(p).join(', ') || 'nessuno')}</p><button type="button" class="btn" disabled title="Anteprima: nessun acquisto">Acquisto non disponibile</button></div></div>
    <button type="button" class="btn" id="h3sdchiudi" style="margin-top:10px">Chiudi</button>`);
  $('h3sdchiudi').onclick = () => g.closeModal();
}
