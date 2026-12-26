/* Indirizzo di una scheda prodotto con le parole chiave del nome.
   (richiesta del titolare, 2026-12-26: «i link devono avere le parole chiave,
   così Google e gli assistenti AI ci trovano prima»)

   /product/2/  →  /product/2-scritta-nome-personalizzato-3d-stile-huntrix/

   - il numero resta in testa: il sito riconosce il prodotto anche se il nome
     cambia e le parole non corrispondono più (vecchi link, WhatsApp, Google);
   - le parole vengono dal nome italiano (la parte prima di «|»), senza
     accenti, senza parole vuote («di», «per», «in»…), al massimo 60 caratteri;
   - il vecchio indirizzo /product/<id>/ resta come pagina di rimando
     (canonical + refresh immediato: Google lo tratta come un redirect).
   Un modulo solo, usato da build, pannello e sito: gli indirizzi non possono
   divergere. */

const VUOTE = new Set(['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'il', 'lo', 'la', 'i', 'gli', 'le',
  'un', 'uno', 'una', 'e', 'ed', 'o', 'del', 'dello', 'della', 'dei', 'degli', 'delle', 'al', 'allo', 'alla', 'ai',
  'agli', 'alle', 'dal', 'dallo', 'dalla', 'dai', 'dagli', 'dalle', 'nel', 'nello', 'nella', 'nei', 'negli', 'nelle',
  'sul', 'sullo', 'sulla', 'sui', 'sugli', 'sulle', 'the', 'for', 'and', 'of', 'with', 'to']);
const MAX = 60;

/** Parole chiave del nome, pronte per un indirizzo: «dima-sottobicchiere-ardesia-tondo-102-mm-xtool-f1-f2». */
export function slugProdotto(p) {
  if (!p || typeof p !== 'object') return '';
  return paroleChiave(p.slug || (p.n && (p.n.it || p.n.en)) || '');
}

/** Qualsiasi testo → «parole-chiave-per-indirizzo» (stesse regole delle schede prodotto). */
export function paroleChiave(testo) {
  const fonte = String(testo || '').split('|')[0];
  const parole = fonte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/×/g, ' x ').replace(/(\d)x(?=\d)/g, '$1 x ').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, ' ')
    .trim().split(/\s+/).filter(w => w && !VUOTE.has(w));
  let s = '';
  for (const w of parole) {
    const nuovo = s ? s + '-' + w : w;
    if (nuovo.length > MAX) break;
    s = nuovo;
  }
  return s;
}

/** «2-scritta-nome-…» (solo «2» se il nome non ha parole utili). Accetta anche il solo numero. */
export function segmentoProdotto(p) {
  if (p == null) return '';
  if (typeof p !== 'object') return String(p);
  const s = slugProdotto(p);
  return s ? p.id + '-' + s : String(p.id);
}

export const percorsoProdotto = p => 'product/' + segmentoProdotto(p) + '/index.html';
export const urlProdotto = (p, base = '') => String(base).replace(/\/+$/, '') + '/product/' + segmentoProdotto(p) + '/';

/** Il numero del prodotto da un pezzo di indirizzo: «7» e «7-dima-…» → «7»; altro → null. */
export function idDaSegmento(seg) {
  const m = /^(\d+)(?:-[a-z0-9-]*)?$/.exec(String(seg || ''));
  return m ? m[1] : null;
}

/** Il vecchio file /product/<id>/index.html, che resta come pagina di rimando. */
export const percorsoVecchioProdotto = id => 'product/' + id + '/index.html';

/** Pagina di una macchina: «xTool F2 Ultra» → «xtool-f2-ultra» (o il campo `slug`), sempre con «xtool» davanti. */
export function segmentoMacchina(m) {
  if (!m || !m.id) return '';
  const nome = m.n && typeof m.n === 'object' ? (m.n.it || m.n.en) : m.n;
  let s = paroleChiave(m.slug || nome || m.id);
  if (!s) return String(m.id);
  if (!/^xtool(-|$)/.test(s)) s = 'xtool-' + s;
  return s;
}
