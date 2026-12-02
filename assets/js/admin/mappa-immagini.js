/* ============ PANNELLO «IMMAGINI DEL SITO» ============
   Richiesta del titolare (01/12/2026): un pannello di controllo dove VEDO
   ogni immagine che c'è adesso nel sito, nel suo posto, e la cambio da lì:
   intuitivo, visivo, veloce.

   - Ogni posto del sito (Home, menu, prodotti, gallery, categorie, portfolio,
     materiali, macchine, file digitali, corsi, sponsor, immagini fisse) è una
     scheda con l'immagine ATTUALE.
   - «Sostituisci» (o trascina un file sulla scheda): si vede il confronto
     «Ora / Nuova» e solo dopo la conferma l'immagine va in bozza.
   - «Dalla libreria»: si sceglie una foto già caricata.
   - Niente va online da solo: tutto passa da «Pubblica», come sempre.

   Script classico come regia-panel.js: usa le globali dell'Admin (S, MEDIA,
   processImage, stageWithVariants, applicaDestinazione, markDirty, toast,
   esc, modal, closeModal, LIVE, LOADED_FROM, mediaInventory, scanRepo) e i
   dati puri di mappa-immagini-dati.js (window.MAPPA_DATI). */
(function(){
  'use strict';
  const VIEW_ID = 'mappa';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const stato = { vista: 'tutte', testo: '', aperte: new Set(['home', 'prodotti']), fisse: [], hx: null };
  /* chi ha aperto la sostituzione da un'altra sezione (es. Lab → Materiali) la ridisegna dopo */
  let DOPO = null;

  /* ---------- dati ---------- */
  const inBozza = p => !!p && (MEDIA || []).some(m => m.path === p);
  function esiste(p){
    if(!p) return false;
    if(inBozza(p)) return true;
    if(/^assets\//.test(p)) return true; /* asset del sito: sempre nel repository */
    const inv = typeof mediaInventory === 'function' ? mediaInventory() : null;
    if(!Array.isArray(inv)) return null;
    return /^img\//.test(p) ? inv.includes(p.slice(4)) : null;
  }
  function datiVivi(){
    const M = window.MAPPA_MOD || {};
    const mondi = (S.C && S.C.MONDI) || (window.HOME_MOD ? JSON.parse(JSON.stringify(window.HOME_MOD.MONDI_BASE)) : null);
    const att = (S.C && S.C.ATTIVITA) || (window.CORSI_GRUPPO_MOD ? JSON.parse(JSON.stringify(window.CORSI_GRUPPO_MOD.ATTIVITA_BASE)) : null);
    return {
      P: S.P || [], CATS: S.CATS || [], PORT: (S.C && S.C.PORT) || [], CONFIG: S.CONFIG || {},
      MAT: (S.MAT && S.MAT.materiali) || [], MAC: (S.IMGMAC && S.IMGMAC.macchine) || [],
      DIG: (S.DIGI && S.DIGI.bundle) || [], COR: (S.COR && S.COR.corsi) || [],
      SPONSORS: (S.C && S.C.SPONSORS && S.C.SPONSORS.lista) || [],
      MOSAICO_BASE: M.MOSAICO_BASE || [], IMMAGINI_MENU: M.IMMAGINI_MENU || {}, FAMIGLIE: M.FAMIGLIE || [],
      FISSE: stato.fisse, esiste,
      /* pagina Business (servizi, settori) e «Creare insieme» nella pagina Corsi (se la
         sezione non è ancora nei dati si parte da quella di base e la si aggancia solo scrivendo) */
      BIZ: (S.C && S.C.BIZ) || [], VERT: (S.C && S.C.VERTICALI) || [], ATT: att,
      ATT_ATTACCA: () => { if(S.C && !S.C.ATTIVITA) S.C.ATTIVITA = att; },
      /* Home: «Materiali, idee…» e foto della sezione xTool */
      MONDI: mondi, MONDI_ATTACCA: () => { if(S.C && !S.C.MONDI) S.C.MONDI = mondi; }, HX: stato.hx,
    };
  }
  const src = p => {
    if(!p) return '';
    if(/^https:\/\//.test(p)) return p;
    const st = (MEDIA || []).find(m => m.path === p);
    if(st) return st.url;
    const base = (typeof LOADED_FROM !== 'undefined' && LOADED_FROM === 'GitHub' && typeof LIVE === 'function') ? LIVE() : '';
    return base + p;
  };
  const sulSito = s => {
    const base = typeof LIVE === 'function' ? LIVE() : './';
    return base + (s.pagina || '');
  };

  /* le immagini scritte nella Home (logo, ritratto, foto della targa…) */
  async function caricaFisse(){
    try{
      const r = await fetch('index.html?cb=' + Date.now(), { cache: 'no-store' });
      if(r.ok){ const h = await r.text(); stato.fisse = window.MAPPA_DATI.immaginiFisse(h); if(window.HOME_MOD) stato.hx = window.HOME_MOD.fotoXtoolInPagina(h); }
    }catch(_){ stato.fisse = []; }
  }

  /* ---------- stile (solo per questo pannello) ---------- */
  function stile(){
    if(document.getElementById('mappaStile')) return;
    const st = document.createElement('style'); st.id = 'mappaStile';
    st.textContent = `
#v-mappa .mp-testa{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
#v-mappa .mp-cerca{flex:1 1 240px;min-width:0}
#v-mappa .mp-filtri{display:flex;gap:6px;flex-wrap:wrap}
#v-mappa .mp-stat{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px;font-size:13px}
#v-mappa .mp-stat b{font-size:18px;display:block}
#v-mappa .mp-zone{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
#v-mappa details.mp-zona{margin-top:14px}
#v-mappa details.mp-zona>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;font-weight:600;font-size:15px;padding:4px 0}
#v-mappa details.mp-zona>summary::-webkit-details-marker{display:none}
#v-mappa details.mp-zona>summary .n{font-weight:500;font-size:12.5px;opacity:.75}
#v-mappa .mp-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:12px;margin-top:10px}
#v-mappa .mp-carta{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card2,rgba(255,255,255,.03));display:flex;flex-direction:column;transition:border-color .2s,box-shadow .2s}
#v-mappa .mp-carta.drag{border-color:var(--laser);box-shadow:0 0 0 3px color-mix(in srgb,var(--laser) 35%,transparent)}
#v-mappa .mp-foto{position:relative;aspect-ratio:1/1;background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px;cursor:zoom-in;border:0;padding:0;display:block;width:100%}
#v-mappa .mp-foto img{width:100%;height:100%;object-fit:cover;display:block}
#v-mappa .mp-foto.contieni img{object-fit:contain;padding:10px;box-sizing:border-box}
#v-mappa .mp-vuota{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:12.5px;padding:10px;border:2px dashed color-mix(in srgb,var(--err,#e5484d) 55%,transparent);border-radius:12px;margin:8px;color:var(--mut)}
#v-mappa .mp-badge{position:absolute;top:7px;left:7px;display:flex;gap:4px;flex-wrap:wrap;max-width:calc(100% - 14px)}
#v-mappa .mp-badge span{font-size:10.5px;font-weight:700;letter-spacing:.02em;padding:3px 7px;border-radius:999px;background:rgba(0,0,0,.72);color:#fff}
#v-mappa .mp-badge .ok{background:#1f8f4e}#v-mappa .mp-badge .warn{background:#b7791f}#v-mappa .mp-badge .err{background:#c53030}#v-mappa .mp-badge .new{background:var(--laser);color:#10203b}
#v-mappa .mp-corpo{padding:9px 10px 10px;display:flex;flex-direction:column;gap:3px;flex:1}
#v-mappa .mp-titolo{font-size:13px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#v-mappa .mp-sotto{font-size:11.5px;color:var(--mut)}
#v-mappa .mp-file{font-size:10.5px;color:var(--mut);font-family:ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#v-mappa .mp-azioni{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}
#v-mappa .mp-azioni .btn{flex:1 1 auto;justify-content:center;padding:6px 8px;font-size:12px}
.mp-confronto{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
.mp-confronto figure{margin:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px}
.mp-confronto img{width:100%;aspect-ratio:1/1;object-fit:contain;display:block}
.mp-confronto figcaption{font-size:12px;font-weight:700;padding:6px 9px;background:var(--card2,rgba(0,0,0,.2))}
.mp-lib{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;max-height:56vh;overflow:auto;margin-top:10px}
.mp-lib button{border:1px solid var(--line);border-radius:10px;padding:0;overflow:hidden;background:none;cursor:pointer;text-align:left}
.mp-lib button:hover,.mp-lib button:focus-visible{border-color:var(--laser)}
.mp-lib img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}
.mp-lib span{display:block;font-size:10px;padding:3px 5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mut)}
#v-mappa .mp-cerca{padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card2,transparent);color:inherit;font:inherit}
#v-mappa .mp-zone a.btn,#v-mappa .mp-azioni a.btn{text-decoration:none}
#v-mappa .mp-gal{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
#v-mappa .mp-gal button{position:relative;width:46px;height:46px;border-radius:9px;overflow:hidden;border:1px solid var(--line);padding:0;background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/10px 10px;cursor:pointer}
#v-mappa .mp-gal button img{width:100%;height:100%;object-fit:cover;display:block}
#v-mappa .mp-gal button.new{outline:2px solid var(--laser);outline-offset:1px}
#v-mappa .mp-gal button.manca{border:2px dashed var(--err,#e5484d)}
#v-mappa .mp-video{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font-size:13px;padding:10px;color:var(--mut)}
@media(max-width:640px){#v-mappa .mp-griglia{grid-template-columns:repeat(2,minmax(0,1fr))}.mp-confronto{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }

  /* ---------- disegno ---------- */
  function badge(s){
    const b = [];
    if(inBozza(s.path)) b.push('<span class="new">NUOVA · in bozza</span>');
    if(s.stato === 'manca') b.push('<span class="err">MANCA</span>');
    if(s.indicativa) b.push('<span class="warn">Indicativa</span>');
    if(s.repertorio) b.push('<span class="warn">Repertorio</span>');
    if(s.ufficiale) b.push('<span>Ufficiale xTool</span>');
    if(s.automatica) b.push('<span>Automatica</span>');
    if(s.video) b.push('<span>Video</span>');
    if(s.nascosto) b.push('<span>Nascosto</span>');
    return b.length ? '<div class="mp-badge">' + b.join('') + '</div>' : '';
  }
  function carta(s, i){
    const vuota = !s.path || s.stato === 'manca';
    const gal = s.galleria || [];
    const contieni = s.logo || s.ufficiale || /\.svg$/i.test(s.path || '');
    const foto = s.video && !s.path
      ? `<span class="mp-video">▶ Ora qui c'è un video<br><small>${e(String(s.link || '').replace(/^https:\/\//, ''))}</small><br><small>Carica una foto per usare un'immagine</small></span>`
      : s.automatica && !s.path
      ? `<span class="mp-video">Immagine automatica<br><small>Carica una copertina per sceglierla tu</small></span>`
      : vuota
      ? `<span class="mp-vuota">${s.path ? 'File non trovato<br><small>' + e(s.path) + '</small>' : 'Nessuna immagine'}<br><small>Trascina qui una foto</small></span>`
      : `<img src="${e(src(s.path))}" alt="" loading="lazy" decoding="async" onerror="this.style.opacity=.15">`;
    const lib = s.tipo !== 'fissa';
    return `<article class="mp-carta" data-mp="${i}">
      <button type="button" class="mp-foto${contieni ? ' contieni' : ''}" data-mp-zoom="${i}" aria-label="Ingrandisci: ${e(s.titolo)}">${foto}${badge(s)}</button>
      <div class="mp-corpo">
        <div class="mp-titolo" title="${e(s.titolo)}">${e(s.titolo)}</div>
        <div class="mp-sotto">${e(s.sotto || '')}</div>
        <div class="mp-file" title="${e(s.path || '')}">${e(s.path ? s.path.replace(/^https:\/\/[^/]+\//, '↗ ') : '—')}</div>
        ${gal.length ? `<div class="mp-gal" aria-label="Gallery">${gal.map(g => `<button type="button" class="${inBozza(g.path) ? 'new' : g.stato === 'manca' ? 'manca' : ''}" data-mp-zoom="${SLOT.indexOf(g)}" title="${e(g.titolo + ' · ' + g.path)}" aria-label="${e(g.titolo)}"><img src="${e(src(g.path))}" alt="" loading="lazy" onerror="this.style.opacity=.15"></button>`).join('')}</div>` : ''}
        <div class="mp-azioni">
          ${s.modificabile ? `<button type="button" class="btn sm pri" data-mp-sost="${i}">⇄ Sostituisci</button>` : ''}
          ${lib ? `<button type="button" class="btn sm" data-mp-lib="${i}" title="Scegli una foto già caricata">📚 Libreria</button>` : ''}
          ${s.tipo === 'dest' && s.dest && s.dest.startsWith('p:') ? `<button type="button" class="btn sm" data-mp-gal="${i}" title="Aggiungi una foto alla gallery">＋ Gallery</button>` : ''}
          ${s.pagina ? `<a class="btn sm" href="${e(sulSito(s))}" target="_blank" rel="noopener" title="Apri la pagina del sito">↗ Sito</a>` : ''}
        </div>
      </div>
    </article>`;
  }

  let SLOT = [];
  function render(){
    const box = document.getElementById('v-mappa'); if(!box) return;
    if(!window.MAPPA_DATI){ box.innerHTML = '<div class="card"><p class="hint">Caricamento…</p></div>'; setTimeout(render, 150); return; }
    stile();
    const MD = window.MAPPA_DATI;
    SLOT = MD.slotDelSito(datiVivi());
    const R = MD.riepilogo(SLOT);
    /* la gallery sta DENTRO la scheda del suo prodotto */
    SLOT.forEach(x => { x.galleria = []; });
    SLOT.filter(x => x.tipo === 'galleria').forEach(g => { const m = SLOT.find(x => x.tipo === 'dest' && x.dest === 'p:' + g.prodotto); if(m) m.galleria.push(g); });
    const filtrate = MD.filtra(SLOT, { testo: stato.testo, vista: stato.vista, inBozza });
    const tieni = new Set(filtrate);
    /* una foto della gallery che passa il filtro porta con sé la scheda del prodotto */
    filtrate.filter(x => x.tipo === 'galleria').forEach(g => { const m = SLOT.find(x => x.tipo === 'dest' && x.dest === 'p:' + g.prodotto); if(m) tieni.add(m); });
    const vis = SLOT.filter(x => tieni.has(x) && x.tipo !== 'galleria');
    const nBozza = SLOT.filter(s => inBozza(s.path)).length;
    const invNoto = Array.isArray(typeof mediaInventory === 'function' ? mediaInventory() : null);
    const filtro = (id, nome) => `<button type="button" class="btn sm${stato.vista === id ? ' pri' : ''}" data-mp-vista="${id}" aria-pressed="${stato.vista === id}">${nome}</button>`;
    box.innerHTML = `<div class="card">
      <h3>🖼 Immagini del sito</h3>
      <p class="hint" style="line-height:1.6">Ogni immagine che compare sul sito, nel suo posto. <b>Sostituisci</b> (o trascina una foto sulla scheda) per vedere il confronto «Ora / Nuova»; <b>Libreria</b> per usarne una già caricata. Tutto resta in bozza finché non premi <b>Pubblica</b>.</p>
      <div class="mp-testa" style="margin-top:10px">
        <input type="search" class="mp-cerca" id="mpCerca" placeholder="Cerca: nome prodotto, categoria, file…" value="${e(stato.testo)}" aria-label="Cerca un'immagine">
        <div class="mp-filtri" role="group" aria-label="Filtra">${filtro('tutte', 'Tutte')}${filtro('manca', 'Da sistemare (' + R.manca + ')')}${filtro('indicative', 'Indicative e repertorio')}${filtro('bozza', 'Cambiate (' + nBozza + ')')}</div>
      </div>
      <div class="mp-stat"><div><b>${R.totale}</b>immagini</div><div><b style="color:var(--err)">${R.manca}</b>mancanti</div><div><b style="color:var(--warn)">${R.indicative}</b>indicative o repertorio</div><div><b style="color:var(--laser)">${nBozza}</b>cambiate, da pubblicare</div></div>
      ${invNoto ? '' : '<p class="hint" style="margin-top:8px">⚠ Non ho ancora letto la cartella delle immagini: «MANCA» non si può verificare. <button type="button" class="btn sm" id="mpScan">🔍 Leggi il repository</button></p>'}
      <div class="mp-zone">${MD.ZONE.filter(z => R.per[z.id]).map(z => `<a class="btn sm" href="#mp-z-${z.id}">${z.icona} ${e(z.titolo)} <span class="hint">${R.per[z.id].totale}${R.per[z.id].manca ? ' · ' + R.per[z.id].manca + ' ✕' : ''}</span></a>`).join('')}</div>
    </div>
    ${MD.ZONE.map(z => {
      const qui = vis.filter(s => s.zona === z.id);
      if(!qui.length) return '';
      const aperta = stato.aperte.has(z.id) || stato.testo || stato.vista !== 'tutte';
      return `<details class="card mp-zona" id="mp-z-${z.id}" data-mp-zona="${z.id}"${aperta ? ' open' : ''}>
        <summary>${z.icona} ${e(z.titolo)} <span class="n">${qui.length} · ${e(z.aiuto)}</span></summary>
        <div class="mp-griglia">${qui.map(s => carta(s, SLOT.indexOf(s))).join('')}</div>
      </details>`;
    }).join('') || '<div class="card"><p class="hint">Nessuna immagine con questi filtri.</p></div>'}`;
    collegaEventi(box);
  }

  function collegaEventi(box){
    const cerca = document.getElementById('mpCerca');
    if(cerca) cerca.oninput = () => { stato.testo = cerca.value; const pos = cerca.selectionStart; render(); const c = document.getElementById('mpCerca'); if(c){ c.focus(); try{ c.setSelectionRange(pos, pos) }catch(_){} } };
    box.querySelectorAll('[data-mp-vista]').forEach(b => b.onclick = () => { stato.vista = b.dataset.mpVista; render(); });
    const scan = document.getElementById('mpScan');
    if(scan) scan.onclick = async () => { if(typeof scanRepo === 'function'){ await scanRepo(); render(); } };
    box.querySelectorAll('details[data-mp-zona]').forEach(d => d.addEventListener('toggle', () => { d.open ? stato.aperte.add(d.dataset.mpZona) : stato.aperte.delete(d.dataset.mpZona); }));
    box.querySelectorAll('[data-mp-sost], [data-mp-gal], [data-mp-lib], [data-mp-zoom]').forEach(b => b.addEventListener('click', () => { DOPO = null; }, true));
    box.querySelectorAll('[data-mp-sost]').forEach(b => b.onclick = () => scegliFile(SLOT[+b.dataset.mpSost], 'main'));
    box.querySelectorAll('[data-mp-gal]').forEach(b => b.onclick = () => scegliFile(SLOT[+b.dataset.mpGal], 'gal'));
    box.querySelectorAll('[data-mp-lib]').forEach(b => b.onclick = () => libreria(SLOT[+b.dataset.mpLib]));
    box.querySelectorAll('[data-mp-zoom]').forEach(b => b.onclick = () => zoom(SLOT[+b.dataset.mpZoom]));
    /* trascina una foto direttamente sulla scheda */
    box.querySelectorAll('.mp-carta').forEach(c => {
      const s = SLOT[+c.dataset.mp]; if(!s || !s.modificabile) return;
      c.addEventListener('dragover', ev => { ev.preventDefault(); c.classList.add('drag'); });
      c.addEventListener('dragleave', () => c.classList.remove('drag'));
      c.addEventListener('drop', ev => { ev.preventDefault(); c.classList.remove('drag'); DOPO = null; const f = ev.dataTransfer.files && ev.dataTransfer.files[0]; if(f) prepara(s, f, 'main'); });
    });
  }

  /* ---------- sostituzione ---------- */
  function inputFile(){
    let inp = document.getElementById('mpFile');
    if(!inp){ inp = document.createElement('input'); inp.type = 'file'; inp.id = 'mpFile'; inp.accept = 'image/*,.svg'; inp.hidden = true; document.body.appendChild(inp); }
    return inp;
  }
  function scegliFile(s, ruolo){
    const inp = inputFile(); if(!s) return;
    inp.value = '';
    inp.onchange = () => { const f = inp.files && inp.files[0]; if(f) prepara(s, f, ruolo); };
    inp.click();
  }
  function destinazioneTesto(s, ruolo, ext){
    if(s.tipo === 'dest' && window.MEDIA_DEST){
      const path = window.MEDIA_DEST.percorso(s.dest, { ext, ruolo: ruolo === 'gal' ? 'gal' : 'main', galleryEsistenti: galleriaEsistente(s) });
      return { path, frase: window.MEDIA_DEST.descrizione(s.dest, Object.assign({}, typeof mdDati === 'function' ? mdDati() : {}, { ruolo: ruolo === 'gal' ? 'gal' : 'main' })) };
    }
    const path = window.MAPPA_DATI.percorsoNuovo(s, ext, (MEDIA || []).map(m => m.path));
    const frasi = { galleria: 'Sostituisce questa foto della gallery (stesso file)', fissa: 'Sostituisce il file nella pagina (stesso nome, ovunque sia usato)',
      mosaico: 'Diventa la tessera ' + ((s.indice || 0) + 1) + ' del mosaico della Home', bizhero: 'Diventa la foto grande in alto della pagina Business', biz: 'Diventa la foto di questo servizio Business', vert: 'Diventa la foto di questo settore', att: 'Diventa la foto di questo riquadro (Corsi · Creare insieme)', mondo: 'Diventa la foto di questo riquadro della Home («Materiali, idee…»)', hxhost: 'Diventa la tua foto nella sezione «INGLY DESIGN × xTool» della Home', hx: 'Diventa la foto di questa macchina nella Home (sezione xTool)', menu: 'Diventa la foto di questa voce del menu', sponsor: 'Diventa il logo di questo sponsor' };
    return { path, frase: frasi[s.tipo] || '' };
  }
  function galleriaEsistente(s){
    const p = (S.P || []).find(x => 'p:' + x.id === s.dest);
    return [...((p && p.gallery) || []), ...(MEDIA || []).map(m => m.path)];
  }
  async function prepara(s, file, ruolo){
    let proc;
    try{ proc = await processImage(file); }
    catch(err){ toast('File non accettato: ' + (err.message || err)); return; }
    if(s.tipo === 'fissa' && proc.ext !== String(s.path).split('.').pop().toLowerCase()){
      toast('Serve lo stesso formato del file attuale (' + String(s.path).split('.').pop() + ')'); return;
    }
    const nuova = URL.createObjectURL(proc.blob);
    const { path, frase } = destinazioneTesto(s, ruolo, proc.ext);
    /* lo stesso file può comparire in più posti (es. la foto di un prodotto
       anche nel mosaico della Home): cambiandolo, cambia dappertutto */
    const base = f => String(f || '').replace(/-(400|800)\.webp$/, '.webp');
    const altrove = SLOT.filter(x => x !== s && x.path && base(x.path) === base(path)).map(x => x.titolo);
    const usi = altrove.length ? altrove : ((typeof usageOf === 'function' && s.path && s.tipo === 'fissa') ? usageOf(s.path) : []);
    modal(`<h3>⇄ ${e(s.titolo)}</h3>
      <div class="mp-confronto">
        <figure><img src="${e(src(s.path))}" alt="Immagine attuale" onerror="this.style.opacity=.1"><figcaption>Ora</figcaption></figure>
        <figure><img src="${e(nuova)}" alt="Immagine nuova"><figcaption style="color:var(--ok)">Nuova · ${Math.round(proc.buf.byteLength / 1024)} KB${proc.w ? ' · ' + proc.w + '×' + proc.h : ''}</figcaption></figure>
      </div>
      <p class="hint">→ <b class="mono">${e(path)}</b> · ${e(frase)}</p>
      ${usi.length ? '<p class="hint" style="color:var(--warn)">⚠ Questo file compare anche in: <b>' + e(usi.slice(0, 6).join(', ')) + (usi.length > 6 ? ' e altri ' + (usi.length - 6) : '') + '</b>. Cambierà anche lì.</p>' : ''}
      ${s.tipo === 'fissa' ? '<p class="hint">Stesso nome di file: cambia ovunque questa immagine compare nella pagina.</p>' : ''}
      <p class="hint">Resta in bozza: la vedi con «👁 Anteprima» e va online solo con «🚀 Pubblica».</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button type="button" class="btn ok" id="mpConferma">✔ Usa la nuova immagine</button>
        <button type="button" class="btn" id="mpAnnulla">Annulla</button>
      </div>`);
    document.getElementById('mpAnnulla').onclick = () => closeModal();
    document.getElementById('mpConferma').onclick = async () => {
      const b = document.getElementById('mpConferma'); b.disabled = true; b.textContent = 'Applico…';
      try{
        await applica(s, proc, file.name, ruolo);
        closeModal(); markDirty(); aggiorna();
        toast('✔ Immagine cambiata — in bozza, pubblica quando vuoi');
      }catch(err){ b.disabled = false; b.textContent = '✔ Usa la nuova immagine'; toast('Non riuscito: ' + (err.message || err)); }
    };
  }
  async function applica(s, proc, nome, ruolo){
    if(s.tipo === 'dest'){
      const ok = await applicaDestinazione({ dest: s.dest, slot: ruolo === 'gal' ? 'gal' : 'main', proc, name: nome });
      if(!ok) throw new Error('elemento non trovato');
      return;
    }
    const path = window.MAPPA_DATI.percorsoNuovo(s, proc.ext, (MEDIA || []).map(m => m.path));
    if(proc.ext === 'webp') await stageWithVariants(path, proc); else await stageFile(path, proc);
    if(s.tipo !== 'galleria' && s.tipo !== 'fissa') window.MAPPA_DATI.collega(datiVivi(), s, path);
  }

  /* ---------- libreria ---------- */
  function libreria(s){
    if(!s) return;
    const tutte = (typeof mediaItems === 'function' ? mediaItems() : []).filter(i => !i.variant && /\.(webp|jpe?g|png|svg)$/i.test(i.path));
    const griglia = q => tutte.filter(i => !q || i.path.toLowerCase().includes(q)).slice(0, 400)
      .map(i => `<button type="button" data-mp-scegli="${e(i.path)}" title="${e(i.path)}"><img src="${e(i.src)}" alt="" loading="lazy" onerror="this.style.opacity=.15"><span>${e(i.path.replace(/^img\//, ''))}</span></button>`).join('')
      || '<p class="hint">Nessuna immagine. Premi «Leggi il repository» o carica una foto.</p>';
    modal(`<h3>📚 Scegli dalla libreria · ${e(s.titolo)}</h3>
      <input type="search" id="mpLibQ" placeholder="Cerca un file…" style="width:100%" aria-label="Cerca nella libreria">
      <div class="mp-lib" id="mpLibGrid">${griglia('')}</div>
      <div style="margin-top:10px"><button type="button" class="btn" id="mpLibChiudi">Chiudi</button></div>`);
    const lega = () => document.querySelectorAll('[data-mp-scegli]').forEach(b => b.onclick = () => {
      const p = b.dataset.mpScegli;
      try{
        const frase = window.MAPPA_DATI.collega(datiVivi(), s, p);
        closeModal(); markDirty(); aggiorna(); toast('✔ ' + frase + ' (in bozza)');
      }catch(err){ toast(err.message || String(err)); }
    });
    lega();
    document.getElementById('mpLibQ').oninput = ev => { document.getElementById('mpLibGrid').innerHTML = griglia(ev.target.value.trim().toLowerCase()); lega(); };
    document.getElementById('mpLibChiudi').onclick = () => closeModal();
  }

  /* ---------- ingrandimento ---------- */
  function zoom(s){
    if(!s) return;
    const usi = (typeof usageOf === 'function' && s.path && !/^https:/.test(s.path)) ? usageOf(s.path) : [];
    modal(`<h3>${e(s.titolo)}</h3>
      ${s.path && s.stato !== 'manca' ? `<img src="${e(src(s.path))}" alt="" style="width:100%;max-height:62vh;object-fit:contain;border-radius:12px;border:1px solid var(--line);background:repeating-conic-gradient(rgba(128,128,128,.14) 0 25%,transparent 0 50%) 0 0/16px 16px">` : '<p class="hint">Nessuna immagine in questo posto.</p>'}
      <p class="hint" style="margin-top:8px"><span class="mono">${e(s.path || '—')}</span>${usi.length ? ' · usata in: ' + e(usi.join(', ')) : ''}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        ${s.modificabile ? '<button type="button" class="btn pri" id="mpZSost">⇄ Sostituisci</button>' : ''}
        ${s.tipo !== 'fissa' ? '<button type="button" class="btn" id="mpZLib">📚 Libreria</button>' : ''}
        ${s.tipo === 'galleria' ? '<button type="button" class="btn err" id="mpZTogli">Togli dalla gallery</button>' : ''}
        ${s.pagina ? `<a class="btn" href="${e(sulSito(s))}" target="_blank" rel="noopener">↗ Vedi sul sito</a>` : ''}
        <button type="button" class="btn" id="mpZChiudi">Chiudi</button>
      </div>`);
    const b1 = document.getElementById('mpZSost'); if(b1) b1.onclick = () => { closeModal(); scegliFile(s, 'main'); };
    const b2 = document.getElementById('mpZLib'); if(b2) b2.onclick = () => { closeModal(); libreria(s); };
    const b3 = document.getElementById('mpZTogli');
    if(b3) b3.onclick = () => {
      const p = (S.P || []).find(x => x.id === s.prodotto);
      if(!p || !Array.isArray(p.gallery)) return;
      if(!confirm('Togliere questa foto dalla gallery del prodotto #' + p.id + '? Il file resta nella libreria.')) return;
      p.gallery.splice(s.indice, 1); closeModal(); markDirty(); aggiorna(); toast('Foto tolta dalla gallery (in bozza)');
    };
    document.getElementById('mpZChiudi').onclick = () => closeModal();
  }

  function aggiorna(){
    render();
    const f = DOPO; DOPO = null;
    if(typeof f === 'function') try{ f(); }catch(err){ console.error('[INGLY] dopo', err); }
  }

  /* ---------- da altre sezioni del pannello ----------
     apri('m:legno', 'sostituisci' | 'libreria' | 'zoom', { dopo, file })
     Stesso confronto «Ora / Nuova» e stessa logica della pagina «Immagini del sito». */
  async function slotPer(chiave){
    if(!window.MAPPA_DATI) throw new Error('Il pannello sta ancora caricando: riprova tra un attimo');
    if(/^hx:/.test(chiave) && !stato.hx) await caricaFisse();
    SLOT = window.MAPPA_DATI.slotDelSito(datiVivi());
    return SLOT.find(x => x.chiave === chiave) || null;
  }
  async function apri(chiave, azione, opz = {}){
    try{
      const s = await slotPer(chiave);
      if(!s) throw new Error('Posto non trovato: ' + chiave);
      stile(); /* il confronto «Ora / Nuova» e la libreria usano gli stili di questo pannello */
      DOPO = typeof opz.dopo === 'function' ? opz.dopo : null;
      if(azione === 'libreria') return libreria(s);
      if(azione === 'zoom') return zoom(s);
      if(opz.file) return prepara(s, opz.file, 'main');
      return scegliFile(s, 'main');
    }catch(err){ toast(err.message || String(err)); }
  }

  /* ---------- aggancio a go() ---------- */
  function aggancia(){
    if(typeof window.go !== 'function'){ setTimeout(aggancia, 60); return; }
    if(window.__mappaHooked) return;
    window.__mappaHooked = true;
    const orig = window.go;
    window.go = function(v){
      const r = orig.apply(this, arguments);
      if(v === VIEW_ID){ render(); if(!stato.fisse.length) caricaFisse().then(render); }
      return r;
    };
  }
  window.__inglyMappa = { render, stato, apri, caricaFisse };
  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', aggancia); else aggancia();
})();
