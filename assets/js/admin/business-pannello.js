/* ============ BUSINESS E CORSI DI GRUPPO, VISIVI ============
   Richiesta del titolare (01/12/2026): «nella pagina Business manca, nel
   pannello, la parte per modificare, aggiungere e sostituire le immagini; e
   servono riquadri per i corsi, le macchine e le attività di gruppo
   (scuole, gruppi, piccoli progetti insieme)» — questi ultimi sono CORSI:
   stanno nella pagina Corsi, non in Business.

   1. Sezione Business → 🖼 Immagini della pagina: foto grande in alto,
      servizi, settori. Ognuna con l'immagine ATTUALE; ⇄ Sostituisci (o
      trascina), 📚 Libreria, ↺ torna all'illustrazione.
   2. Materiali, macchine, corsi → «👥 Corsi di gruppo e scuole»: la sezione
      «Creare insieme» della pagina Corsi. Accesa/spenta, titolo e testo, e i
      riquadri (foto, icona, titolo, testo IT/EN): aggiungi, sostituisci la
      foto, togli, sposta, elimina.
   Confronto «Ora / Nuova» come in «Immagini del sito». Tutto resta in bozza
   finché non si preme «Pubblica».

   Script classico: usa le globali dell'Admin (S, esc, markDirty, toast, modal,
   closeModal, imgPreviewSrc, LIVE, VIEW, LABTAB, renderLab, go) e
   window.BUSINESS_MOD, window.CORSI_GRUPPO_MOD, window.__inglyMappa. */
(function(){
  'use strict';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const it = x => (x && (x.it || x.en)) || '';
  const src = p => { try{ return typeof imgPreviewSrc === 'function' ? imgPreviewSrc(p) : p; }catch(_){ return p; } };
  const sito = p => { try{ return (typeof LIVE === 'function' ? LIVE() : './') + p; }catch(_){ return p; } };
  const valida = p => typeof p === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p) && !p.includes('..');
  const bozza = p => !!p && typeof MEDIA !== 'undefined' && Array.isArray(MEDIA) && MEDIA.some(m => m.path === p);
  const M = () => window.BUSINESS_MOD;
  const G = () => window.CORSI_GRUPPO_MOD;

  /* la sezione «Creare insieme» (pagina Corsi): si legge quella dei dati o quella di base;
     la si aggancia ai dati solo quando si scrive (niente modifiche fantasma) */
  function attLettura(){ return (S.C && S.C.ATTIVITA) || (G() ? G().ATTIVITA_BASE : { schede: [] }); }
  function attScrittura(){
    if(!S.C.ATTIVITA) S.C.ATTIVITA = JSON.parse(JSON.stringify(G().ATTIVITA_BASE));
    if(!Array.isArray(S.C.ATTIVITA.schede)) S.C.ATTIVITA.schede = [];
    return S.C.ATTIVITA;
  }

  function stile(){
    if(document.getElementById('bzStile')) return;
    const st = document.createElement('style'); st.id = 'bzStile';
    st.textContent = `
.bz-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:10px}
.bz-carta{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card2,transparent);display:flex;flex-direction:column;transition:border-color .2s,box-shadow .2s}
.bz-carta.drag{border-color:var(--laser);box-shadow:0 0 0 3px color-mix(in srgb,var(--laser) 35%,transparent)}
.bz-foto{position:relative;aspect-ratio:3/2;background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px;cursor:zoom-in;border:0;padding:0;width:100%;display:block}
.bz-foto img{width:100%;height:100%;object-fit:cover;display:block}
.bz-foto.ill img{object-fit:contain;background:#0f2a2c}
.bz-foto .vuota{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:12.5px;padding:10px;border:2px dashed color-mix(in srgb,var(--warn,#b7791f) 60%,transparent);border-radius:12px;margin:8px;color:var(--mut)}
.bz-foto .vuota b{display:block;font-size:30px;margin-bottom:4px}
.bz-badge{position:absolute;top:7px;left:7px;display:flex;gap:4px;flex-wrap:wrap}
.bz-badge span{font-size:10.5px;font-weight:700;padding:3px 7px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff}
.bz-badge .new{background:var(--laser);color:#10203b}.bz-badge .warn{background:#b7791f}
.bz-corpo{padding:9px 10px 10px;display:flex;flex-direction:column;gap:4px;flex:1}
.bz-corpo b{font-size:13px;line-height:1.3}
.bz-corpo small{font-size:11.5px;color:var(--mut)}
.bz-az{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.bz-az .btn{flex:1 1 auto;justify-content:center;padding:6px 8px;font-size:12px}
.bz-hero{display:grid;grid-template-columns:minmax(240px,420px) 1fr;gap:16px;align-items:center}
.bz-hero .bz-foto{aspect-ratio:16/10;border-radius:14px;border:1px solid var(--line);overflow:hidden}
.bz-sez{margin-top:18px}
.bz-sez>h4{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:0}
.bz-att{display:grid;grid-template-columns:220px 1fr;gap:16px;align-items:start;border:1px solid var(--line);border-radius:14px;padding:12px;margin-top:12px}
.bz-att .bz-foto{aspect-ratio:4/3;border-radius:12px;border:1px solid var(--line);overflow:hidden}
.bz-att .bz-foto.vuota-g{background:linear-gradient(140deg,color-mix(in srgb,var(--laser) 22%,transparent),transparent)}
.bz-att .ic{font-size:40px;position:absolute;inset:0;display:grid;place-items:center}
.bz-att h4{display:flex;gap:8px;align-items:center;margin:0 0 6px;flex-wrap:wrap}
.bz-check{display:flex;gap:8px;align-items:center;font-weight:500;font-size:13px}
.bz-check input{width:auto}
@media(max-width:820px){.bz-hero,.bz-att{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }

  /* ---------- schede immagine ---------- */
  function riquadro(p, { icona = '', illustrazione = false, vuotaTesto = 'Nessuna foto' } = {}){
    if(p) return `<img src="${e(src(p))}" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=.15">`;
    return icona ? `<span class="ic" aria-hidden="true">${e(icona)}</span>` : `<span class="vuota"><span><b>＋</b>${e(vuotaTesto)}<br><small>Carica o trascina qui una foto</small></span></span>`;
  }
  function carta(chiave, titolo, sotto, p, { illustrazione = false, togli = '', pagina = '' } = {}){
    const badge = [bozza(p) ? '<span class="new">NUOVA · in bozza</span>' : '', illustrazione ? '<span class="warn">Illustrazione</span>' : ''].join('');
    return `<article class="bz-carta" data-bz-drop="${e(chiave)}">
      <button type="button" class="bz-foto${illustrazione ? ' ill' : ''}" data-bz-zoom="${e(chiave)}" aria-label="Ingrandisci: ${e(titolo)}">${riquadro(p)}${badge ? '<span class="bz-badge">' + badge + '</span>' : ''}</button>
      <div class="bz-corpo"><b>${e(titolo)}</b><small>${e(sotto)}</small>
        <div class="bz-az">
          <button type="button" class="btn sm pri" data-bz-sost="${e(chiave)}">⇄ ${illustrazione || !p ? 'Metti una foto' : 'Sostituisci'}</button>
          <button type="button" class="btn sm" data-bz-lib="${e(chiave)}" title="Scegli una foto già caricata">📚</button>
          ${togli ? `<button type="button" class="btn sm" data-bz-togli="${e(togli)}" title="Togli la foto: torna l'illustrazione">↺</button>` : ''}
          ${pagina ? `<a class="btn sm" href="${e(sito(pagina))}" target="_blank" rel="noopener" title="Apri la pagina del sito">↗</a>` : ''}
        </div></div>
    </article>`;
  }

  function htmlFoto(){
    const m = M(); if(!m) return '';
    const cfg = S.CONFIG || {}, BIZ = (S.C && S.C.BIZ) || [], VERT = (S.C && S.C.VERTICALI) || [];
    const heroTua = valida(cfg.bizHero), heroP = heroTua ? cfg.bizHero : m.HERO_BASE;
    return `<div class="card"><h3>🖼 Immagini della pagina Business</h3>
      <p class="hint" style="line-height:1.6">Le immagini che si vedono adesso su <a href="${e(sito('business'))}" target="_blank" rel="noopener">/business</a>. Quelle con il bollino <b>Illustrazione</b> sono disegni di partenza: mettici una foto dei tuoi lavori. <b>↺</b> riporta l'illustrazione. Tutto resta in bozza finché non premi <b>🚀 Pubblica</b>.</p>
      <div class="bz-hero" style="margin-top:10px">
        <div class="bz-carta" data-bz-drop="bizhero" style="border:0;background:none">
          <button type="button" class="bz-foto" data-bz-zoom="bizhero" aria-label="Ingrandisci la foto in alto">${riquadro(heroP)}<span class="bz-badge">${bozza(heroP) ? '<span class="new">NUOVA · in bozza</span>' : ''}${heroTua ? '' : '<span class="warn">Foto dimostrativa</span>'}</span></button>
        </div>
        <div><b>Foto grande in alto</b><p class="hint">Accanto al titolo «La tua identità. La nostra precisione.»${heroTua ? '' : ' Ora è una foto dimostrativa: con la tua sparisce anche la scritta «immagine dimostrativa».'}</p>
          <div class="bz-az">
            <button type="button" class="btn sm pri" data-bz-sost="bizhero">⇄ ${heroTua ? 'Sostituisci' : 'Metti la tua foto'}</button>
            <button type="button" class="btn sm" data-bz-lib="bizhero">📚 Libreria</button>
            ${heroTua ? '<button type="button" class="btn sm" data-bz-togli="hero">↺ Foto di partenza</button>' : ''}
          </div></div>
      </div>
      <div class="bz-sez"><h4>Servizi (${BIZ.length})</h4><div class="bz-griglia">${BIZ.map((b, i) => {
        const tua = valida(b && b[3]), ill = m.ILLUSTRAZIONI_SERVIZI[i];
        const p = tua ? b[3] : (ill ? 'assets/images/business-editorial/' + ill + '.svg' : '');
        return carta('biz:' + i, it(b && b[1]) || 'Servizio ' + (i + 1), tua ? 'Foto tua' : (ill ? 'Ora: illustrazione' : 'Senza immagine'), p, { illustrazione: !tua && !!ill, togli: tua ? 'biz:' + i : '', pagina: 'business' });
      }).join('')}</div></div>
      <div class="bz-sez"><h4>Settori (${VERT.length})</h4><div class="bz-griglia">${VERT.filter(v => v && /^[a-z0-9-]+$/.test(String(v.id || ''))).map(v => {
        const tua = valida(v.img), ill = m.ILLUSTRAZIONI_SETTORI.includes(v.id);
        const p = tua ? v.img : (ill ? 'assets/images/business-editorial/' + v.id + '.svg' : '');
        return carta('vert:' + v.id, it(v.n) || v.id, (tua ? 'Foto tua' : (ill ? 'Ora: illustrazione' : 'Senza immagine')) + (v.attivo === false ? ' · non pubblicata' : ''), p, { illustrazione: !tua && ill, togli: tua ? 'vert:' + v.id : '', pagina: 'business/' + v.id });
      }).join('')}</div></div>
    </div>`;
  }

  function htmlAttivita(){
    if(!G()) return '';
    const A = attLettura(), schede = Array.isArray(A.schede) ? A.schede : [];
    const on = A.attivo !== false;
    const campo = (k, l, testo) => testo
      ? `<textarea data-bz-att="${k},${l}" rows="3">${e((A[k] && A[k][l]) || '')}</textarea>`
      : `<input type="text" data-bz-att="${k},${l}" value="${e((A[k] && A[k][l]) || '')}">`;
    return `<div class="card" id="bzAttivita"><h3>👥 Corsi di gruppo e scuole · «Creare insieme» <span class="chip${on ? ' laser' : ''}">${on ? 'sul sito' : 'nascosta'}</span>
        <span class="sp"></span><button type="button" class="btn sm pri" id="bzAttNuova">＋ Aggiungi riquadro</button></h3>
      <p class="hint" style="line-height:1.6">La sezione «Creare insieme» della pagina <a href="${e(sito('academy'))}" target="_blank" rel="noopener">Corsi</a>: un riquadro per ogni attività (corsi di gruppo, scuole, gruppi, macchine), con la sua foto. Ogni riquadro ha il pulsante «Chiedi su WhatsApp» con il suo nome già scritto nel messaggio. Tutto resta in bozza finché non premi <b>🚀 Pubblica</b>.</p>
      <label class="bz-check" style="margin-top:8px"><input type="checkbox" id="bzAttOn" ${on ? 'checked' : ''}> Mostra la sezione sul sito</label>
      <div class="row c2" style="margin-top:8px"><div><label>Titolo IT</label>${campo('titolo', 'it')}</div><div><label>Title EN</label>${campo('titolo', 'en')}</div></div>
      <div class="row c2"><div><label>Testo IT <span class="hint">— sotto il titolo</span></label>${campo('sottotitolo', 'it', true)}</div><div><label>Text EN</label>${campo('sottotitolo', 'en', true)}</div></div>
      ${schede.map((s, i) => {
        const p = valida(s.img) ? s.img : '';
        return `<div class="bz-att" data-bz-drop="att:${i}">
          <div>
            <button type="button" class="bz-foto${p ? '' : ' vuota-g'}" data-bz-zoom="att:${i}" aria-label="Foto di ${e(it(s.titolo))}">${p ? riquadro(p) : riquadro('', { vuotaTesto: 'Nessuna foto: sul sito c\'è l\'icona' })}${bozza(p) ? '<span class="bz-badge"><span class="new">NUOVA · in bozza</span></span>' : ''}</button>
            <div class="bz-az">
              <button type="button" class="btn sm pri" data-bz-sost="att:${i}">⇄ ${p ? 'Sostituisci' : 'Carica foto'}</button>
              <button type="button" class="btn sm" data-bz-lib="att:${i}" title="Libreria">📚</button>
              ${p ? `<button type="button" class="btn sm" data-bz-togli="att:${i}" title="Togli la foto">✕</button>` : ''}
            </div>
          </div>
          <div>
            <h4><input type="text" class="emoji-in" value="${e(s.icona || '')}" data-bz-ic="${i}" aria-label="Icona" style="width:56px;text-align:center"> ${e(it(s.titolo) || 'Riquadro ' + (i + 1))}
              <span class="sp" style="flex:1"></span>
              <button type="button" class="btn sm" data-bz-sposta="${i},-1" aria-label="Sposta prima">↑</button><button type="button" class="btn sm" data-bz-sposta="${i},1" aria-label="Sposta dopo">↓</button>
              <button type="button" class="btn sm err" data-bz-del="${i}">🗑</button></h4>
            <div class="row c2"><div><label>Titolo IT</label><input type="text" data-bz-s="${i},titolo,it" value="${e((s.titolo && s.titolo.it) || '')}"></div>
              <div><label>Title EN</label><input type="text" data-bz-s="${i},titolo,en" value="${e((s.titolo && s.titolo.en) || '')}"></div></div>
            <div class="row c2"><div><label>Testo IT</label><textarea rows="2" data-bz-s="${i},testo,it">${e((s.testo && s.testo.it) || '')}</textarea></div>
              <div><label>Text EN</label><textarea rows="2" data-bz-s="${i},testo,en">${e((s.testo && s.testo.en) || '')}</textarea></div></div>
          </div>
        </div>`;
      }).join('') || '<p class="hint">Nessun riquadro: aggiungine uno.</p>'}
    </div>`;
  }

  /* ---------- disegno e azioni ---------- */
  /* Sezione Business: solo le immagini della pagina Business */
  function render(){
    const box = document.getElementById('bizFoto'); if(!box || typeof S === 'undefined' || !S.C) return;
    if(!M()){ box.innerHTML = '<div class="card hint">Caricamento…</div>'; setTimeout(() => { if(typeof VIEW !== 'undefined' && VIEW === 'biz') render(); }, 150); return; }
    stile();
    box.innerHTML = htmlFoto() + `<div class="card hint">👥 Corsi di gruppo, scuole e gruppi («Creare insieme») stanno nella pagina <b>Corsi</b>: li modifichi in <a href="#" id="bzVaiCorsi">Materiali, macchine, corsi → Corsi di gruppo e scuole</a>.</div>`;
    collega(box);
    const v = document.getElementById('bzVaiCorsi');
    if(v) v.onclick = ev => { ev.preventDefault(); try{ LABTAB = 'gruppi'; }catch(_){} go('lab'); };
  }
  /* Materiali, macchine, corsi → «Corsi di gruppo e scuole» */
  function renderAttivita(B){
    if(!B || typeof S === 'undefined' || !S.C) return;
    if(!G()){ B.innerHTML = '<div class="card hint">Caricamento…</div>'; setTimeout(() => { if(inCorsi()) renderLab(); }, 150); return; }
    stile();
    B.innerHTML = htmlAttivita();
    collega(B);
  }
  const inCorsi = () => typeof VIEW !== 'undefined' && VIEW === 'lab' && typeof LABTAB !== 'undefined' && LABTAB === 'gruppi';
  function ridisegna(){
    const y = window.scrollY;
    if(typeof VIEW !== 'undefined' && VIEW === 'biz') render();
    else if(inCorsi() && typeof renderLab === 'function') renderLab();
    window.scrollTo(0, y);
  }
  const apri = (chiave, azione, file) => {
    if(!window.__inglyMappa){ toast('Il pannello sta ancora caricando: riprova tra un attimo'); return; }
    window.__inglyMappa.apri(chiave, azione, { dopo: ridisegna, file });
  };

  function collega(box){
    const q = (sel, fn) => box.querySelectorAll(sel).forEach(fn);
    q('[data-bz-sost]', b => b.onclick = () => apri(b.dataset.bzSost, 'sostituisci'));
    q('[data-bz-lib]', b => b.onclick = () => apri(b.dataset.bzLib, 'libreria'));
    q('[data-bz-zoom]', b => b.onclick = () => apri(b.dataset.bzZoom, 'zoom'));
    q('[data-bz-drop]', c => {
      c.addEventListener('dragover', ev => { ev.preventDefault(); c.classList.add('drag'); });
      c.addEventListener('dragleave', () => c.classList.remove('drag'));
      c.addEventListener('drop', ev => { ev.preventDefault(); c.classList.remove('drag'); const f = ev.dataTransfer.files && ev.dataTransfer.files[0]; if(f) apri(c.dataset.bzDrop, 'sostituisci', f); });
    });
    q('[data-bz-togli]', b => b.onclick = () => {
      const k = b.dataset.bzTogli;
      if(k === 'hero'){ delete S.CONFIG.bizHero; }
      else if(k.startsWith('biz:')){ const r = S.C.BIZ[+k.slice(4)]; if(r) r.length = Math.min(r.length, 3); }
      else if(k.startsWith('vert:')){ const v = (S.C.VERTICALI || []).find(x => x.id === k.slice(5)); if(v) delete v.img; }
      else if(k.startsWith('att:')){ if(!confirm('Togliere la foto da questo riquadro? Sul sito tornerà l\'icona. Il file resta nella libreria.')) return; const s = attScrittura().schede[+k.slice(4)]; if(s) s.img = ''; }
      markDirty(); ridisegna(); toast('Fatto (in bozza)');
    });
    const on = document.getElementById('bzAttOn');
    if(on) on.onchange = () => { attScrittura().attivo = on.checked; markDirty(); ridisegna(); toast(on.checked ? 'La sezione tornerà sul sito con Pubblica' : 'La sezione sarà nascosta con Pubblica'); };
    q('[data-bz-att]', el => el.oninput = () => { const [k, l] = el.dataset.bzAtt.split(','); const A = attScrittura(); A[k] = A[k] && typeof A[k] === 'object' ? A[k] : {}; A[k][l] = el.value; markDirty(); });
    q('[data-bz-s]', el => el.oninput = () => { const [i, k, l] = el.dataset.bzS.split(','); const s = attScrittura().schede[+i]; if(!s) return; s[k] = s[k] && typeof s[k] === 'object' ? s[k] : {}; s[k][l] = el.value; markDirty(); });
    q('[data-bz-ic]', el => el.oninput = () => { const s = attScrittura().schede[+el.dataset.bzIc]; if(s){ s.icona = el.value.slice(0, 8); markDirty(); } });
    q('[data-bz-sposta]', b => b.onclick = () => {
      const [i, d] = b.dataset.bzSposta.split(',').map(Number), A = attScrittura().schede, j = i + d;
      if(j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; markDirty(); ridisegna();
    });
    q('[data-bz-del]', b => b.onclick = () => {
      const A = attScrittura().schede, s = A[+b.dataset.bzDel]; if(!s) return;
      if(!confirm('Eliminare il riquadro «' + it(s.titolo) + '»? La foto resta nella libreria.')) return;
      A.splice(+b.dataset.bzDel, 1); markDirty(); ridisegna(); toast('Riquadro eliminato (in bozza)');
    });
    const nuova = document.getElementById('bzAttNuova');
    if(nuova) nuova.onclick = () => {
      modal(`<h3>＋ Nuovo riquadro</h3>
        <div class="row c2"><div><label>Titolo IT *</label><input type="text" id="bzNIt" placeholder="es. Feste di compleanno creative" autocomplete="off"></div>
        <div><label>Title EN</label><input type="text" id="bzNEn" placeholder="es. Creative birthday parties" autocomplete="off"></div></div>
        <div><label>Testo IT</label><textarea id="bzNTx" rows="2" placeholder="Una frase: cosa si fa e per chi."></textarea></div>
        <p class="hint">Poi aggiungi la foto con «Carica foto».</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn ok" id="bzNCrea">✔ Crea</button><button type="button" class="btn" id="bzNAnn">Annulla</button></div>`);
      const t = document.getElementById('bzNIt'); t.focus();
      document.getElementById('bzNAnn').onclick = () => closeModal();
      const crea = () => {
        const nome = t.value.trim(); if(!nome){ toast('Scrivi il titolo'); return; }
        const A = attScrittura(), base = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'attivita';
        let id = base, k = 2; while(A.schede.some(s => s.id === id)) id = base + '-' + k++;
        A.schede.push({ id, icona: '✦', img: '', titolo: { it: nome, en: document.getElementById('bzNEn').value.trim() || nome }, testo: { it: document.getElementById('bzNTx').value.trim(), en: '' } });
        closeModal(); markDirty(); ridisegna(); toast('✔ Riquadro creato (in bozza): carica la foto');
        const ult = document.querySelectorAll('#bzAttivita .bz-att'); if(ult.length) ult[ult.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      document.getElementById('bzNCrea').onclick = crea;
      t.onkeydown = ev => { if(ev.key === 'Enter') crea(); };
    };
  }

  function aggancia(){
    if(typeof window.go !== 'function'){ setTimeout(aggancia, 60); return; }
    if(window.__bizHooked) return;
    window.__bizHooked = true;
    const orig = window.go;
    window.go = function(v){ const r = orig.apply(this, arguments); if(v === 'biz') render(); return r; };
    /* servizi aggiunti, spostati o eliminati più sotto: si ridisegnano anche le foto */
    if(typeof window.renderBiz === 'function' && !window.renderBiz.__bz){
      const rb = window.renderBiz;
      window.renderBiz = function(){ const r = rb.apply(this, arguments); try{ render(); }catch(err){ console.error('[INGLY] Business', err); } return r; };
      window.renderBiz.__bz = true;
    }
    if(typeof VIEW !== 'undefined' && VIEW === 'biz') render();
  }
  window.__inglyBusiness = { render, renderAttivita };
  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', aggancia); else aggancia();
})();
