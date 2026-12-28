/* ============ VALIDAZIONE DATI (CI) ============
   Eseguito da GitHub Actions a ogni modifica in data/.
   Blocca il merge se il catalogo è incoerente — non dopo che è già online. */
import { readdirSync, readFileSync, existsSync } from 'fs';
import { problemi as problemiVendita } from '../assets/js/vendita-diretta.js';

let errors = [];
const warn = [];
const J = f => {
  try { return JSON.parse(readFileSync('data/' + f, 'utf8')); }
  catch (e) { errors.push(`data/${f}: JSON non valido — ${e.message}`); return null; }
};

const P = J('products.json');
const CATS = J('categories.json');
const CONFIG = J('config.json');
J('texts.json'); J('social.json'); J('content.json'); J('version.json');

if (P && Array.isArray(P)) {
  const ids = P.map(p => p.id);
  const dupIds = ids.filter((v, i) => ids.indexOf(v) !== i);
  if (dupIds.length) errors.push('ID prodotto duplicati: ' + [...new Set(dupIds)].join(', '));

  P.forEach(p => {
    if (!p.n || !String(p.n.it || '').trim()) errors.push(`Prodotto #${p.id}: nome italiano mancante`);
    /* bozze di progetti di terzi: niente prezzo finché i diritti non sono
       confermati, e MAI visibili (vedi bloccataDiritti in catalogo-stato.js) */
    const bz = p.bozzaDiritti && typeof p.bozzaDiritti === 'object' ? p.bozzaDiritti : null;
    const bloccata = bz && !(bz.stato === 'approvata' && String(bz.approvazione || '').trim().length >= 10);
    if (bloccata && !p.hidden) errors.push(`Prodotto #${p.id}: bozza con diritti da verificare resa visibile (${bz.ref || ''})`);
    if (bz && bz.stato === 'approvata' && String(bz.approvazione || '').trim().length < 10)
      errors.push(`Prodotto #${p.id}: bozza approvata senza nota di autorizzazione`);
    if (bz && /makerworld|bblmw|bambulab/i.test(String(p.img || '') + JSON.stringify(p.gallery || [])))
      errors.push(`Prodotto #${p.id}: immagini prese da MakerWorld non ammesse`);
    /* un prodotto NASCOSTO è una bozza: può stare senza prezzo finché non lo rendi visibile */
    if (!(p.price > 0) && !p.hidden && !bloccata) errors.push(`Prodotto #${p.id}: visibile ma senza prezzo (${p.price}): metti il prezzo o nascondilo`);
    if (CATS && !CATS.some(c => c.id === p.cat)) errors.push(`Prodotto #${p.id}: categoria "${p.cat}" inesistente`);
    if (CATS) {
      const c = CATS.find(c => c.id === p.cat);
      if (c && c.sub && c.sub.length && (p.sub < 1 || p.sub > c.sub.length))
        errors.push(`Prodotto #${p.id}: sottocategoria ${p.sub} fuori indice per "${p.cat}" (valori validi: 1–${c.sub.length})`);
      /* 🏷 tag (tag-prodotti.js): 'categoria' o 'categoria/n' che esistono */
      if (p.tags !== undefined) {
        if (!Array.isArray(p.tags)) errors.push(`Prodotto #${p.id}: "tags" deve essere un elenco`);
        else p.tags.forEach(t => {
          const m = /^([a-z0-9][a-z0-9-]{0,60})(?:\/(\d{1,3}))?$/.exec(String(t));
          const k = m && CATS.find(x => x.id === m[1]);
          if (!m) warn.push(`Prodotto #${p.id}: tag «${t}» non valido (il sito lo ignora)`);
          else if (!k) warn.push(`Prodotto #${p.id}: tag «${t}»: categoria inesistente (il sito lo ignora)`);
          else if (m[2] && (+m[2] < 1 || +m[2] > (k.sub || []).length)) warn.push(`Prodotto #${p.id}: tag «${t}»: sottocategoria inesistente (il sito lo ignora)`);
        });
      }
      /* «Per quale macchina?» (accessori per xTool): elenco di id di «Quale xTool hai?» o «universale» */
      if (p.mx !== undefined) {
        const noti = new Set([...((c && c.macchine) || []).map(m => m && m.id), 'universale']);
        if (!Array.isArray(p.mx) || p.mx.some(x => typeof x !== 'string')) errors.push(`Prodotto #${p.id}: "mx" (macchine) deve essere un elenco di nomi`);
        else if (p.cat !== 'accessori-xtool') warn.push(`Prodotto #${p.id}: ha le macchine xTool ma non è in «Accessori per xTool» (il sito le ignora)`);
        else p.mx.filter(x => !noti.has(x)).forEach(x => warn.push(`Prodotto #${p.id}: macchina «${x}» non presente in «Quale xTool hai?»`));
      }
    }
    /* varianti: nome e prezzo; il prezzo del prodotto è quello della più economica */
    if (p.opzioni !== undefined) {
      if (!Array.isArray(p.opzioni)) errors.push(`Prodotto #${p.id}: "opzioni" deve essere un elenco`);
      else {
        const ok = p.opzioni.filter(v => v && v.n && String(v.n.it || '').trim() && +v.price > 0);
        if (ok.length !== p.opzioni.length) warn.push(`Prodotto #${p.id}: ${p.opzioni.length - ok.length} variante/i senza nome o prezzo (il sito le ignora)`);
        const v2 = p.opzioni2 && Array.isArray(p.opzioni2.valori) ? p.opzioni2.valori.filter(v => v && v.n && String(v.n.it || '').trim() && +(v.extra || 0) >= 0) : [];
        const minEx = v2.length > 1 ? Math.min(...v2.map(v => +(v.extra || 0))) : 0;
        const atteso = ok.length ? Math.round((Math.min(...ok.map(v => +v.price)) + minEx) * 100) / 100 : null;
        if (ok.length && +p.price !== atteso)
          errors.push(`Prodotto #${p.id}: con le varianti il prezzo deve essere quello della combinazione più economica (${atteso})`);
        ok.forEach((v, i) => { if (v.img && !existsSync(String(v.img).split(/[?#]/)[0])) errors.push(`Prodotto #${p.id}: la foto della variante ${i + 1} (${v.img}) non esiste`); });
      }
    }
    if (p.sostituitoDa != null) {
      const n = P.find(x => x.id === +p.sostituitoDa);
      if (!n || +p.sostituitoDa === p.id) errors.push(`Prodotto #${p.id}: «sostituitoDa» punta a #${p.sostituitoDa}, che non esiste`);
      else if (n.hidden) warn.push(`Prodotto #${p.id}: sostituito da #${n.id}, che è nascosto (il vecchio link porterà allo Shop)`);
    }
    if (p.opzioni2 !== undefined) {
      const o2 = p.opzioni2;
      if (!o2 || typeof o2 !== 'object' || !Array.isArray(o2.valori)) errors.push(`Prodotto #${p.id}: "opzioni2" deve avere un elenco "valori"`);
      else if (o2.valori.filter(v => v && v.n && String(v.n.it || '').trim()).length < 2) warn.push(`Prodotto #${p.id}: la seconda scelta ha meno di due valori (il sito la ignora)`);
      else o2.valori.forEach((v, i) => { if (v.img && !existsSync(String(v.img).split(/[?#]/)[0])) errors.push(`Prodotto #${p.id}: la foto del valore ${i + 1} della seconda scelta non esiste`); });
    }
    if (p.altFoto !== undefined && (!p.altFoto || typeof p.altFoto !== 'object' || Array.isArray(p.altFoto)))
      errors.push(`Prodotto #${p.id}: "altFoto" deve essere una mappa foto → descrizione`);
    if (!p.hidden && !existsSync('img/' + p.id + '.webp') && !p.img)
      warn.push(`Prodotto #${p.id} ("${p.n && p.n.it}"): nessuna foto in img/${p.id}.webp (userà il segnaposto)`);
  });
} else if (P === null) { /* già segnalato sopra */ }
else errors.push('products.json non è un array');

if (CONFIG) {
  const hf = CONFIG.heroFeatured || [];
  const ids = new Set((P || []).map(p => p.id));
  hf.forEach(id => { if (!ids.has(+id)) errors.push('config.heroFeatured punta a un prodotto inesistente: ' + id); });
  /* vetrina automatica: i fissati in primo piano devono esistere */
  const VT = CONFIG.vetrina || {};
  if (VT.inPrimoPiano !== undefined && !Array.isArray(VT.inPrimoPiano)) errors.push('config.vetrina.inPrimoPiano deve essere un elenco di id');
  (Array.isArray(VT.inPrimoPiano) ? VT.inPrimoPiano : []).forEach(id => { if (!ids.has(+id)) warn.push('Vetrina: il prodotto in primo piano ' + id + ' non esiste'); });
  (Array.isArray(VT.extra) ? VT.extra : []).forEach(e => { if (!e || !/^\d{2}-\d{2}$/.test(String(e.dal)) || !/^\d{2}-\d{2}$/.test(String(e.al))) warn.push('Vetrina: periodo «' + (e && e.id) + '» con date non valide (servono MM-GG)'); });
}

/* ---- REGOLA 6: NESSUNA CHIAVE NEI DATI PUBBLICATI ---- */
{
  const FORMATI_CHIAVE = /xkeysib-[A-Za-z0-9-]{10,}|sk-ant-[A-Za-z0-9_-]{10,}|\bsk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|github_pat_[A-Za-z0-9_]{20,}|\bgh[pousr]_[A-Za-z0-9]{30,}|\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/;
  const NOME_SEGRETO = /^(api_?key|apikey|secret|client_?secret|token|access_?token|password|pass)$/i;
  for (const f of readdirSync('data').filter(x => x.endsWith('.json'))) {
    let d; try { d = JSON.parse(readFileSync('data/' + f, 'utf8')) } catch { continue }
    const giro = (o, via) => {
      if (o == null) return;
      if (typeof o === 'string') { if (FORMATI_CHIAVE.test(o)) errors.push(`data/${f} → ${via}: sembra una chiave API (mai nei file pubblici)`); return }
      if (typeof o !== 'object') return;
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (NOME_SEGRETO.test(k) && typeof v === 'string' && v.trim()) errors.push(`data/${f} → ${via ? via + '.' : ''}${k}: campo segreto compilato in un file pubblico`);
        giro(v, via ? via + '.' + k : k);
      }
    };
    giro(d, '');
  }
}

/* ---- STRIPE PAYMENT LINKS (predisposti, spenti finché checkout.stripe.attivo) ----
   Solo indirizzi https://buy.stripe.com/… e solo per prodotti che esistono. */
{
  let C = {}; try { C = JSON.parse(readFileSync('data/config.json', 'utf8')) } catch {}
  const SL = (C && C.stripeLinks) || {};
  const STRIPE_LINK = /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_-]+(?:\?[^\s"'<>]*)?$/;
  const ids = new Set((Array.isArray(P) ? P : []).map(p => String(p.id)));
  for (const id of Object.keys(SL)) {
    if (!STRIPE_LINK.test(String(SL[id] || '').trim())) errors.push(`config.json → stripeLinks.${id}: non è un Stripe Payment Link (https://buy.stripe.com/…)`);
    if (!ids.has(String(id))) errors.push(`config.json → stripeLinks.${id}: il prodotto ${id} non esiste`);
  }
  if (C.checkout && C.checkout.stripe && typeof C.checkout.stripe.attivo !== 'boolean') errors.push('config.json → checkout.stripe.attivo deve essere true o false');
}

/* ---- VENDITA DIRETTA (Shopify, spenta di serie) ----
   Stessi controlli dell'Admin: assets/js/vendita-diretta.js */
{
  let C = {}; try { C = JSON.parse(readFileSync('data/config.json', 'utf8')) } catch {}
  for (const x of problemiVendita(C, Array.isArray(P) ? P : [])) if (x.grave) errors.push('Vendita diretta: ' + x.testo);
}

/* ---- FILE DIGITALI ----
   Gli stessi controlli di assets/js/digitale.js, su cui gira la pagina:
   qui servono perche' la CI veda un bundle non pubblicabile prima che
   finisca online, non dopo. Il controllo che conta e' l'ultimo: un bundle
   «pubblicato» che non dice come arriva al cliente farebbe comparire
   «Aggiungi» per un file che nessuno manda. */
let nDig = 0;
try {
  const DG = JSON.parse(readFileSync('data/digitale.json', 'utf8'));
  const B = Array.isArray(DG.bundle) ? DG.bundle : [];
  nDig = B.length;
  const vistiD = new Set();
  B.forEach(b => {
    const et = `File digitale #${b.id}`;
    const k = String(b.id);
    if (vistiD.has(k)) errors.push(`${et}: id duplicato`);
    vistiD.add(k);
    if (!b.n || !String(b.n.it || '').trim()) errors.push(`${et}: nome italiano mancante`);
    if (b.cat && !(DG.categorie || []).some(c => c.id === b.cat)) errors.push(`${et}: categoria "${b.cat}" inesistente`);
    if (b.licenza && !(DG.licenze || []).some(l => l.id === b.licenza)) errors.push(`${et}: licenza "${b.licenza}" inesistente`);
    if (!(b.f || []).length) errors.push(`${et}: nessun formato dichiarato`);
    ((b.compatibilita || {}).software || []).forEach(sw => {
      if (!(DG.software || []).some(x => x.id === sw)) errors.push(`${et}: software "${sw}" inesistente`);
    });
    if (b.stato === 'pubblicato') {
      const c = b.consegna || {};
      const ok = c.modo === 'email' || (c.modo === 'link' && /^https?:\/\//i.test(String(c.url || '')));
      if (!ok) errors.push(`${et}: pubblicato ma senza consegna dichiarata`);
      if (!(b.contenuto || []).length) errors.push(`${et}: pubblicato senza dire cosa contiene`);
      if (!(b.price >= 0)) errors.push(`${et}: pubblicato senza prezzo`);
    } else warn.push(`${et}: in bozza, non compare sul sito`);
  });
  /* La lista vecchia non deve tornare in content.json. */
  try {
    const C = JSON.parse(readFileSync('data/content.json', 'utf8'));
    if (C.DIG !== undefined) errors.push('content.json contiene ancora DIG: i file digitali stanno in data/digitale.json');
  } catch (e) {}
} catch (e) {
  warn.push('data/digitale.json non leggibile: ' + e.message);
}

console.log(`Controllati: ${(P || []).length} prodotti, ${(CATS || []).length} categorie, ${nDig} file digitali.\n`);
if (warn.length) { console.log('⚠ Avvisi (non bloccanti):'); warn.forEach(w => console.log('  - ' + w)); console.log(''); }
if (errors.length) {
  console.log('❌ Errori:'); errors.forEach(e => console.log('  - ' + e));
  process.exit(1);
}
console.log('✅ Dati validi.');
