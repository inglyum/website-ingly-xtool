/* ============ «COSA VUOI CAMBIARE OGGI?» (in cima alla Dashboard) ============
   Richiesta del titolare (01/12/2026): il pannello deve essere il backend del
   sito, dove si cambia TUTTO — testi, immagini, sfondi, prodotti — in modo
   intuitivo e visivo. Qui ogni parte del sito è un riquadro con l'anteprima
   vera (le foto che ci sono adesso) e i numeri vivi; un clic porta allo
   strumento giusto. Niente di nuovo da imparare: sono le sezioni che il
   pannello ha già, finalmente trovabili a colpo d'occhio.

   Script classico come regia-panel.js: legge le globali dell'Admin
   (S, go, imgPreviewSrc, visibilitaProdotti, esc) e si aggancia a go(). */
(function(){
  'use strict';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const img = p => { try{ return typeof imgPreviewSrc === 'function' ? imgPreviewSrc(p) : p }catch(_){ return p } };
  const it = x => (x && (x.it || x.en)) || '';

  function riquadri(){
    const P = S.P || [], C = S.C || {}, CFG = S.CONFIG || {};
    let VIS = null; try{ VIS = typeof visibilitaProdotti === 'function' ? visibilitaProdotti() : null }catch(_){}
    const online = P.filter(p => VIS ? (VIS.get(p.id) || {}).online : !p.hidden);
    const fotoP = online.map(p => p.img || ('img/' + p.id + '.webp')).slice(0, 4);
    const cats = S.CATS || [], port = C.PORT || [];
    const mos = (CFG.heroMosaico && Array.isArray(CFG.heroMosaico.foto)) ? CFG.heroMosaico.foto : [];
    let nImg = null, nManca = null;
    try{
      if(window.MAPPA_DATI && window.__inglyMappa){ /* stesso conteggio della pagina «Immagini del sito» */
        const z = window.MAPPA_DATI.slotDelSito({ P, CATS: cats, PORT: port, CONFIG: CFG,
          MAT: (S.MAT && S.MAT.materiali) || [], MAC: (S.IMGMAC && S.IMGMAC.macchine) || [],
          DIG: (S.DIGI && S.DIGI.bundle) || [], COR: (S.COR && S.COR.corsi) || [],
          SPONSORS: (C.SPONSORS && C.SPONSORS.lista) || [], MOSAICO_BASE: (window.MAPPA_MOD || {}).MOSAICO_BASE || [],
          IMMAGINI_MENU: (window.MAPPA_MOD || {}).IMMAGINI_MENU || {}, FAMIGLIE: (window.MAPPA_MOD || {}).FAMIGLIE || [] });
        nImg = z.length;
      }
    }catch(_){}
    const testi = S.D && typeof S.D === 'object' ? Object.keys(S.D).length : 0;
    const faq = (C.FAQS || []).length, rec = (C.REVIEWS || []).length;
    const sp = ((C.SPONSORS || {}).lista || []).length;
    const pend = (document.getElementById('pubN') || {}).textContent || '';
    return [
      { gruppo: 'Negozio', id: 'prod', icona: '🛍', titolo: 'Prodotti', riga: online.length + ' online nello Shop · ' + (P.length - online.length) + ' da completare', foto: fotoP, cta: 'Gestisci prodotti' },
      { gruppo: 'Negozio', id: 'cats', icona: '🗂', titolo: 'Categorie', riga: cats.length + ' categorie, con copertina e sottocategorie', foto: cats.map(c => c.img).filter(Boolean).slice(0, 4), cta: 'Modifica categorie' },
      { gruppo: 'Negozio', id: 'prezzi', icona: '🏷', titolo: 'Prezzi in vetrina', riga: 'Prezzi esposti oppure «su richiesta»', foto: [], cta: 'Scegli' },
      { gruppo: 'Immagini', id: 'mappa', icona: '🗺', titolo: 'Immagini del sito', riga: (nImg != null ? nImg + ' immagini, ognuna al suo posto' : 'Ogni immagine al suo posto') + ' · sostituisci con un clic', foto: mos.slice(0, 4), cta: 'Apri le immagini' },
      { gruppo: 'Immagini', id: 'port', icona: '🏆', titolo: 'Portfolio', riga: port.length + ' lavori realizzati', foto: port.map(t => t && t[3]).filter(Boolean).slice(0, 4), cta: 'Modifica portfolio' },
      { gruppo: 'Immagini', id: 'media', icona: '🖼', titolo: 'Media Library', riga: 'Carica tante foto insieme, libreria, punto focale', foto: [], cta: 'Apri la libreria' },
      { gruppo: 'Pagine e testi', id: 'hero', icona: '🏠', titolo: 'Home', riga: 'Titolo, foto, «Materiali, idee e infinite possibilità», foto xTool, pulsanti', foto: [CFG.heroImage].concat(((C.MONDI && C.MONDI.schede) || []).map(m => m && m.img)).filter(Boolean).slice(0, 4), cta: 'Modifica la Home' },
      { gruppo: 'Pagine e testi', id: 'texts', icona: '✍️', titolo: 'Testi del sito (IT/EN)', riga: testi + ' testi: menu, pulsanti, titoli, messaggi', foto: [], cta: 'Modifica i testi' },
      { gruppo: 'Pagine e testi', id: 'biz', icona: '🏢', titolo: 'Business', riga: ((C.BIZ || []).length) + ' servizi · ' + ((C.VERTICALI || []).length) + ' settori · foto della pagina', foto: [CFG.bizHero].concat((C.BIZ || []).map(b => b && b[3])).filter(Boolean).slice(0, 4), cta: 'Modifica Business' },
      { gruppo: 'Pagine e testi', id: 'faq', icona: '❓', titolo: 'Domande e recensioni', riga: faq + ' domande · ' + rec + ' recensioni', foto: [], cta: 'Modifica' },
      { gruppo: 'Pagine e testi', id: 'lab', icona: '🧱', titolo: 'Materiali, macchine, corsi', riga: ((S.MAT && S.MAT.materiali) || []).length + ' materiali con foto · ' + ((S.IMGMAC && S.IMGMAC.macchine) || []).length + ' macchine · ' + ((S.COR && S.COR.corsi) || []).length + ' corsi · corsi di gruppo e scuole', foto: ((S.MAT && S.MAT.materiali) || []).map(m => m.img).filter(Boolean).slice(0, 4), cta: 'Apri il Lab' },
      { gruppo: 'Pagine e testi', id: 'sponsor', icona: '🤝', titolo: 'Sponsor e partner', riga: sp + ' loghi in Home', foto: [], cta: 'Modifica' },
      { gruppo: 'Aspetto', id: 'bg', icona: '🖌', titolo: 'Sfondo del sito', riga: 'Colori e sfondo delle pagine', foto: [], cta: 'Cambia sfondo' },
      { gruppo: 'Aspetto', id: 'themes', icona: '🎨', titolo: 'Temi, mosaico e menu', riga: 'Natale, San Valentino… · mosaico della Home · foto del menu', foto: [], cta: 'Apri i temi' },
      { gruppo: 'Contatti e Google', id: 'contacts', icona: '📞', titolo: 'Contatti e social', riga: [CFG.telefono || CFG.phone, CFG.email].filter(Boolean).join(' · ') || 'Telefono, WhatsApp, email, social', foto: [], cta: 'Modifica' },
      { gruppo: 'Contatti e Google', id: 'seo', icona: '🔎', titolo: 'Google (SEO)', riga: 'Titolo e descrizione che Google mostra', foto: [], cta: 'Modifica' },
      { gruppo: 'Contatti e Google', id: 'pub', icona: '🚀', titolo: 'Pubblica', riga: pend ? pend + ' modifiche pronte da mettere online' : 'Metti online le modifiche', foto: [], cta: 'Vai a Pubblica' },
    ];
  }

  function stile(){
    if(document.getElementById('hubSitoStile')) return;
    const st = document.createElement('style'); st.id = 'hubSitoStile';
    st.textContent = `
.hub-sito{margin-bottom:18px}
.hub-sito h2{font-size:20px;margin:0 0 4px}
.hub-gruppo{margin-top:14px}
.hub-gruppo>h4{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:0 0 8px}
.hub-griglia{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.hub-r{display:flex;flex-direction:column;gap:6px;text-align:left;border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--card);color:var(--ink);cursor:pointer;font:inherit;transition:border-color .2s,transform .2s,box-shadow .2s}
.hub-r:hover,.hub-r:focus-visible{border-color:var(--laser);transform:translateY(-2px);box-shadow:0 10px 26px -18px rgba(0,0,0,.5)}
.hub-r .t{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px}
.hub-r .t span{font-size:20px}
.hub-r .r{font-size:12.5px;color:var(--mut);line-height:1.45}
.hub-r .f{display:flex;gap:5px;margin-top:2px}
.hub-r .f img{width:44px;height:44px;object-fit:cover;border-radius:9px;border:1px solid var(--line);background:var(--card2)}
.hub-r .c{margin-top:auto;font-size:12.5px;font-weight:700;color:var(--laser)}
@media(max-width:640px){.hub-griglia{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }

  function render(){
    const box = document.getElementById('dashSito'); if(!box || typeof S === 'undefined' || !S.P) return;
    stile();
    const R = riquadri();
    const gruppi = [...new Set(R.map(r => r.gruppo))];
    box.innerHTML = `<div class="card hub-sito">
      <h2>Cosa vuoi cambiare oggi?</h2>
      <p class="hint">Ogni parte del sito, con quello che c'è adesso. Scegli e modifica: tutto resta in bozza finché non premi <b>🚀 Pubblica</b>; con <b>👁 Anteprima</b> vedi il sito con le modifiche.</p>
      ${gruppi.map(g => `<div class="hub-gruppo"><h4>${e(g)}</h4><div class="hub-griglia">${R.filter(r => r.gruppo === g).map(r => `
        <button type="button" class="hub-r" data-go="${e(r.id)}">
          <span class="t"><span aria-hidden="true">${r.icona}</span>${e(r.titolo)}</span>
          <span class="r">${e(r.riga)}</span>
          ${r.foto.length ? `<span class="f">${r.foto.map(p => `<img src="${e(img(p))}" alt="" loading="lazy" onerror="this.remove()">`).join('')}</span>` : ''}
          <span class="c">${e(r.cta)} →</span>
        </button>`).join('')}</div></div>`).join('')}
    </div>`;
  }

  function aggancia(){
    if(typeof window.go !== 'function'){ setTimeout(aggancia, 60); return; }
    if(window.__hubHooked) return;
    window.__hubHooked = true;
    const orig = window.go;
    window.go = function(v){ const r = orig.apply(this, arguments); if(v === 'dash') render(); return r; };
    if(typeof VIEW !== 'undefined' && VIEW === 'dash') render();
  }
  window.__inglyHub = { render, riquadri };
  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', aggancia); else aggancia();
})();
