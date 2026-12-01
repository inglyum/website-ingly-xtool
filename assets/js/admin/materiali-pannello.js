/* ============ LAB → MATERIALI, VISIVO ============
   Richiesta del titolare (01/12/2026): «la parte materiali, le immagini: nel
   pannello non le vedo, non posso modificarle, aggiungerne o toglierne».

   Prima la scheda «Materiali» aveva solo testi e prezzi: la foto che si vede
   nella pagina Materiali (m.img) non compariva. Qui ogni materiale è una scheda con:
   - la foto ATTUALE, grande: ⇄ Sostituisci (o trascina), 📚 Libreria, ✕ Togli
     (con il confronto «Ora / Nuova» della pagina «Immagini del sito»);
   - «Esempio illustrativo», testo alternativo, colori di riserva;
   - online sì/no, nome, sommario, descrizione, prezzi;
   - ＋ Aggiungi materiale, 🗑 Elimina (solo se nessun prodotto lo usa).
   Tutto resta in bozza finché non si preme «Pubblica».

   Script classico: usa le globali dell'Admin (S, esc, markDirty, toast, modal,
   closeModal, imgPreviewSrc, LIVE, renderLab, VIEW, LABTAB, labL) e i moduli
   window.MATERIALI_DATI e window.__inglyMappa. */
(function(){
  'use strict';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const L = (x, l) => (typeof labL === 'function' ? labL(x, l) : ((x && x[l]) || ''));
  const src = p => { try{ return typeof imgPreviewSrc === 'function' ? imgPreviewSrc(p) : p; }catch(_){ return p; } };
  const sito = p => { try{ return (typeof LIVE === 'function' ? LIVE() : './') + p; }catch(_){ return p; } };

  function stile(){
    if(document.getElementById('lmvStile')) return;
    const st = document.createElement('style'); st.id = 'lmvStile';
    st.textContent = `
.lmv-testa h3{margin:0 0 4px}
.lmv-stat{display:flex;gap:16px;flex-wrap:wrap;margin:10px 0 4px;font-size:13px}
.lmv-stat b{display:block;font-size:19px}
.lmv-vetrina{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;margin-top:12px}
.lmv-mini{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card2,transparent);padding:0;cursor:pointer;text-align:left;color:inherit;font:inherit;transition:border-color .2s,transform .2s}
.lmv-mini:hover,.lmv-mini:focus-visible{border-color:var(--laser);transform:translateY(-2px)}
.lmv-mini .ph{display:block;aspect-ratio:4/3;position:relative;overflow:hidden}
.lmv-mini .ph img{width:100%;height:100%;object-fit:cover;display:block}
.lmv-mini b{display:block;font-size:12.5px;padding:6px 8px 0}
.lmv-mini small{display:block;font-size:11px;padding:0 8px 7px;color:var(--mut)}
.lmv-mini.off{opacity:.55}
.lmv-swatch{position:absolute;inset:0;background:linear-gradient(135deg,var(--a),var(--b))}
.lmv-carta{scroll-margin-top:90px}
.lmv-riga{display:grid;grid-template-columns:minmax(260px,340px) 1fr;gap:20px;align-items:start}
.lmv-foto{position:relative;aspect-ratio:4/3;border-radius:14px;overflow:hidden;border:1px solid var(--line);background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px;cursor:zoom-in;transition:border-color .2s,box-shadow .2s}
.lmv-foto.drag{border-color:var(--laser);box-shadow:0 0 0 3px color-mix(in srgb,var(--laser) 35%,transparent)}
.lmv-foto img{width:100%;height:100%;object-fit:cover;display:block}
.lmv-foto .vuota{position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:#fff;font-size:12.5px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5);padding:10px}
.lmv-foto .vuota small{color:#fff;opacity:.92;font-weight:500}
.lmv-badge{position:absolute;top:8px;left:8px;display:flex;gap:4px;flex-wrap:wrap}
.lmv-badge span{font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff}
.lmv-badge .new{background:var(--laser);color:#10203b}.lmv-badge .warn{background:#b7791f}
.lmv-az{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.lmv-az .btn,.lmv-az a.btn{flex:1 1 auto;justify-content:center;text-decoration:none}
.lmv-check{display:flex;gap:8px;align-items:center;font-weight:500;margin-top:10px;font-size:13px}
.lmv-check input{width:auto}
.lmv-col{display:flex;gap:8px;align-items:center;margin-top:10px;font-size:12.5px;color:var(--mut)}
.lmv-col input[type=color]{width:38px;height:30px;padding:0;border-radius:8px;border:1px solid var(--line);background:none;cursor:pointer}
.lmv-testi h3{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0}
.lmv-testi details{margin-top:12px}
.lmv-testi details>summary{cursor:pointer;font-weight:600}
.lmv-fine{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:14px}
@media(max-width:820px){.lmv-riga{grid-template-columns:1fr}}
@media(max-width:640px){.lmv-carta{scroll-margin-top:230px}.lmv-vetrina{grid-template-columns:repeat(3,minmax(0,1fr))}}`;
    document.head.appendChild(st);
  }

  /* ---------- disegno ---------- */
  function bozza(p){ return !!p && typeof MEDIA !== 'undefined' && Array.isArray(MEDIA) && MEDIA.some(m => m.path === p); }
  function fotoDi(m){ return m.img || (Array.isArray(m.galleria) && m.galleria[0] && m.galleria[0].src) || ''; }
  function riquadro(m, grande){
    const MD = window.MATERIALI_DATI, [a, b] = MD.colori(m), p = fotoDi(m);
    return p
      ? `<img src="${e(src(p))}" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=.15">`
      : `<span class="lmv-swatch" style="--a:${e(a)};--b:${e(b)}"></span>${grande ? '<span class="vuota"><span>Nessuna foto: sul sito si vedono questi colori<br><small>Carica o trascina qui una foto</small></span></span>' : ''}`;
  }
  function carta(m, i){
    const MD = window.MATERIALI_DATI, [a, b] = MD.colori(m);
    const on = MD.online(m), n = (S.P || []).filter(p => p && !p.hidden && p.mat === m.cat).length;
    const v = m.vendita || { varianti: [] }, conPrezzo = (v.varianti || []).filter(x => x.prezzo != null).length;
    const p = fotoDi(m);
    const badge = [bozza(p) ? '<span class="new">NUOVA · in bozza</span>' : '', p && m.isDemo === true ? '<span class="warn">Esempio illustrativo</span>' : '',
      p && !m.img ? '<span>dalla galleria</span>' : ''].join('');
    return `<article class="card lmv-carta" id="lmv-${e(m.id)}">
     <div class="lmv-riga">
      <div class="lmv-media">
        <div class="lmv-foto" data-lmv-drop="m:${e(m.id)}" data-lmv-zoom="m:${e(m.id)}" role="button" tabindex="0" aria-label="Foto di ${e(L(m.n, 'it'))}: clic per ingrandire, trascina una foto per sostituirla">${riquadro(m, true)}${badge ? '<div class="lmv-badge">' + badge + '</div>' : ''}</div>
        <div class="lmv-az">
          <button type="button" class="btn sm pri" data-lmv-sost="m:${e(m.id)}">⇄ ${p ? 'Sostituisci foto' : 'Carica foto'}</button>
          <button type="button" class="btn sm" data-lmv-lib="m:${e(m.id)}" title="Scegli una foto già caricata">📚 Libreria</button>
          ${m.img ? `<button type="button" class="btn sm" data-lmv-togli="${i}" title="Togli la foto: restano i colori">✕ Togli</button>` : ''}
          ${on ? `<a class="btn sm" href="${e(sito('materiali/' + m.id))}" target="_blank" rel="noopener">↗ Sul sito</a>` : ''}
        </div>
        ${p ? `<label class="lmv-check"><input type="checkbox" data-lmv-demo="${i}" ${m.isDemo === true ? 'checked' : ''}> Scritta «Esempio illustrativo» sulla foto</label>` : ''}
        <div class="lmv-col">Colori quando non c'è la foto:
          <input type="color" value="${e(a)}" data-lmv-col="${i},0" aria-label="Primo colore">
          <input type="color" value="${e(b)}" data-lmv-col="${i},1" aria-label="Secondo colore"></div>
      </div>
      <div class="lmv-testi">
        <h3>${e(L(m.n, 'it') || m.id)}
          <span class="chip${on ? ' laser' : ''}">${e(MD.motivo(m))}</span>
          <span class="chip">${n} ${n === 1 ? 'creazione' : 'creazioni'}</span>
          <span class="sp"></span>
          <button type="button" class="btn sm" data-lmv-sposta="${i},-1" aria-label="Sposta prima">↑</button><button type="button" class="btn sm" data-lmv-sposta="${i},1" aria-label="Sposta dopo">↓</button></h3>
        <label class="lmv-check"><input type="checkbox" data-lmv-on="${i}" ${on ? 'checked' : ''}> <b>Online</b>&nbsp;nella pagina Materiali</label>
        <div class="row c2" style="margin-top:8px">
          <div><label>Nome IT</label><input type="text" value="${e(L(m.n, 'it'))}" data-lmf="${i},n,it"></div>
          <div><label>Nome EN</label><input type="text" value="${e(L(m.n, 'en'))}" data-lmf="${i},n,en"></div></div>
        <div class="row c2">
          <div><label>Sommario IT <span class="hint">— la riga sotto il nome</span></label><textarea data-lmf="${i},sommario,it">${e(L(m.sommario, 'it'))}</textarea></div>
          <div><label>Summary EN</label><textarea data-lmf="${i},sommario,en">${e(L(m.sommario, 'en'))}</textarea></div></div>
        <div class="row c2">
          <div><label>Descrizione IT</label><textarea data-lmf="${i},descrizione,it" style="min-height:110px">${e(L(m.descrizione, 'it'))}</textarea></div>
          <div><label>Description EN</label><textarea data-lmf="${i},descrizione,en" style="min-height:110px">${e(L(m.descrizione, 'en'))}</textarea></div></div>
        ${p ? `<div class="row c2">
          <div><label>Descrizione della foto IT <span class="hint">— per Google e per chi non vede</span></label><input type="text" value="${e(m.altIT || '')}" data-lmalt="${i},altIT"></div>
          <div><label>Photo description EN</label><input type="text" value="${e(m.altEN || '')}" data-lmalt="${i},altEN"></div></div>` : ''}
        <details${v.attivo ? ' open' : ''}><summary>💶 Vendita e prezzi <span class="hint">${conPrezzo}/${(v.varianti || []).length} con prezzo${v.attivo ? ' · in vendita' : ''}</span></summary>
          <label class="lmv-check"><input type="checkbox" data-lmvend="${i}" ${v.attivo ? 'checked' : ''}> Vendi questo materiale sul sito</label>
          <p class="hint">Finché una variante non ha prezzo, il sito scrive «su richiesta» e invita a chiedere.</p>
          ${(v.varianti || []).length ? `<table class="tbl" style="margin-top:8px"><thead><tr><th>Formato</th><th>Spessore</th><th>Colore</th><th style="width:110px">Prezzo €</th><th style="width:110px">Giacenza</th></tr></thead><tbody>
            ${v.varianti.map((x, j) => `<tr><td>${e(x.formato || '')}</td><td>${e(x.spessore || '')}</td><td>${e(x.colore || '')}</td>
              <td><input type="number" step="0.01" min="0" value="${x.prezzo != null ? x.prezzo : ''}" placeholder="—" data-lmp="${i},${j}"></td>
              <td><input type="number" step="1" min="0" value="${x.stock != null ? x.stock : ''}" placeholder="—" data-lms="${i},${j}"></td></tr>`).join('')}</tbody></table>`
            : '<p class="hint">Nessuna variante. Le aggiungi in «🧩 Materiali: scheda completa».</p>'}
        </details>
        <div class="lmv-fine"><button type="button" class="btn sm err" data-lmv-del="${e(m.id)}">🗑 Elimina materiale</button></div>
      </div>
     </div>
    </article>`;
  }

  function render(B){
    if(!B) return;
    if(!window.MATERIALI_DATI){ B.innerHTML = '<div class="card hint">Caricamento…</div>'; setTimeout(() => { if(typeof VIEW !== 'undefined' && VIEW === 'lab' && typeof LABTAB !== 'undefined' && LABTAB === 'mat') render(document.getElementById('labBody')); }, 150); return; }
    stile();
    const MD = window.MATERIALI_DATI, lista = (S.MAT.materiali = S.MAT.materiali || []);
    const nOn = lista.filter(MD.online).length, nFoto = lista.filter(m => fotoDi(m)).length;
    B.innerHTML = `<div class="card lmv-testa">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3>🧱 Materiali del sito</h3><span class="sp" style="flex:1"></span>
          <button type="button" class="btn pri" id="lmvNuovo">＋ Aggiungi materiale</button>
          <button type="button" class="btn" id="lmvMappa">🗺 Tutte le immagini</button></div>
        <p class="hint" style="line-height:1.6">Come nella pagina <b>Materiali</b> del sito: ogni scheda ha la foto che si vede adesso. <b>Sostituisci</b> (o trascina una foto sulla scheda) e vedi il confronto «Ora / Nuova». Tutto resta in bozza finché non premi <b>🚀 Pubblica</b>.</p>
        <div class="lmv-stat"><div><b>${nOn}</b>online</div><div><b>${lista.length - nOn}</b>non sul sito</div><div><b>${nFoto}</b>con foto</div><div><b style="color:${lista.length - nFoto ? 'var(--warn)' : 'inherit'}">${lista.length - nFoto}</b>senza foto</div></div>
        <div class="lmv-vetrina">${lista.map(m => `<button type="button" class="lmv-mini${MD.online(m) ? '' : ' off'}" data-lmv-vai="${e(m.id)}"><span class="ph">${riquadro(m, false)}</span><b>${e(L(m.n, 'it') || m.id)}</b><small>${MD.online(m) ? 'Online' : e(MD.motivo(m))}</small></button>`).join('')}</div>
      </div>` + lista.map(carta).join('');
    collega(B);
  }
  function ridisegna(){
    if(typeof VIEW !== 'undefined' && VIEW === 'lab' && typeof LABTAB !== 'undefined' && LABTAB === 'mat' && typeof renderLab === 'function'){
      const y = window.scrollY; renderLab(); window.scrollTo(0, y);
    }
  }
  const apri = (chiave, azione, file) => {
    if(!window.__inglyMappa){ toast('Il pannello sta ancora caricando: riprova tra un attimo'); return; }
    window.__inglyMappa.apri(chiave, azione, { dopo: ridisegna, file });
  };

  function collega(B){
    const MD = window.MATERIALI_DATI, A = S.MAT.materiali;
    const q = (sel, fn) => B.querySelectorAll(sel).forEach(fn);
    q('[data-lmv-vai]', b => b.onclick = () => { const c = document.getElementById('lmv-' + b.dataset.lmvVai); if(c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    q('[data-lmv-sost]', b => b.onclick = () => apri(b.dataset.lmvSost, 'sostituisci'));
    q('[data-lmv-lib]', b => b.onclick = () => apri(b.dataset.lmvLib, 'libreria'));
    q('[data-lmv-zoom]', b => { b.onclick = () => apri(b.dataset.lmvZoom, 'zoom'); b.onkeydown = ev => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); apri(b.dataset.lmvZoom, 'zoom'); } }; });
    q('[data-lmv-drop]', c => {
      c.addEventListener('dragover', ev => { ev.preventDefault(); c.classList.add('drag'); });
      c.addEventListener('dragleave', () => c.classList.remove('drag'));
      c.addEventListener('drop', ev => { ev.preventDefault(); c.classList.remove('drag'); const f = ev.dataTransfer.files && ev.dataTransfer.files[0]; if(f) apri(c.dataset.lmvDrop, 'sostituisci', f); });
    });
    q('[data-lmv-togli]', b => b.onclick = () => {
      const m = A[+b.dataset.lmvTogli]; if(!m) return;
      const gal = Array.isArray(m.galleria) && m.galleria[0] && m.galleria[0].src;
      if(!confirm('Togliere la foto di «' + L(m.n, 'it') + '»?\n' + (gal ? 'Sul sito si vedrà la prima foto della galleria.' : 'Sul sito si vedranno i colori del materiale.') + '\nIl file resta nella libreria.')) return;
      delete m.img; markDirty(); ridisegna(); toast('Foto tolta (in bozza)');
    });
    q('[data-lmv-demo]', el => el.onchange = () => { A[+el.dataset.lmvDemo].isDemo = el.checked; markDirty(); ridisegna(); });
    q('[data-lmv-col]', el => el.oninput = () => {
      const [i, k] = el.dataset.lmvCol.split(',').map(Number); const m = A[i];
      const c = MD.colori(m); c[k] = el.value; m.grad = c.join(','); markDirty();
      const sw = B.querySelectorAll('#lmv-' + CSS.escape(m.id) + ' .lmv-swatch, [data-lmv-vai="' + CSS.escape(m.id) + '"] .lmv-swatch');
      sw.forEach(s => { s.style.setProperty('--a', c[0]); s.style.setProperty('--b', c[1]); });
    });
    q('[data-lmv-on]', el => el.onchange = () => {
      const m = A[+el.dataset.lmvOn];
      m.stato = el.checked ? 'pubblicato' : (m.stato === 'bozza' ? 'bozza' : 'archiviato');
      markDirty(); ridisegna(); toast(el.checked ? '«' + L(m.n, 'it') + '» tornerà online con Pubblica' : '«' + L(m.n, 'it') + '» sarà tolto dal sito con Pubblica (non è cancellato)');
    });
    q('[data-lmf]', el => el.oninput = () => {
      const [i, campo, lang] = el.dataset.lmf.split(','); const m = A[+i];
      m[campo] = m[campo] && typeof m[campo] === 'object' ? m[campo] : {}; m[campo][lang] = el.value; markDirty();
    });
    q('[data-lmalt]', el => el.oninput = () => { const [i, k] = el.dataset.lmalt.split(','); A[+i][k] = el.value; markDirty(); });
    q('[data-lmvend]', el => el.onchange = () => { const m = A[+el.dataset.lmvend]; m.vendita = m.vendita || { varianti: [] }; m.vendita.attivo = el.checked; markDirty(); ridisegna(); });
    /* un campo svuotato torna null, non zero: «senza prezzo» non è «gratis» */
    q('[data-lmp]', el => el.oninput = () => { const [i, j] = el.dataset.lmp.split(',').map(Number); A[i].vendita.varianti[j].prezzo = el.value === '' ? null : Number(el.value); markDirty(); });
    q('[data-lms]', el => el.oninput = () => { const [i, j] = el.dataset.lms.split(',').map(Number); A[i].vendita.varianti[j].stock = el.value === '' ? null : Number(el.value); markDirty(); });
    q('[data-lmv-sposta]', b => b.onclick = () => {
      const [i, d] = b.dataset.lmvSposta.split(',').map(Number), j = i + d;
      if(j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; markDirty(); ridisegna();
    });
    q('[data-lmv-del]', b => b.onclick = () => {
      const id = b.dataset.lmvDel, m = A.find(x => x.id === id); if(!m) return;
      const u = MD.usiDi({ P: S.P, TEC: (S.TEC && S.TEC.tecnologie) || [] }, m);
      if(u.prodotti.length){
        modal(`<h3>🗑 ${e(L(m.n, 'it'))}</h3><p>Non si può eliminare: è il materiale di <b>${u.prodotti.length} prodotti</b> (#${e(u.prodotti.slice(0, 10).join(', #'))}${u.prodotti.length > 10 ? '…' : ''}).</p>
          <p class="hint">Se non vuoi più vederlo sul sito, toglilo: resta nel pannello e lo rimetti quando vuoi.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn pri" id="lmvArchivia">👁 Togli dal sito</button><button type="button" class="btn" id="lmvChiudi">Chiudi</button></div>`);
        document.getElementById('lmvChiudi').onclick = () => closeModal();
        document.getElementById('lmvArchivia').onclick = () => { m.stato = 'archiviato'; closeModal(); markDirty(); ridisegna(); toast('Tolto dal sito (in bozza)'); };
        return;
      }
      if(!confirm('Eliminare il materiale «' + L(m.n, 'it') + '»?' + (u.tecnologie.length ? '\nVerrà tolto anche da: ' + u.tecnologie.join(', ') + '.' : '') + '\nLe foto restano nella libreria. Fino a «Pubblica» puoi ancora annullare ricaricando il pannello.')) return;
      try{ MD.elimina({ MAT: A, P: S.P, TEC: (S.TEC && S.TEC.tecnologie) || [] }, id); markDirty(); ridisegna(); toast('Materiale eliminato (in bozza)'); }
      catch(err){ toast(err.message || String(err)); }
    });
    const nuovo = document.getElementById('lmvNuovo');
    if(nuovo) nuovo.onclick = () => {
      modal(`<h3>＋ Nuovo materiale</h3>
        <div class="row c2"><div><label>Nome IT *</label><input type="text" id="lmvNIt" placeholder="es. Sughero" autocomplete="off"></div>
        <div><label>Nome EN</label><input type="text" id="lmvNEn" placeholder="es. Cork" autocomplete="off"></div></div>
        <p class="hint">Nasce in bozza: aggiungi la foto e i testi, poi spunta «Online». Per collegarci i prodotti, scegli questo materiale nella loro scheda.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn ok" id="lmvCrea">✔ Crea</button><button type="button" class="btn" id="lmvAnn">Annulla</button></div>`);
      const it = document.getElementById('lmvNIt'); it.focus();
      document.getElementById('lmvAnn').onclick = () => closeModal();
      const crea = () => {
        try{
          const m = MD.nuovoMateriale(A, { it: it.value, en: document.getElementById('lmvNEn').value });
          A.push(m); closeModal(); markDirty(); ridisegna();
          const c = document.getElementById('lmv-' + m.id); if(c) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
          toast('✔ «' + m.n.it + '» creato in bozza: carica la foto');
        }catch(err){ toast(err.message || String(err)); }
      };
      document.getElementById('lmvCrea').onclick = crea;
      it.onkeydown = ev => { if(ev.key === 'Enter') crea(); };
    };
    const mp = document.getElementById('lmvMappa');
    if(mp) mp.onclick = () => { if(window.__inglyMappa) window.__inglyMappa.stato.testo = ''; go('mappa'); setTimeout(() => { const z = document.getElementById('mp-z-materiali'); if(z){ z.open = true; z.scrollIntoView({ behavior: 'smooth' }); } }, 300); };
  }

  window.__inglyMateriali = { render };
})();
