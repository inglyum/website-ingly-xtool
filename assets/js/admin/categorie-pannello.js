/* ============ CATEGORIE E MATERIALI, VISIVI ============
   Richiesta del titolare (13/12/2026): nelle categorie aggiungere e
   togliere categorie e materiali nuovi, in modo visivo e sempre in sincronia
   con il sito.

   1. Categorie dello Shop, a schede con la copertina: prodotti online /
      totali, «Nello Shop» sì/no, ⇄ foto, ✎ modifica (nomi, sottocategorie,
      icona: la scheda di sempre), ↑↓, 🗑 elimina (spostando i prodotti).
      ＋ Nuova categoria.
   2. Materiali dei prodotti (Legno, PLA, Plexiglass…): colori, nome IT/EN,
      quanti prodotti li usano, rinomina (aggiorna i prodotti), elimina
      (spostando i prodotti), ＋ Nuovo materiale (anche la sua pagina nel
      Material Lab, in bozza).
   Tutto resta in bozza finché non si preme «Pubblica».

   Script classico: usa le globali dell'Admin (S, esc, markDirty, toast, modal,
   closeModal, imgPreviewSrc, editCat, visibilitaProdotti, LIVE, VIEW) e
   window.CATEGORIE_DATI, window.MATERIALI_DATI, window.__inglyMappa. */
(function(){
  'use strict';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const it = x => (x && (x.it || x.en)) || '';
  const src = p => { try{ return typeof imgPreviewSrc === 'function' ? imgPreviewSrc(p) : p; }catch(_){ return p; } };
  const CD = () => window.CATEGORIE_DATI;
  const D = () => ({ CATS: S.CATS, P: S.P, CONFIG: S.CONFIG, C: S.C, MAT: (S.MAT && S.MAT.materiali) || [] });

  function stile(){
    if(document.getElementById('cmStile')) return;
    const st = document.createElement('style'); st.id = 'cmStile';
    st.textContent = `
.cm-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:12px}
.cm-carta{border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--card);display:flex;flex-direction:column}
.cm-carta.off{opacity:.62}
.cm-foto{position:relative;aspect-ratio:16/10;border:0;padding:0;cursor:pointer;display:block;width:100%}
.cm-foto img{width:100%;height:100%;object-fit:cover;display:block}
.cm-foto .ic{position:absolute;inset:0;display:grid;place-items:center;font-size:40px}
.cm-foto .stato{position:absolute;top:8px;left:8px;font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:#1f8f4e;color:#fff}
.cm-carta.off .cm-foto .stato{background:rgba(0,0,0,.72)}
.cm-corpo{padding:10px 12px 12px;display:flex;flex-direction:column;gap:4px;flex:1}
.cm-corpo b{font-size:15px}.cm-corpo small{font-size:12px;color:var(--mut)}
.cm-az{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.cm-az .btn{flex:1 1 auto;justify-content:center;padding:6px 8px;font-size:12px}
.cm-mat{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:12px}
.cm-mcarta{border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--card)}
.cm-sw{height:54px;border-radius:10px;border:1px solid var(--line)}
.cm-mcarta .riga{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--mut)}
.cm-mcarta input[type=color]{width:40px;height:30px;padding:0;border-radius:8px;border:1px solid var(--line);background:none;cursor:pointer}`;
    document.head.appendChild(st);
  }

  function htmlCategorie(){
    const VIS = (() => { try{ return visibilitaProdotti(); }catch(_){ return null; } })();
    return `<div class="card"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">🗂 Categorie dello Shop</h3><span class="sp" style="flex:1"></span>
        <button type="button" class="btn pri" id="cmNuovaCat">＋ Nuova categoria</button></div>
      <p class="hint" style="line-height:1.6">Ogni categoria con la sua copertina e quanti prodotti sono online. <b>✎ Modifica</b> per nomi, sottocategorie e icona; <b>⇄</b> per la foto; <b>Nello Shop</b> per mostrarla o nasconderla. Tutto resta in bozza finché non premi <b>🚀 Pubblica</b>.</p>
      <div class="cm-griglia">${(S.CATS || []).map((c, i) => {
        const tot = (S.P || []).filter(p => p.cat === c.id), on = VIS ? tot.filter(p => (VIS.get(p.id) || {}).online).length : tot.filter(p => !p.hidden).length;
        const vis = CD().visibileNelloShop(S.CONFIG, c.id), g = String(c.bg || '#e8d5b0,#c9a876').split(',');
        return `<article class="cm-carta${vis ? '' : ' off'}">
          <button type="button" class="cm-foto" data-cmfoto="${e(c.id)}" style="background:linear-gradient(140deg,${e(g[0])},${e(g[1] || g[0])})" aria-label="Cambia la foto di ${e(it(c.n))}">${c.img ? `<img src="${e(src(c.img))}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="ic" aria-hidden="true">${e(c.ic || '🗂')}</span>`}<span class="stato">${vis ? 'Nello Shop' : 'Nascosta'}</span></button>
          <div class="cm-corpo"><b>${e(it(c.n) || c.id)}</b><small>${on} online · ${tot.length} prodotti · ${(c.sub || []).length} sottocategorie</small>
            <div class="cm-az">
              <button type="button" class="btn sm pri" data-cmedit="${i}">✎ Modifica</button>
              <button type="button" class="btn sm" data-cmfoto="${e(c.id)}" title="Cambia la foto">⇄</button>
              <button type="button" class="btn sm" data-cmvis="${e(c.id)}" title="${vis ? 'Nascondi dallo Shop' : 'Mostra nello Shop'}">${vis ? '👁' : '🚫'}</button>
              <button type="button" class="btn sm" data-cmmv="${i},-1" aria-label="Sposta prima">↑</button><button type="button" class="btn sm" data-cmmv="${i},1" aria-label="Sposta dopo">↓</button>
              <button type="button" class="btn sm err" data-cmdel="${e(c.id)}" aria-label="Elimina">🗑</button>
            </div></div>
        </article>`;
      }).join('')}</div></div>`;
  }

  function htmlMateriali(){
    const L = CD().materiali(S.C, S.P || []);
    const lab = (S.MAT && S.MAT.materiali) || [];
    return `<div class="card" id="cmMateriali"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">🪵 Materiali dei prodotti</h3><span class="sp" style="flex:1"></span>
        <button type="button" class="btn pri" id="cmNuovoMat">＋ Nuovo materiale</button></div>
      <p class="hint" style="line-height:1.6">Sono i materiali che scegli in ogni prodotto e che il cliente filtra nello Shop («Materiale»). Rinominando un materiale si aggiornano da soli tutti i prodotti che lo usano; per eliminarne uno usato, scegli dove spostare i suoi prodotti. La pagina del materiale nel <b>Material Lab</b> si gestisce in «Materiali, macchine, corsi».</p>
      <div class="cm-mat">${L.map(m => {
        const pag = lab.find(x => x && x.cat === m.chiave);
        return `<div class="cm-mcarta">
          <div class="cm-sw" style="background:linear-gradient(140deg,${e(m.colori[0])},${e(m.colori[1])})"></div>
          <b>${e(it(m.n) || m.chiave)} <span class="hint">· EN ${e(m.n.en || '')}</span></b>
          <div class="riga">${m.prodotti} ${m.prodotti === 1 ? 'prodotto' : 'prodotti'}${pag ? ' · pagina nel Material Lab' : ''}</div>
          <div class="riga">Colori della scheda: <input type="color" value="${e(m.colori[0])}" data-cmcol="${e(m.chiave)},0" aria-label="Primo colore"><input type="color" value="${e(m.colori[1])}" data-cmcol="${e(m.chiave)},1" aria-label="Secondo colore"></div>
          <div class="cm-az"><button type="button" class="btn sm" data-cmren="${e(m.chiave)}">✎ Rinomina</button><button type="button" class="btn sm err" data-cmmdel="${e(m.chiave)}">🗑 Elimina</button></div>
        </div>`;
      }).join('')}</div></div>`;
  }

  function render(){
    const box = document.getElementById('catList'); if(!box || typeof S === 'undefined' || !S.CATS) return false;
    if(!CD()){ setTimeout(() => { if(typeof VIEW !== 'undefined' && VIEW === 'cats') render(); }, 150); return false; }
    stile();
    box.innerHTML = htmlCategorie() + htmlMateriali();
    const vecchio = document.getElementById('cNew'); if(vecchio) vecchio.style.display = 'none'; /* sostituito da «＋ Nuova categoria» qui sotto */
    collega(box);
    return true;
  }
  function ridisegna(){ const y = window.scrollY; render(); window.scrollTo(0, y); }
  const sbaglio = err => toast(err && err.message ? err.message : String(err));

  function collega(box){
    const q = (sel, fn) => box.querySelectorAll(sel).forEach(fn);
    q('[data-cmedit]', b => b.onclick = () => editCat(+b.dataset.cmedit));
    q('[data-cmfoto]', b => b.onclick = () => { if(window.__inglyMappa) window.__inglyMappa.apri('c:' + b.dataset.cmfoto, 'sostituisci', { dopo: ridisegna }); });
    q('[data-cmvis]', b => b.onclick = () => { try{ const id = b.dataset.cmvis, v = CD().visibileNelloShop(S.CONFIG, id); CD().impostaVisibile(D(), id, !v); markDirty(); ridisegna(); toast(v ? 'Categoria nascosta dallo Shop (in bozza)' : 'Categoria di nuovo nello Shop (in bozza)'); }catch(err){ sbaglio(err); } });
    q('[data-cmmv]', b => b.onclick = () => { const [i, d] = b.dataset.cmmv.split(',').map(Number), j = i + d, A = S.CATS; if(j < 0 || j >= A.length) return; [A[i], A[j]] = [A[j], A[i]]; markDirty(); ridisegna(); });
    q('[data-cmdel]', b => b.onclick = () => {
      const id = b.dataset.cmdel, c = S.CATS.find(x => x.id === id); if(!c) return;
      const n = CD().prodottiDi(S.P, id).length;
      if(!n){ if(!confirm('Eliminare la categoria «' + it(c.n) + '»?')) return; try{ CD().eliminaCategoria(D(), id); markDirty(); ridisegna(); toast('Categoria eliminata (in bozza)'); }catch(err){ sbaglio(err); } return; }
      modal(`<h3>🗑 ${e(it(c.n))}</h3><p>Ha <b>${n} prodotti</b>. Prima di eliminarla, scegli in quale categoria spostarli (sottocategoria 1).</p>
        <label>Sposta i prodotti in</label><select id="cmDest">${S.CATS.filter(x => x.id !== id).map(x => `<option value="${e(x.id)}">${e(it(x.n) || x.id)}</option>`).join('')}</select>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn err" id="cmDelOk">Sposta ed elimina</button><button type="button" class="btn" id="cmDelNo">Annulla</button></div>`);
      document.getElementById('cmDelNo').onclick = () => closeModal();
      document.getElementById('cmDelOk').onclick = () => { try{ const r = CD().eliminaCategoria(D(), id, { sposta: document.getElementById('cmDest').value }); closeModal(); markDirty(); ridisegna(); toast((r.spostati===1?'1 prodotto spostato':r.spostati+' prodotti spostati')+', categoria eliminata (in bozza)'); }catch(err){ sbaglio(err); } };
    });
    const nc = document.getElementById('cmNuovaCat');
    if(nc) nc.onclick = () => {
      modal(`<h3>＋ Nuova categoria</h3>
        <div class="row c3"><div><label>Nome IT *</label><input type="text" id="cmNIt" placeholder="es. Matrimoni" autocomplete="off"></div><div><label>Nome EN</label><input type="text" id="cmNEn" placeholder="es. Weddings" autocomplete="off"></div><div><label>Emoji</label><input type="text" id="cmNIc" class="emoji-in" value="✨"></div></div>
        <p class="hint">Dopo la creazione si apre la scheda completa: sottotitolo, sottocategorie, foto, colori.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn ok" id="cmNCrea">✔ Crea</button><button type="button" class="btn" id="cmNAnn">Annulla</button></div>`);
      const t = document.getElementById('cmNIt'); t.focus();
      document.getElementById('cmNAnn').onclick = () => closeModal();
      const crea = () => { try{ const c = CD().nuovaCategoria(S.CATS, { it: t.value, en: document.getElementById('cmNEn').value, ic: document.getElementById('cmNIc').value }); S.CATS.push(c); closeModal(); markDirty(); ridisegna(); editCat(S.CATS.length - 1); }catch(err){ sbaglio(err); } };
      document.getElementById('cmNCrea').onclick = crea; t.onkeydown = ev => { if(ev.key === 'Enter') crea(); };
    };
    /* materiali */
    q('[data-cmcol]', el => el.onchange = () => { const [k, n] = el.dataset.cmcol.split(','), m = CD().materiali(S.C, S.P).find(x => x.chiave === k); if(!m) return; const c = m.colori.slice(); c[+n] = el.value; try{ CD().coloriMateriale(S.C, k, c[0], c[1]); markDirty(); ridisegna(); }catch(err){ sbaglio(err); } });
    q('[data-cmren]', b => b.onclick = () => {
      const k = b.dataset.cmren, n = (S.C.MATN && S.C.MATN[k]) || { it: k, en: k };
      modal(`<h3>✎ Materiale «${e(k)}»</h3>
        <div class="row c2"><div><label>Nome IT</label><input type="text" id="cmRIt" value="${e(n.it || k)}"></div><div><label>Nome EN</label><input type="text" id="cmREn" value="${e(n.en || '')}"></div></div>
        <p class="hint">Cambiando il nome italiano si aggiornano anche i ${(S.P || []).filter(p => p.mat === k).length} prodotti che usano questo materiale e la sua pagina nel Material Lab.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn ok" id="cmROk">✔ Salva</button><button type="button" class="btn" id="cmRNo">Annulla</button></div>`);
      document.getElementById('cmRNo').onclick = () => closeModal();
      document.getElementById('cmROk').onclick = () => { try{ CD().rinominaMateriale(D(), k, { it: document.getElementById('cmRIt').value, en: document.getElementById('cmREn').value }); closeModal(); markDirty(); ridisegna(); toast('Materiale aggiornato (in bozza)'); }catch(err){ sbaglio(err); } };
    });
    q('[data-cmmdel]', b => b.onclick = () => {
      const k = b.dataset.cmmdel, n = (S.P || []).filter(p => p.mat === k).length;
      if(!n){ if(!confirm('Eliminare il materiale «' + k + '»?')) return; try{ CD().eliminaMateriale(D(), k); markDirty(); ridisegna(); toast('Materiale eliminato (in bozza)'); }catch(err){ sbaglio(err); } return; }
      modal(`<h3>🗑 Materiale «${e(k)}»</h3><p>È usato da <b>${n} prodotti</b>. Scegli il materiale da dare a questi prodotti, poi lo elimino.</p>
        <label>Nuovo materiale dei prodotti</label><select id="cmMDest">${CD().materiali(S.C, S.P).filter(m => m.chiave !== k).map(m => `<option value="${e(m.chiave)}">${e(it(m.n) || m.chiave)}</option>`).join('')}</select>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn err" id="cmMOk">Sposta ed elimina</button><button type="button" class="btn" id="cmMNo">Annulla</button></div>`);
      document.getElementById('cmMNo').onclick = () => closeModal();
      document.getElementById('cmMOk').onclick = () => { try{ const r = CD().eliminaMateriale(D(), k, { sposta: document.getElementById('cmMDest').value }); closeModal(); markDirty(); ridisegna(); toast((r.spostati===1?'1 prodotto aggiornato':r.spostati+' prodotti aggiornati')+', materiale eliminato (in bozza)'); }catch(err){ sbaglio(err); } };
    });
    const nm = document.getElementById('cmNuovoMat');
    if(nm) nm.onclick = () => {
      modal(`<h3>＋ Nuovo materiale</h3>
        <div class="row c2"><div><label>Nome IT *</label><input type="text" id="cmMIt" placeholder="es. Sughero" autocomplete="off"></div><div><label>Nome EN</label><input type="text" id="cmMEn" placeholder="es. Cork" autocomplete="off"></div></div>
        <div class="riga" style="display:flex;gap:8px;align-items:center;margin-top:8px">Colori della scheda: <input type="color" id="cmMA" value="#d9c7a8"> <input type="color" id="cmMB" value="#a88a62"></div>
        <label style="display:flex;gap:8px;align-items:center;margin-top:10px;font-weight:500"><input type="checkbox" id="cmMLab" style="width:auto" checked> Crea anche la sua pagina nel Material Lab (in bozza, la completi dopo)</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn ok" id="cmMCrea">✔ Crea</button><button type="button" class="btn" id="cmMAnn">Annulla</button></div>`);
      const t = document.getElementById('cmMIt'); t.focus();
      document.getElementById('cmMAnn').onclick = () => closeModal();
      const crea = () => {
        try{
          const en = document.getElementById('cmMEn').value;
          const k = CD().nuovoMateriale(S.C, { it: t.value, en, a: document.getElementById('cmMA').value, b: document.getElementById('cmMB').value });
          let lab = '';
          if(document.getElementById('cmMLab').checked && window.MATERIALI_DATI && S.MAT){
            S.MAT.materiali = S.MAT.materiali || [];
            if(!S.MAT.materiali.some(m => m && m.cat === k)){ try{ const m = window.MATERIALI_DATI.nuovoMateriale(S.MAT.materiali, { it: k, en }); m.cat = k; S.MAT.materiali.push(m); lab = ' e pagina nel Material Lab'; }catch(_){} }
          }
          closeModal(); markDirty(); ridisegna(); toast('✔ Materiale «' + k + '» creato' + lab + ' (in bozza): ora lo trovi nei prodotti');
        }catch(err){ sbaglio(err); }
      };
      document.getElementById('cmMCrea').onclick = crea; t.onkeydown = ev => { if(ev.key === 'Enter') crea(); };
    };
  }

  window.__inglyCategorie = { render };
})();
