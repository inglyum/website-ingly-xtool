/* ============ HOME & HERO: SEZIONI DELLA HOME, VISIVE ============
   Richiesta del titolare (02/12/2026): «questa parte (Materiali, idee e
   infinite possibilità) nel pannello non ci sta: non posso modificare,
   aggiungere, eliminare nulla». Lo stesso valeva per le foto della sezione
   «INGLY DESIGN × xTool» (foto host e macchine), scritte a mano nella pagina.

   In cima a «Home & Hero»:
   1. «Materiali, idee e infinite possibilità»: accesa/spenta, titolo, testo,
      nota; i riquadri con la foto ATTUALE (⇄ sostituisci con confronto,
      📚 libreria, trascina), titolo e sottotitolo IT/EN, pagina di arrivo,
      «foto di repertorio»; aggiungi, sposta, elimina.
   2. «INGLY DESIGN × xTool»: la foto host e le foto delle macchine, con ↺ per
      tornare a quella di partenza.
   Tutto resta in bozza finché non si preme «Pubblica».

   Script classico: usa le globali dell'Admin (S, esc, markDirty, toast, modal,
   closeModal, imgPreviewSrc, LIVE, VIEW, go) e window.HOME_MOD, window.__inglyMappa. */
(function(){
  'use strict';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const it = x => (x && (x.it || x.en)) || '';
  const src = p => { if(/^https:\/\//.test(p || '')) return p; try{ return typeof imgPreviewSrc === 'function' ? imgPreviewSrc(p) : p; }catch(_){ return p; } };
  const valida = p => typeof p === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p) && !p.includes('..');
  const bozza = p => !!p && typeof MEDIA !== 'undefined' && Array.isArray(MEDIA) && MEDIA.some(m => m.path === p);
  const H = () => window.HOME_MOD;
  const PAGINE = [['shop', 'Shop'], ['materiali', 'Materiali'], ['tecnologie', 'Tecnologie'], ['stampa-3d', 'Stampa 3D'], ['personalizza', 'Personalizza'],
    ['academy', 'Corsi'], ['macchine', 'Macchine xTool'], ['demo', 'Demo gratuita'], ['business', 'Business'], ['digital', 'Digitale'],
    ['portfolio', 'Portfolio'], ['quote', 'Preventivo'], ['collezioni/natale', 'Collezione Natale']];

  /* niente modifiche fantasma: si legge quella dei dati o quella di base, la si aggancia solo scrivendo */
  function mondiLettura(){ return (S.C && S.C.MONDI) || (H() ? H().MONDI_BASE : { schede: [] }); }
  function mondiScrittura(){
    if(!S.C.MONDI) S.C.MONDI = JSON.parse(JSON.stringify(H().MONDI_BASE));
    if(!Array.isArray(S.C.MONDI.schede)) S.C.MONDI.schede = [];
    return S.C.MONDI;
  }

  function stile(){
    if(document.getElementById('hsStile')) return;
    const st = document.createElement('style'); st.id = 'hsStile';
    st.textContent = `
.hs-mondo{display:grid;grid-template-columns:200px 1fr;gap:14px;align-items:start;border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:12px;transition:border-color .2s,box-shadow .2s}
.hs-mondo.drag,.hs-carta.drag{border-color:var(--laser);box-shadow:0 0 0 3px color-mix(in srgb,var(--laser) 35%,transparent)}
.hs-foto{position:relative;display:block;width:100%;aspect-ratio:570/420;border:1px solid var(--line);border-radius:12px;overflow:hidden;padding:0;cursor:zoom-in;background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px}
.hs-foto img{width:100%;height:100%;object-fit:cover;display:block}
.hs-foto .vuota{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:12px;color:var(--mut);padding:8px}
.hs-badge{position:absolute;top:6px;left:6px;display:flex;gap:4px;flex-wrap:wrap}
.hs-badge span{font-size:10.5px;font-weight:700;padding:3px 7px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff}
.hs-badge .new{background:var(--laser);color:#10203b}.hs-badge .warn{background:#b7791f}
.hs-az{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.hs-az .btn{flex:1 1 auto;justify-content:center;padding:6px 8px;font-size:12px}
.hs-mondo h4{display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap}
.hs-check{display:flex;gap:8px;align-items:center;font-weight:500;font-size:13px}
.hs-check input{width:auto}
.hs-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin-top:10px}
.hs-carta{border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;background:var(--card2,transparent)}
.hs-carta .hs-foto{border:0;border-radius:0;aspect-ratio:4/3}
.hs-carta .corpo{padding:8px 10px 10px}
.hs-carta b{font-size:13px}.hs-carta small{display:block;font-size:11.5px;color:var(--mut)}
@media(max-width:820px){.hs-mondo{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }

  function foto(chiave, p, { badge = '', etichetta = '' } = {}){
    return `<button type="button" class="hs-foto" data-hs-zoom="${e(chiave)}" aria-label="Ingrandisci ${e(etichetta)}">${p ? `<img src="${e(src(p))}" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=.15">` : '<span class="vuota">Nessuna foto<br>Carica o trascina qui</span>'}${badge ? '<span class="hs-badge">' + badge + '</span>' : ''}</button>`;
  }

  function htmlMondi(){
    const M = mondiLettura(), schede = Array.isArray(M.schede) ? M.schede : [], on = M.attivo !== false;
    const campo = (k, l, area) => area ? `<textarea rows="2" data-hs-m="${k},${l}">${e((M[k] && M[k][l]) || '')}</textarea>` : `<input type="text" data-hs-m="${k},${l}" value="${e((M[k] && M[k][l]) || '')}">`;
    return `<div class="card" id="hsMondi"><h3>🧱 Home · «Materiali, idee e infinite possibilità» <span class="chip${on ? ' laser' : ''}">${on ? 'sul sito' : 'nascosta'}</span>
        <span class="sp"></span><button type="button" class="btn sm pri" id="hsMondoNuovo">＋ Aggiungi riquadro</button></h3>
      <p class="hint" style="line-height:1.6">I riquadri con foto della Home, subito sotto l'apertura. Per ognuno: la foto che si vede adesso (⇄ sostituisci o trascina), titolo e riga sotto in italiano e inglese, la pagina che si apre col clic. «Foto di repertorio» fa comparire sotto la nota per i clienti. Tutto resta in bozza finché non premi <b>🚀 Pubblica</b>.</p>
      <label class="hs-check" style="margin-top:6px"><input type="checkbox" id="hsMondiOn" ${on ? 'checked' : ''}> Mostra la sezione nella Home</label>
      <div class="row c2" style="margin-top:8px"><div><label>Titolo IT <span class="hint">— prima parte</span></label>${campo('titolo', 'it')}</div><div><label>Title EN</label>${campo('titolo', 'en')}</div></div>
      <div class="row c2"><div><label>Titolo IT <span class="hint">— seconda parte, in evidenza</span></label>${campo('enfasi', 'it')}</div><div><label>Title EN (highlight)</label>${campo('enfasi', 'en')}</div></div>
      <div class="row c2"><div><label>Testo IT</label>${campo('sottotitolo', 'it', true)}</div><div><label>Text EN</label>${campo('sottotitolo', 'en', true)}</div></div>
      <div class="row c2"><div><label>Nota sotto le foto IT <span class="hint">— compare solo se c'è una foto di repertorio</span></label>${campo('nota', 'it')}</div><div><label>Note EN</label>${campo('nota', 'en')}</div></div>
      ${schede.map((s, i) => {
        const p = valida(s.img) ? s.img : '';
        const badge = (bozza(p) ? '<span class="new">NUOVA · in bozza</span>' : '') + (p && s.repertorio === true ? '<span class="warn">Repertorio</span>' : '');
        const pag = PAGINE.some(x => x[0] === s.link) ? s.link : '';
        return `<div class="hs-mondo" data-hs-drop="mondo:${i}">
          <div>${foto('mondo:' + i, p, { badge, etichetta: it(s.titolo) })}
            <div class="hs-az"><button type="button" class="btn sm pri" data-hs-sost="mondo:${i}">⇄ ${p ? 'Sostituisci' : 'Carica foto'}</button><button type="button" class="btn sm" data-hs-lib="mondo:${i}" title="Libreria">📚</button></div>
            ${p ? `<label class="hs-check" style="margin-top:6px"><input type="checkbox" data-hs-rep="${i}" ${s.repertorio === true ? 'checked' : ''}> Foto di repertorio</label>` : ''}
          </div>
          <div>
            <h4>${e(it(s.titolo) || 'Riquadro ' + (i + 1))}<span class="sp" style="flex:1"></span>
              <button type="button" class="btn sm" data-hs-sposta="${i},-1" aria-label="Sposta prima">↑</button><button type="button" class="btn sm" data-hs-sposta="${i},1" aria-label="Sposta dopo">↓</button>
              <button type="button" class="btn sm err" data-hs-del="${i}" aria-label="Elimina">🗑</button></h4>
            <div class="row c2"><div><label>Titolo IT</label><input type="text" data-hs-s="${i},titolo,it" value="${e((s.titolo && s.titolo.it) || '')}"></div>
              <div><label>Title EN</label><input type="text" data-hs-s="${i},titolo,en" value="${e((s.titolo && s.titolo.en) || '')}"></div></div>
            <div class="row c2"><div><label>Riga sotto IT</label><input type="text" data-hs-s="${i},sotto,it" value="${e((s.sotto && s.sotto.it) || '')}"></div>
              <div><label>Line EN</label><input type="text" data-hs-s="${i},sotto,en" value="${e((s.sotto && s.sotto.en) || '')}"></div></div>
            <div><label>Col clic si apre</label><select data-hs-link="${i}">${PAGINE.map(([v, n]) => `<option value="${e(v)}"${v === pag ? ' selected' : ''}>${e(n)}</option>`).join('')}${pag ? '' : `<option value="${e(s.link || '')}" selected>${e(s.link || '—')}</option>`}</select></div>
          </div>
        </div>`;
      }).join('') || '<p class="hint">Nessun riquadro: aggiungine uno.</p>'}
    </div>`;
  }

  function htmlXtool(){
    const hx = window.__inglyMappa && window.__inglyMappa.stato && window.__inglyMappa.stato.hx;
    if(!hx) return '<div class="card" id="hsXtool"><h3>◇ Home · «INGLY DESIGN × xTool» · foto</h3><p class="hint">Leggo le foto della pagina…</p></div>';
    const cfg = (S.CONFIG && S.CONFIG.homeXtool) || {}, mac = cfg.macchine || {};
    const carta = (chiave, titolo, p, tua, reset) => `<article class="hs-carta" data-hs-drop="${e(chiave)}">${foto(chiave, p, { badge: (bozza(p) ? '<span class="new">NUOVA · in bozza</span>' : '') + (tua ? '' : '<span>' + (/^https:/.test(p) ? 'Ufficiale xTool' : 'Di partenza') + '</span>'), etichetta: titolo })}
      <div class="corpo"><b>${e(titolo)}</b><small>${tua ? 'Foto tua' : (/^https:/.test(p) ? 'Foto ufficiale xTool' : 'Foto di partenza')}</small>
        <div class="hs-az"><button type="button" class="btn sm pri" data-hs-sost="${e(chiave)}">⇄ ${tua ? 'Sostituisci' : 'Metti la tua'}</button><button type="button" class="btn sm" data-hs-lib="${e(chiave)}" title="Libreria">📚</button>
          ${tua ? `<button type="button" class="btn sm" data-hs-reset="${e(reset)}" title="Torna alla foto di partenza">↺</button>` : ''}</div></div></article>`;
    return `<div class="card" id="hsXtool"><h3>◇ Home · «INGLY DESIGN × xTool» · foto</h3>
      <p class="hint" style="line-height:1.6">La tua foto da host e le foto delle macchine nella sezione xTool della Home. Le foto ufficiali xTool restano finché non metti una foto tua; <b>↺</b> riporta quella di partenza.</p>
      <div class="hs-griglia">
        ${carta('hx:host', 'Foto host · Giuseppe Inglima', valida(cfg.host) ? cfg.host : hx.host.path, valida(cfg.host), 'host')}
        ${(hx.macchine || []).map(t => carta('hx:' + t.indice, t.titolo, valida(mac[t.indice]) ? mac[t.indice] : t.path, valida(mac[t.indice]), String(t.indice))).join('')}
      </div></div>`;
  }

  function render(){
    const box = document.getElementById('homeSezioni'); if(!box || typeof S === 'undefined' || !S.C) return;
    if(!H() || !window.__inglyMappa){ box.innerHTML = '<div class="card hint">Caricamento…</div>'; setTimeout(() => { if(typeof VIEW !== 'undefined' && VIEW === 'hero') render(); }, 150); return; }
    stile();
    box.innerHTML = htmlMondi() + htmlXtool();
    collega(box);
    const st = window.__inglyMappa.stato;
    if(!st.hx && !render.__carico && (render.__prove = (render.__prove || 0) + 1) <= 2){ render.__carico = true; window.__inglyMappa.caricaFisse().then(() => { render.__carico = false; if(VIEW === 'hero') ridisegna(); }); }
  }
  function ridisegna(){ if(typeof VIEW !== 'undefined' && VIEW === 'hero'){ const y = window.scrollY; render(); window.scrollTo(0, y); } }
  const apri = (chiave, azione, file) => window.__inglyMappa.apri(chiave, azione, { dopo: ridisegna, file });

  function collega(box){
    const q = (sel, fn) => box.querySelectorAll(sel).forEach(fn);
    q('[data-hs-sost]', b => b.onclick = () => apri(b.dataset.hsSost, 'sostituisci'));
    q('[data-hs-lib]', b => b.onclick = () => apri(b.dataset.hsLib, 'libreria'));
    q('[data-hs-zoom]', b => b.onclick = () => apri(b.dataset.hsZoom, 'zoom'));
    q('[data-hs-drop]', c => {
      c.addEventListener('dragover', ev => { ev.preventDefault(); c.classList.add('drag'); });
      c.addEventListener('dragleave', () => c.classList.remove('drag'));
      c.addEventListener('drop', ev => { ev.preventDefault(); c.classList.remove('drag'); const f = ev.dataTransfer.files && ev.dataTransfer.files[0]; if(f) apri(c.dataset.hsDrop, 'sostituisci', f); });
    });
    const on = document.getElementById('hsMondiOn');
    if(on) on.onchange = () => { mondiScrittura().attivo = on.checked; markDirty(); ridisegna(); toast(on.checked ? 'La sezione tornerà nella Home con Pubblica' : 'La sezione sarà nascosta con Pubblica'); };
    q('[data-hs-m]', el => el.oninput = () => { const [k, l] = el.dataset.hsM.split(','); const M = mondiScrittura(); M[k] = M[k] && typeof M[k] === 'object' ? M[k] : {}; M[k][l] = el.value; markDirty(); });
    q('[data-hs-s]', el => el.oninput = () => { const [i, k, l] = el.dataset.hsS.split(','); const s = mondiScrittura().schede[+i]; if(!s) return; s[k] = s[k] && typeof s[k] === 'object' ? s[k] : {}; s[k][l] = el.value; if(k === 'titolo') s.alt = { it: s.titolo.it || '', en: s.titolo.en || s.titolo.it || '' }; markDirty(); });
    q('[data-hs-link]', el => el.onchange = () => { const s = mondiScrittura().schede[+el.dataset.hsLink]; if(s){ s.link = el.value; markDirty(); } });
    q('[data-hs-rep]', el => el.onchange = () => { const s = mondiScrittura().schede[+el.dataset.hsRep]; if(s){ s.repertorio = el.checked; markDirty(); ridisegna(); } });
    q('[data-hs-sposta]', b => b.onclick = () => { const [i, d] = b.dataset.hsSposta.split(',').map(Number), A = mondiScrittura().schede, j = i + d; if(j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; markDirty(); ridisegna(); });
    q('[data-hs-del]', b => b.onclick = () => { const A = mondiScrittura().schede, s = A[+b.dataset.hsDel]; if(!s) return; if(!confirm('Eliminare il riquadro «' + it(s.titolo) + '» dalla Home? La foto resta nella libreria.')) return; A.splice(+b.dataset.hsDel, 1); markDirty(); ridisegna(); toast('Riquadro eliminato (in bozza)'); });
    q('[data-hs-reset]', b => b.onclick = () => {
      const cfg = S.CONFIG.homeXtool; if(!cfg) return;
      if(b.dataset.hsReset === 'host') delete cfg.host; else if(cfg.macchine) delete cfg.macchine[b.dataset.hsReset];
      markDirty(); ridisegna(); toast('Torna la foto di partenza (in bozza)');
    });
    const nuovo = document.getElementById('hsMondoNuovo');
    if(nuovo) nuovo.onclick = () => {
      modal(`<h3>＋ Nuovo riquadro nella Home</h3>
        <div class="row c2"><div><label>Titolo IT *</label><input type="text" id="hsNIt" placeholder="es. Pelle" autocomplete="off"></div><div><label>Title EN</label><input type="text" id="hsNEn" placeholder="es. Leather" autocomplete="off"></div></div>
        <div><label>Riga sotto IT</label><input type="text" id="hsNSo" placeholder="es. Incisioni che durano"></div>
        <div><label>Col clic si apre</label><select id="hsNLi">${PAGINE.map(([v, n]) => `<option value="${e(v)}">${e(n)}</option>`).join('')}</select></div>
        <p class="hint">Poi carica la foto con «Carica foto».</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn ok" id="hsNCrea">✔ Crea</button><button type="button" class="btn" id="hsNAnn">Annulla</button></div>`);
      const t = document.getElementById('hsNIt'); t.focus();
      document.getElementById('hsNAnn').onclick = () => closeModal();
      const crea = () => {
        const nome = t.value.trim(); if(!nome){ toast('Scrivi il titolo'); return; }
        const M = mondiScrittura(), base = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'mondo';
        let id = base, k = 2; while(M.schede.some(s => s.id === id)) id = base + '-' + k++;
        const en = document.getElementById('hsNEn').value.trim() || nome;
        M.schede.push({ id, titolo: { it: nome, en }, sotto: { it: document.getElementById('hsNSo').value.trim(), en: '' }, img: '', link: document.getElementById('hsNLi').value, repertorio: false, alt: { it: nome, en } });
        closeModal(); markDirty(); ridisegna(); toast('✔ Riquadro creato (in bozza): carica la foto');
        const ult = document.querySelectorAll('#hsMondi .hs-mondo'); if(ult.length) ult[ult.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      document.getElementById('hsNCrea').onclick = crea;
      t.onkeydown = ev => { if(ev.key === 'Enter') crea(); };
    };
  }

  function aggancia(){
    if(typeof window.go !== 'function'){ setTimeout(aggancia, 60); return; }
    if(window.__homeSezHooked) return;
    window.__homeSezHooked = true;
    const orig = window.go;
    window.go = function(v){ const r = orig.apply(this, arguments); if(v === 'hero') render(); return r; };
    if(typeof VIEW !== 'undefined' && VIEW === 'hero') render();
  }
  window.__inglyHomeSezioni = { render };
  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', aggancia); else aggancia();
})();
