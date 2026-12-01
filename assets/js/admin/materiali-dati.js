/* ============ MATERIALI NEL PANNELLO (dati) ============
   Richiesta del titolare (01/12/2026): «la parte materiali, le immagini: nel
   pannello non le vedo, non posso modificarle, aggiungerne o toglierne».

   Funzioni pure sui dati veri dell'Admin (S.MAT, S.TEC, S.P):
   - online / motivo: si vede nella pagina Materiali?
   - nuovoMateriale: un materiale nuovo con un id stabile e unico
   - usiDi: dove è usato (prodotti, tecnologie)
   - elimina: lo toglie davvero solo se nessun prodotto lo usa, e pulisce i
     riferimenti; altrimenti spiega cosa fare (meglio «Togli dal sito»).
   Verificato da tests/test-materiali-pannello.mjs. */

/** Si vede sul sito? (stessa regola di assets/js/lab.js → materiali) */
export function online(m) {
  return !!m && /^[a-z0-9-]+$/.test(String(m.id || '')) && m.stato !== 'bozza' && m.stato !== 'archiviato';
}
export function motivo(m) {
  if (!m) return '';
  if (m.stato === 'bozza') return 'Bozza: non ancora sul sito';
  if (m.stato === 'archiviato') return 'Tolto dal sito da te';
  if (!/^[a-z0-9-]+$/.test(String(m.id || ''))) return 'Identificativo non valido';
  return 'Online nella pagina Materiali';
}

/** «Bambù e sughero» → «bambu-e-sughero» */
export function slug(testo) {
  return String(testo || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

/** Un materiale nuovo, in bozza finché non lo accendi. */
export function nuovoMateriale(lista = [], { it = '', en = '' } = {}) {
  const nome = String(it).trim();
  if (!nome) throw new Error('Scrivi il nome del materiale');
  if (lista.some(m => String((m.n && m.n.it) || '').trim().toLowerCase() === nome.toLowerCase()))
    throw new Error('Esiste già un materiale con questo nome');
  const base = slug(nome) || 'materiale';
  let id = base, k = 2;
  while (lista.some(m => m.id === id)) id = base + '-' + k++;
  const vuoto = () => ({ it: [], en: [] });
  return {
    id, cat: nome, n: { it: nome, en: String(en).trim() || nome },
    sommario: { it: '', en: '' }, descrizione: { it: '', en: '' },
    grad: '#d9c7a8,#a88a62', tech: [], macchine: [],
    lavorazioni: vuoto(), spessori: [], finiture: vuoto(), usi: vuoto(), consigli: vuoto(), limiti: vuoto(),
    faq: [], vendita: { attivo: false, varianti: [] }, stato: 'bozza',
  };
}

/** Dove è usato il materiale. D: { P, TEC } */
export function usiDi(D = {}, m) {
  const P = D.P || [], TEC = D.TEC || [];
  const prodotti = m && m.cat ? P.filter(p => p && p.mat === m.cat).map(p => p.id) : [];
  const tecnologie = TEC.filter(t => t && Array.isArray(t.materiali) && t.materiali.includes(m && m.id)).map(t => t.id);
  return { prodotti, tecnologie };
}

/**
 * Elimina il materiale id. D: { MAT, P, TEC } (oggetti veri).
 * Se dei prodotti lo usano non lo tocca e lancia un errore che lo spiega.
 */
export function elimina(D = {}, id) {
  const MAT = D.MAT || [];
  const i = MAT.findIndex(m => m && m.id === id);
  if (i < 0) throw new Error('Materiale non trovato');
  const m = MAT[i];
  const u = usiDi(D, m);
  if (u.prodotti.length)
    throw new Error('«' + ((m.n && m.n.it) || id) + '» è il materiale di ' + u.prodotti.length +
      ' prodotti (#' + u.prodotti.slice(0, 6).join(', #') + (u.prodotti.length > 6 ? '…' : '') +
      '). Cambia prima il loro materiale, oppure usa «Togli dal sito»: si nasconde e lo rimetti quando vuoi.');
  MAT.splice(i, 1);
  (D.TEC || []).forEach(t => { if (t && Array.isArray(t.materiali)) t.materiali = t.materiali.filter(x => x !== id); });
  return { tolto: m, tecnologie: u.tecnologie };
}

/** I due colori di riserva (quando non c'è foto), come «#aaa,#bbb». */
export function colori(m) {
  const g = String((m && m.grad) || '#3a2f26,#6b543e').split(',').map(s => s.trim());
  const hex = s => /^#[0-9a-f]{6}$/i.test(s) ? s : null;
  return [hex(g[0]) || '#3a2f26', hex(g[1]) || hex(g[0]) || '#6b543e'];
}
