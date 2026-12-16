/* =========================================================================
   PANNELLO «VETRINA AUTOMATICA» — 2026-12-16
   Decide cosa apre lo Shop: periodi dell'anno (calendario), novità,
   tendenze del momento, prodotti fissati in primo piano. Tutto finisce in
   config.json → vetrina e il sito lo applica da solo ogni giorno.
   Usa le variabili globali del pannello: S, markDirty, toast, esc,
   imgPreviewSrc, fotoProdottoMancante, editProd.
   ========================================================================= */
import * as VA from '../vetrina-auto.js';

const g = globalThis;
const $ = id => document.getElementById(id);
const esc = t => (typeof g.esc === 'function' ? g.esc(t) : String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
/* `S` è una const del pannello: non sta su globalThis, ma un modulo la vede per nome */
// eslint-disable-next-line no-undef
const STATO = () => (typeof S !== 'undefined' ? S : g.S);
const cfg = () => { const s = STATO(); s.CONFIG.vetrina = s.CONFIG.vetrina && typeof s.CONFIG.vetrina === 'object' ? s.CONFIG.vetrina : {}; return s.CONFIG.vetrina; };
const salva = (msg) => { try { g.markDirty(); } catch (_) {} if (msg) try { g.toast(msg); } catch (_) {} };
const oggiISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const gm = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
/* MM-GG ↔ GG/MM: nel pannello si scrive come in Italia */
const daGM = s => { const m = String(s || '').trim().match(/^(\d{1,2})\/(\d{1,2})$/); return m ? String(+m[2]).padStart(2, '0') + '-' + String(+m[1]).padStart(2, '0') : ''; };
const aGM = s => { const m = String(s || '').match(/^(\d{2})-(\d{2})$/); return m ? m[2] + '/' + m[1] : ''; };
let dataSim = '';

function datiSito(){
  const s = STATO();
  return { P: s.P || [], COLLEZIONI: s.COLL || { collezioni: [] } };
}
const haFoto = p => { try { return !g.fotoProdottoMancante(p); } catch (_) { return true; } };

export function render(box){
  if (!box) return;
  /* solo lettura: aprire il pannello non deve creare modifiche da pubblicare */
  const s = STATO(), v = (s.CONFIG && s.CONFIG.vetrina) || {}, I = VA.impostazioni(s.CONFIG);
  const data = dataSim ? new Date(dataSim + 'T12:00') : new Date();
  const ctx = VA.contesto(datiSito(), s.CONFIG, { data, haFoto });
  /* come lo Shop vero: solo i prodotti online (nascosti e senza foto restano fuori) */
  let vis = null; try { vis = typeof g.visibilitaProdotti === 'function' ? g.visibilitaProdotti() : null; } catch (_) { vis = null; }
  const visibili = (s.P || []).filter(p => vis && vis.get ? !!(vis.get(p.id) || {}).online : !p.hidden);
  const ordine = VA.ordina(visibili, ctx);
  const nome = id => { const p = (s.P || []).find(x => x.id === id); return p ? p.n.it : '#' + id; };
  const tutti = VA.calendario(s.CONFIG);
  const anno = data.getFullYear();

  box.innerHTML = `
  <div class="card vt-testa">
    <h3>🧭 Vetrina automatica</h3>
    <p class="hint">Lo Shop mette davanti da solo quello che serve <b>adesso</b>: i prodotti che fissi in primo piano, poi quelli del <b>periodo</b> (Natale, San Valentino, Festa della mamma, lauree, matrimoni, fine scuola…), le <b>novità</b> e le <b>tendenze</b> che scegli tu. Ogni giorno l'ordine si aggiorna con il calendario, senza pubblicare niente. Vale per l'ordine «In evidenza» dello Shop (quello predefinito) e per le tessere «Per ogni occasione».</p>
    <label class="vt-switch"><input type="checkbox" id="vtAttiva" ${I.attiva ? 'checked' : ''}> <b>Vetrina automatica attiva</b> <span class="hint">— spenta, lo Shop torna all'ordine del catalogo</span></label>
    <div class="vt-sim"><label>📅 Guarda lo Shop in un altro giorno <input type="date" id="vtData" value="${esc(dataSim || oggiISO())}"></label>
      ${dataSim ? '<button type="button" class="btn sm" id="vtOggi">↺ Torna a oggi</button>' : ''}<span class="hint">serve solo a provare: il sito usa sempre la data di oggi</span></div>
    <div class="vt-ora">${ctx.momenti.length ? ctx.momenti.map(m => `<span class="vt-chip"><b>${esc(m.icona || '')} ${esc(m.n.it)}</b> <i style="--f:${Math.round(m.intensita * 100)}%"></i> <small>${m.giorniAllaFesta > 0 ? 'fra ' + m.giorniAllaFesta + ' gg' : 'oggi'}</small></span>`).join('') : '<span class="hint">Nessun periodo speciale in questa data: decidono novità e tendenze.</span>'}</div>
  </div>

  <div class="vt-griglia">
   <div class="card">
    <h3>📌 In primo piano <span class="hint">— sempre per primi, in quest'ordine</span></h3>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><select id="vtPinAdd" style="flex:1;min-width:200px"><option value="">— aggiungi un prodotto —</option>${visibili.filter(p => !I.inPrimoPiano.includes(p.id)).map(p => `<option value="${p.id}">#${p.id} · ${esc(p.n.it)}</option>`).join('')}</select></div>
    <ol class="vt-pin">${I.inPrimoPiano.map((id, k) => `<li><span>${esc(nome(id))}</span><span class="vt-az"><button type="button" class="btn sm" data-vtmv="${k},-1" ${k === 0 ? 'disabled' : ''} aria-label="Sposta su">↑</button><button type="button" class="btn sm" data-vtmv="${k},1" ${k === I.inPrimoPiano.length - 1 ? 'disabled' : ''} aria-label="Sposta giù">↓</button><button type="button" class="btn sm err" data-vtx="${k}" aria-label="Togli">✕</button></span></li>`).join('') || '<li class="hint">Nessuno: decide il calendario.</li>'}</ol>

    <h3 style="margin-top:16px">🔥 Tendenze del momento</h3>
    <p class="hint">Parole separate da virgola. I prodotti che le contengono (nome, descrizione o parole chiave) salgono. Esempi: <i>calcio, maglia, nome, legno</i>.</p>
    <input type="text" id="vtTend" value="${esc(I.tendenze.join(', '))}" placeholder="calcio, maglia">

    <h3 style="margin-top:16px">⚖️ Quanto conta ogni cosa</h3>
    ${[['stagione', 'Periodo dell\'anno'], ['novita', 'Novità'], ['tendenze', 'Tendenze'], ['best', 'Best seller'], ['foto', 'Foto vera']].map(([k, l]) =>
      `<label class="vt-peso"><span>${l}</span><input type="range" min="0" max="6" step="0.5" data-vtpeso="${k}" value="${I.pesi[k]}"><b>${I.pesi[k]}</b></label>`).join('')}
    <label class="vt-peso"><span>Un prodotto è «novità» per</span><input type="number" id="vtGiorni" min="1" max="365" value="${I.giorniNovita}" style="width:90px"> giorni</label>
   </div>

   <div class="card">
    <h3>🗓 Calendario dei periodi</h3>
    <p class="hint">Si accendono da soli. Puoi spegnerli o cambiare le date (gg/mm). Pasqua e Festa della mamma seguono la data giusta ogni anno.</p>
    <table class="tbl vt-cal"><thead><tr><th></th><th>Periodo</th><th>Dal</th><th>Al</th><th></th></tr></thead><tbody>
    ${tutti.map(m => { const f = m.finestre(anno)[0] || []; const o = (v.momenti || {})[m.id] || {};
      return `<tr data-vtm="${esc(m.id)}"><td><input type="checkbox" data-vtatt ${m.attivo ? 'checked' : ''} aria-label="Attivo: ${esc(m.n.it)}"></td><td>${esc(m.icona || '')} ${esc(m.n.it)}${m.tuo ? ' <span class="hint">(tuo)</span>' : ''}</td>
       <td><input type="text" data-vtdal value="${esc(m.tuo ? aGM(m.dal) : (o.dal ? aGM(o.dal) : ''))}" placeholder="${f[0] ? gm(f[0]) : ''}" style="width:72px"></td>
       <td><input type="text" data-vtal value="${esc(m.tuo ? aGM(m.al) : (o.al ? aGM(o.al) : ''))}" placeholder="${f[1] ? gm(f[1]) : ''}" style="width:72px"></td>
       <td>${m.tuo ? `<button type="button" class="btn sm err" data-vtdel="${esc(m.id)}" aria-label="Togli il periodo">✕</button>` : ''}</td></tr>`; }).join('')}
    </tbody></table>
    <details class="vt-nuovo"><summary>＋ Aggiungi un periodo tuo (es. fiera, Black Friday, evento in città)</summary>
     <div class="row c2"><div><label>Nome</label><input type="text" id="vtNNome" placeholder="Black Friday"></div><div><label>Parole dei prodotti</label><input type="text" id="vtNParole" placeholder="regalo, sconto"></div></div>
     <div class="row c2"><div><label>Dal (gg/mm)</label><input type="text" id="vtNDal" placeholder="20/11"></div><div><label>Al (gg/mm)</label><input type="text" id="vtNAl" placeholder="30/11"></div></div>
     <button type="button" class="btn sm pri" id="vtNAdd">Aggiungi periodo</button>
    </details>
   </div>
  </div>

  <div class="card">
   <h3>👀 Così si apre lo Shop ${dataSim ? 'il ' + esc(dataSim.split('-').reverse().join('/')) : 'oggi'} <span class="hint">— primi 12 su ${ordine.length}</span></h3>
   ${I.attiva ? '' : '<p class="hint" style="color:var(--warn)">La vetrina automatica è spenta: lo Shop usa l\'ordine del catalogo.</p>'}
   <div class="vt-ant">${ordine.slice(0, 12).map((p, i) => { const sc = VA.punteggio(p, ctx); const pin = I.inPrimoPiano.includes(p.id);
     const foto = p.img || ('img/' + p.id + '.webp');
     return `<button type="button" class="vt-card" data-vtedit="${p.id}"><span class="vt-pos">${i + 1}</span>
       <img src="${esc(typeof g.imgPreviewSrc === 'function' ? g.imgPreviewSrc(foto) : foto)}" alt="" loading="lazy" onerror="this.style.opacity=.15">
       <b>${esc(p.n.it)}</b><span class="vt-mot">${pin ? '<i>📌 In primo piano</i>' : ''}${sc.motivi.map(m => `<i>${esc(m.etichetta)}</i>`).join('')}</span></button>`; }).join('')}</div>
  </div>`;

  /* ---- azioni ---- */
  const ridisegna = () => render(box);
  $('vtAttiva').onchange = e => { cfg().attiva = e.target.checked; salva(e.target.checked ? 'Vetrina automatica accesa (in bozza)' : 'Vetrina automatica spenta (in bozza)'); ridisegna(); };
  $('vtData').onchange = e => { dataSim = e.target.value && e.target.value !== oggiISO() ? e.target.value : ''; ridisegna(); };
  if ($('vtOggi')) $('vtOggi').onclick = () => { dataSim = ''; ridisegna(); };
  $('vtPinAdd').onchange = e => { const id = +e.target.value; if (!id) return; const l = VA.impostazioni(STATO().CONFIG).inPrimoPiano; if (!l.includes(id)) l.push(id); cfg().inPrimoPiano = l; salva('Fissato in primo piano (in bozza)'); ridisegna(); };
  box.querySelectorAll('[data-vtmv]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.vtmv.split(',').map(Number); const l = VA.impostazioni(STATO().CONFIG).inPrimoPiano; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; cfg().inPrimoPiano = l; salva(); ridisegna(); });
  box.querySelectorAll('[data-vtx]').forEach(b => b.onclick = () => { const l = VA.impostazioni(STATO().CONFIG).inPrimoPiano; l.splice(+b.dataset.vtx, 1); cfg().inPrimoPiano = l; salva('Tolto dal primo piano (in bozza)'); ridisegna(); });
  $('vtTend').onchange = e => { const t = e.target.value.split(',').map(x => x.trim()).filter(Boolean); if (t.length) cfg().tendenze = t; else delete cfg().tendenze; salva('Tendenze aggiornate (in bozza)'); ridisegna(); };
  box.querySelectorAll('[data-vtpeso]').forEach(r => { r.oninput = () => { r.nextElementSibling.textContent = r.value; }; r.onchange = () => { const v2 = cfg(); v2.pesi = Object.assign({}, v2.pesi, { [r.dataset.vtpeso]: +r.value }); salva(); ridisegna(); }; });
  $('vtGiorni').onchange = e => { const n = Math.round(+e.target.value); if (n >= 1 && n <= 365) cfg().giorniNovita = n; salva(); ridisegna(); };
  box.querySelectorAll('[data-vtm]').forEach(tr => {
    const id = tr.dataset.vtm, tuo = (v.extra || []).find(x => x.id === id);
    const scrivi = () => {
      const att = tr.querySelector('[data-vtatt]').checked, dal = daGM(tr.querySelector('[data-vtdal]').value), al = daGM(tr.querySelector('[data-vtal]').value);
      if (tuo) { tuo.attivo = att; if (dal) tuo.dal = dal; if (al) tuo.al = al; }
      else {
        const m = Object.assign({}, cfg().momenti); const o = {};
        if (!att) o.attivo = false; if (dal && al) { o.dal = dal; o.al = al; }
        if (Object.keys(o).length) m[id] = o; else delete m[id];
        if (Object.keys(m).length) cfg().momenti = m; else delete cfg().momenti;
      }
      salva(); ridisegna();
    };
    tr.querySelector('[data-vtatt]').onchange = scrivi;
    tr.querySelectorAll('[data-vtdal],[data-vtal]').forEach(i => i.onchange = () => {
      const d1 = tr.querySelector('[data-vtdal]').value.trim(), d2 = tr.querySelector('[data-vtal]').value.trim();
      if ((d1 && !daGM(d1)) || (d2 && !daGM(d2))) { try { g.toast('Scrivi la data come gg/mm, es. 15/11'); } catch (_) {} return; }
      if (!d1 && !d2) { scrivi(); return; }
      if (d1 && d2) scrivi();
    });
  });
  box.querySelectorAll('[data-vtdel]').forEach(b => b.onclick = () => { cfg().extra = (cfg().extra || []).filter(x => x.id !== b.dataset.vtdel); if (!cfg().extra.length) delete cfg().extra; salva('Periodo tolto (in bozza)'); ridisegna(); });
  $('vtNAdd').onclick = () => {
    const nome = $('vtNNome').value.trim(), parole = $('vtNParole').value.split(',').map(x => x.trim()).filter(Boolean), dal = daGM($('vtNDal').value), al = daGM($('vtNAl').value);
    if (!nome || !parole.length || !dal || !al) { try { g.toast('Servono nome, parole e date gg/mm'); } catch (_) {} return; }
    const id = 'mio-' + nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
    cfg().extra = (cfg().extra || []).filter(x => x.id !== id).concat([{ id, n: { it: nome, en: nome }, dal, al, parole }]);
    salva('Periodo «' + nome + '» aggiunto (in bozza)'); ridisegna();
  };
  box.querySelectorAll('[data-vtedit]').forEach(b => b.onclick = () => { try { g.editProd(+b.dataset.vtedit); } catch (_) {} });
}
