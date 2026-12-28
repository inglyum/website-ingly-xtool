/* Admin → Vendita diretta. Disegno e memoria PRIVATA dei costi.

   Costi, link dei fornitori e note NON entrano mai in S (cioè nei file
   pubblici): restano nel localStorage di questo browser, con copia
   scaricabile. Sul sito vanno solo variante Shopify e giorni di consegna. */
import * as VD from '../vendita-diretta.js';

export const CHIAVE = 'ingly_fornitori_privato';
const euro = n => '€ ' + Number(n || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const $ = id => document.getElementById(id);

export function leggi(store = localStorage) {
  let x = null; try { x = JSON.parse(store.getItem(CHIAVE)); } catch (e) {}
  return ripulisci(x);
}
/** Solo i campi conosciuti: vale per la memoria e per una copia importata. */
export function ripulisci(x) {
  const out = { param: { ...VD.PARAMETRI }, voci: {} };
  if (!x || typeof x !== 'object') return out;
  for (const k of Object.keys(VD.PARAMETRI)) { const n = Number((x.param || {})[k]); if ((x.param || {})[k] !== '' && (x.param || {})[k] != null && Number.isFinite(n) && n >= 0) out.param[k] = n; }
  for (const id of Object.keys(x.voci || {})) {
    const v = x.voci[id]; if (!/^\d+$/.test(id) || !v || typeof v !== 'object') continue;
    out.voci[id] = { costo: String(v.costo ?? ''), spedizione: String(v.spedizione ?? ''), dazio: String(v.dazio ?? ''), url: /^https:\/\//i.test(v.url || '') ? String(v.url) : '' };
  }
  return out;
}
const scrivi = d => { try { localStorage.setItem(CHIAVE, JSON.stringify(d)); return true; } catch (e) { return false; } };

const collegati = S => {
  const V = S.CONFIG.shopifyVarianti || {};
  return (S.P || []).filter(p => VD.daPartner(p) || V[p.id] !== undefined);
};

/** I controlli per «Pubblica»: quelli comuni più il blocco se si va in perdita. */
export function controlli(S) {
  const out = VD.problemi(S.CONFIG, S.P).slice();
  let d; try { d = leggi(); } catch (e) { return out; }
  const acceso = VD.dati(S.CONFIG).attivo === true;
  collegati(S).filter(p => !p.hidden).forEach(p => {
    if (!VD.daPartner(p) && !d.voci[p.id]) return;
    const m = VD.margine(d.voci[p.id], p.price, d.param);
    if (!m.completo) { if (acceso) out.push({ grave: false, testo: 'prodotto ' + p.id + ': su questo dispositivo manca il costo del fornitore, il margine non è controllato' }); }
    else if (m.perdita) out.push({ grave: acceso, testo: 'prodotto ' + p.id + ': a ' + euro(p.price) + ' perdi ' + euro(-m.euro) + ' a pezzo (pareggio ' + euro(m.pareggio) + ')' });
  });
  return out;
}

export function disegna({ S, esc, toast, segna, vai }) {
  const box = $('venditaAdmin'); if (!box) return;
  const C = S.CONFIG; C.checkout = C.checkout || {}; C.checkout.shopify = C.checkout.shopify || { attivo: false, dominio: '', provaFatta: false };
  C.shopifyVarianti = C.shopifyVarianti || {};
  const s = C.checkout.shopify, V = C.shopifyVarianti, d = leggi(), lista = collegati(S);
  const ridisegna = () => disegna({ S, esc, toast, segna, vai });
  const cambia = () => { segna(); ridisegna(); };
  const privato = () => { if (!scrivi(d)) toast('Spazio del browser pieno: costi non salvati'); ridisegna(); };
  const piva = VD.pivaValida((C.datiLegali || {}).piva), dom = VD.dominioValido(s.dominio);
  const conV = lista.filter(p => /^\d{6,20}$/.test(V[p.id] || '')).length;
  const perdite = lista.filter(p => { const m = VD.margine(d.voci[p.id], p.price, d.param); return m.completo && m.perdita; }).length;
  const pronta = piva && dom && s.provaFatta === true && conV > 0 && !perdite;
  const passo = (ok, t, h) => `<div class="vd-passo ${ok ? 'ok' : 'no'}"><b>${ok ? '✔' : '○'}</b><span><strong>${t}</strong><br><span class="hint">${h}</span></span></div>`;
  const P = d.param, par = (k, t) => `<div><label for="vdp_${k}">${t}</label><input type="number" step="0.1" min="0" id="vdp_${k}" data-vd-par="${k}" value="${P[k]}"></div>`;
  const PR = VD.problemi(C, S.P);
  box.innerHTML = `
  <div class="card"><h3>💶 Vendita diretta — il cliente paga te, spedisce il fornitore</h3>
    <p class="hint">Il cliente vede <b>il tuo prezzo</b> e paga sul checkout sicuro di Shopify. L'ordine arriva in Shopify e un'app collegata (es. DSers) lo inoltra ad AliExpress. Il venditore sei <b>tu</b>: resi, garanzia e assistenza sono tuoi. Guida: <span class="mono">docs/VENDITA-DIRETTA.md</span>.</p>
    <div class="vd-passi">
      ${passo(piva, 'Partita IVA attiva', piva ? 'inserita e valida' : 'scrivila in «Contatti &amp; Social» → dati aziendali. Senza, il pulsante non può comparire')}
      ${passo(dom, 'Negozio Shopify', dom ? esc(s.dominio) : 'scrivi qui sotto il dominio del negozio')}
      ${passo(conV > 0, 'Prodotti collegati', conV + ' con variante Shopify')}
      ${passo(!perdite, 'Nessun prodotto in perdita', perdite ? perdite + ' da correggere' : 'sui costi scritti in questo dispositivo')}
      ${passo(s.provaFatta === true, 'Ordine di prova', s.provaFatta === true ? 'confermato' : 'fanne uno vero, dal pagamento al reso, poi spunta qui sotto')}
    </div>
    <div class="row c2" style="margin-top:12px">
      <div><label for="vdDom">Dominio del negozio Shopify</label><input type="text" id="vdDom" value="${esc(s.dominio || '')}" placeholder="nome-negozio.myshopify.com" autocapitalize="off" spellcheck="false">${s.dominio && !dom ? '<span class="chip err">Deve essere nome.myshopify.com o un sottodominio di inglydesign.it</span>' : ''}</div>
      <div><label class="vd-check"><input type="checkbox" id="vdProva" ${s.provaFatta === true ? 'checked' : ''}> Ho fatto l'ordine di prova completo</label>
      <label class="vd-check"><input type="checkbox" id="vdOn" ${s.attivo === true ? 'checked' : ''} ${pronta || s.attivo === true ? '' : 'disabled'}> <b>Vendita accesa sul sito</b></label>
      ${pronta || s.attivo === true ? '' : '<span class="hint">Si sblocca quando tutti i passi sopra sono verdi.</span>'}</div>
    </div>
    ${PR.map(x => `<div class="chip vd-riga ${x.grave ? 'err' : 'warn'}">${x.grave ? '⛔' : '⚠'} ${esc(x.testo)}</div>`).join('')}
  </div>
  <div class="card"><h3>➕ Aggiungi un prodotto</h3>
    <p class="hint">Prima crea la scheda in <button type="button" class="btn sm" id="vdVaiProd">📦 Prodotti</button> con foto e testi di cui hai i diritti, poi collegala qui.</p>
    <div class="row c2"><div><label for="vdScegli">Prodotto del sito</label><select id="vdScegli"><option value="">— scegli —</option>${(S.P || []).filter(p => !lista.includes(p)).map(p => `<option value="${p.id}">#${p.id} · ${esc(((p.n && p.n.it) || '').slice(0, 70))}${p.hidden ? ' (nascosto)' : ''}</option>`).join('')}</select></div>
    <div><label for="vdTipo">Chi lo spedisce</label><select id="vdTipo"><option value="partner">Il fornitore (AliExpress)</option><option value="noi">Noi, dal laboratorio (solo pagamento con carta)</option></select></div></div>
    <button class="btn pri" id="vdAgg" style="margin-top:10px">➕ Collega prodotto</button>
  </div>
  <div class="card"><h3>📦 Prodotti in vendita diretta <span class="chip">${lista.length}</span></h3>
    ${lista.length ? lista.map(p => {
      const c = d.voci[p.id] || {}, m = VD.margine(c, p.price, P), daP = VD.daPartner(p), g = p.partner || {};
      const campo = (k, t, ph) => `<div><label>${t}</label><input type="text" inputmode="decimal" data-vd-costo="${p.id}:${k}" value="${esc(c[k] || '')}" placeholder="${ph}"></div>`;
      return `<div class="vd-prod" data-vd-prod="${p.id}">
        <div class="vd-testa"><b>#${p.id} · ${esc(((p.n && p.n.it) || '').slice(0, 90))}</b><span class="chip ${p.hidden ? 'warn' : 'ok'}">${p.hidden ? 'Nascosto' : 'Visibile'}</span><span class="chip">${daP ? 'Spedisce il fornitore' : 'Spediamo noi'}</span>
          ${m.completo ? `<span class="chip ${m.perdita ? 'err' : m.pct >= P.obiettivo ? 'ok' : 'warn'}">${m.perdita ? 'In perdita' : 'Margine'} ${euro(m.euro)} (${String(m.pct).replace('.', ',')}%)</span>` : '<span class="chip warn">Costo mancante</span>'}
          <button class="btn sm err" data-vd-via="${p.id}" title="Scollega dalla vendita diretta">🗑</button></div>
        <div class="row c4"><div><label>Il tuo prezzo (€)</label><input type="text" inputmode="decimal" data-vd-prezzo="${p.id}" value="${p.price == null ? '' : Number(p.price).toFixed(2).replace('.', ',')}"></div>
          <div><label>Variante Shopify (ID o link)</label><input type="text" data-vd-var="${p.id}" value="${esc(V[p.id] || '')}" placeholder="incolla il link della variante" spellcheck="false"></div>
          ${daP ? `<div><label>Consegna minima (giorni)</label><input type="number" min="1" max="90" data-vd-gg="${p.id}:min" value="${esc(g.min ?? '')}"></div><div><label>Consegna massima (giorni)</label><input type="number" min="1" max="90" data-vd-gg="${p.id}:max" value="${esc(g.max ?? '')}"></div>` : '<div></div><div></div>'}</div>
        <div class="vd-priv"><span class="hint">🔒 Privato, solo in questo browser</span>
        <div class="row c4">${campo('costo', 'Costo dal fornitore, IVA inclusa (€)', 'es. 6,40')}${campo('spedizione', 'Spedizione del fornitore (€)', '0')}${campo('dazio', 'Dazio (€)', String(P.dazio))}
          <div><label>Link del fornitore</label><input type="text" data-vd-costo="${p.id}:url" value="${esc(c.url || '')}" placeholder="https://it.aliexpress.com/item/…" spellcheck="false">${c.url ? `<a class="hint" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Apri fornitore ↗</a>` : ''}</div></div>
        ${m.completo ? `<p class="hint" style="margin:8px 0 0">Sotto <b>${euro(m.pareggio)}</b> perdi soldi. Per un margine del ${P.obiettivo}% servono <b>${m.consigliato ? euro(m.consigliato) : '—'}</b>. ${m.consigliato ? `<button class="btn sm" data-vd-usa="${p.id}:${m.consigliato}">Usa questo prezzo</button>` : ''}</p>` : ''}</div>
      </div>`; }).join('') : '<p class="hint">Nessun prodotto collegato.</p>'}
    <p class="hint">⚠ Il cliente paga il prezzo scritto in <b>Shopify</b>: quando cambi un prezzo qui, cambialo uguale anche lì.</p>
  </div>
  <div class="card"><h3>🧮 Come si calcola il margine <span class="chip">🔒 privato</span></h3>
    <p class="hint">Stima prudente: sostituisci i valori con i tuoi. IVA, dazi e regime fiscale li conferma il commercialista. L'IVA pagata al fornitore è contata come costo.</p>
    <div class="row c3">${par('iva', 'IVA sulla vendita (%) — 0 se non la applichi')}${par('commPct', 'Commissione pagamento (%)')}${par('commFissa', 'Commissione fissa (€)')}${par('resiPct', 'Accantonamento per resi (%)')}${par('dazio', 'Dazio predefinito per articolo (€)')}${par('obiettivo', 'Margine che vuoi (%)')}</div>
    <hr class="hr"><p class="hint">Costi e fornitori non vengono pubblicati: se cancelli i dati del browser si perdono. Scarica una copia ogni tanto.</p>
    <button class="btn sm" id="vdEsporta">⬇ Scarica copia privata</button> <button class="btn sm" id="vdImporta">⬆ Carica copia</button><input type="file" id="vdFile" accept="application/json,.json" hidden>
  </div>`;

  const su = (sel, ev, fn) => box.querySelectorAll(sel).forEach(x => { x[ev] = () => fn(x); });
  const prod = id => S.P.find(p => String(p.id) === String(id));
  $('vdDom').onchange = e => { s.dominio = e.target.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''); cambia(); };
  $('vdProva').onchange = e => { s.provaFatta = e.target.checked; if (!e.target.checked) s.attivo = false; cambia(); };
  $('vdOn').onchange = e => { s.attivo = e.target.checked; cambia(); toast(e.target.checked ? 'Vendita accesa (da pubblicare)' : 'Vendita spenta (da pubblicare)'); };
  $('vdVaiProd').onclick = () => vai('prod');
  $('vdAgg').onclick = () => { const p = prod($('vdScegli').value); if (!p) { toast('Scegli un prodotto'); return; }
    if ($('vdTipo').value === 'partner') {
      if (p.personalizzabile === true) { toast('È un prodotto personalizzabile: lo fai tu, non può spedirlo un fornitore'); return; }
      p.partner = { min: '', max: '' };
    }
    V[p.id] = V[p.id] || ''; cambia(); toast('Collegato: completa variante e costi'); };
  su('[data-vd-via]', 'onclick', x => { const p = prod(x.dataset.vdVia); if (!confirm('Scollegare «' + ((p.n && p.n.it) || p.id) + '» dalla vendita diretta? La scheda del prodotto resta.')) return; delete p.partner; delete V[p.id]; cambia(); });
  su('[data-vd-prezzo]', 'onchange', x => { const n = Number(x.value.replace(',', '.')); if (!(n > 0)) { toast('Prezzo non valido'); ridisegna(); return; } prod(x.dataset.vdPrezzo).price = Math.round(n * 100) / 100; cambia(); });
  su('[data-vd-usa]', 'onclick', x => { const [id, n] = x.dataset.vdUsa.split(':'); prod(id).price = Number(n); cambia(); toast('Prezzo aggiornato: cambialo uguale in Shopify'); });
  su('[data-vd-var]', 'onchange', x => { const v = VD.estraiVariante(x.value); if (x.value.trim() && !v) toast('Non trovo l’ID variante: in Shopify apri la variante e copia l’indirizzo'); V[x.dataset.vdVar] = v; cambia(); });
  su('[data-vd-gg]', 'onchange', x => { const [id, k] = x.dataset.vdGg.split(':'), p = prod(id); p.partner = { ...p.partner, [k]: x.value === '' ? '' : Math.round(Number(x.value)) }; cambia(); });
  su('[data-vd-costo]', 'onchange', x => { const [id, k] = x.dataset.vdCosto.split(':'); let v = x.value.trim();
    if (k === 'url') { if (v && !/^https:\/\//i.test(v)) { toast('Il link deve iniziare con https://'); v = ''; } }
    else if (v && !(Number(v.replace(',', '.')) >= 0)) { toast('Scrivi un importo, es. 6,40'); v = ''; }
    d.voci[id] = { costo: '', spedizione: '', dazio: '', url: '', ...d.voci[id], [k]: v }; privato(); });
  su('[data-vd-par]', 'onchange', x => { const n = Number(x.value); if (x.value !== '' && n >= 0) d.param[x.dataset.vdPar] = n; privato(); });
  $('vdEsporta').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' })); a.download = 'ingly-costi-privati.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  $('vdImporta').onclick = () => $('vdFile').click();
  $('vdFile').onchange = async e => { const f = e.target.files[0]; if (!f) return; let x; try { x = JSON.parse(await f.text()); } catch (err) { toast('File non valido'); return; }
    const n = ripulisci(x), k = Object.keys(n.voci).length; if (!k) { toast('Nella copia non ci sono costi'); return; }
    d.param = n.param; Object.assign(d.voci, n.voci); privato(); toast('Costi caricati: ' + k); };
}
