/* Apre la pagina del prodotto, la legge e la richiude. Legge solo i negozi
   dichiarati nel manifest; non invia niente a nessuno tranne il pannello. */
import { estrai, fotoAmmessa } from './estrai.js';

const NEGOZI = ['amazon.it', 'amzn.eu', 'amzn.to', 'a.co', 'temu.com', 'temu.to', 'aliexpress.com', 'xtool.com'];
const ADMIN = ['https://inglydesign.it/admin*', 'https://www.inglydesign.it/admin*'];
const attesa = ms => new Promise(r => setTimeout(r, ms));
const ammesso = url => { try { const u = new URL(url); return u.protocol === 'https:' && NEGOZI.some(d => u.hostname === d || u.hostname.endsWith('.' + d)); } catch (e) { return false; } };
const leggiScheda = async id => { const [x] = await chrome.scripting.executeScript({ target: { tabId: id }, func: estrai }); return x && x.result; };

/* i link affiliati di Temu aprono una pagina promozionale con goods_id: la scheda vera è un'altra */
const schedaTemu = url => { try { const u = new URL(url), g = u.searchParams.get('goods_id'); return /(^|\.)temu\.com$/.test(u.hostname) && /^\d+$/.test(g || '') && !/goods\.html|-g-\d+\.html/.test(u.pathname) && !/login|verif/.test(u.pathname) ? 'https://www.temu.com/it/goods.html?goods_id=' + g : ''; } catch (e) { return ''; } };

async function leggi(url, pannello) {
  if (!ammesso(url)) return { errore: 'Negozio non previsto dal lettore.' };
  const tab = await chrome.tabs.create({ url, active: false, ...(pannello ? { windowId: pannello.windowId, index: pannello.index + 1 } : {}) });
  let davanti = false, portato = false, programma = false, verifica = false, fine = Date.now() + 40000, prima = '', ultimo = null;
  const inizio = Date.now();
  const mostra = async () => { if (!davanti) { davanti = true; await chrome.tabs.update(tab.id, { active: true }).catch(() => {}); } };
  try {
    while (Date.now() < fine) {
      await attesa(900);
      const t = await chrome.tabs.get(tab.id).catch(() => null);
      if (!t) return { errore: 'La scheda del negozio è stata chiusa.' };
      /* il programma affiliati Temu si dichiara nell'indirizzo della pagina promozionale */
      if (/(^|[?&_])kol_affiliate|[?&]aff_goods_share_page=1/.test(t.url || '')) programma = true;
      let r = null;
      try { r = await leggiScheda(tab.id); } catch (e) { /* pagina ancora in caricamento o reindirizzata */ }
      if (r && r.finito) return { errore: 'Il negozio dice che l’articolo non è più disponibile.' };
      /* controllo anti-robot o accesso: lo risolve la persona, il lettore aspetta */
      /* la pagina del link affiliato mostra già il prodotto: la scheda normale, che può chiedere l'accesso, solo se non si legge */
      const vera = !portato && !(r && r.ok) && Date.now() - inizio > 9000 ? schedaTemu(t.url || '') : '';
      if (vera) { portato = true; await chrome.tabs.update(tab.id, { url: vera }); continue; }
      verifica = !!(r && r.blocco);
      if (verifica && !davanti) { await mostra(); fine = Date.now() + 180000; }
      if (r && r.ok) {
        ultimo = { ...r, affiliato: programma };
        const firma = r.titolo + '|' + r.immagini.length;
        if (r.immagini.length && firma === prima) return { dati: ultimo };
        prima = firma;
        if (Date.now() - inizio > 15000 && !davanti) await mostra();
        else if (Date.now() - inizio > 24000) return { dati: ultimo };
      } else if (Date.now() - inizio > 16000) await mostra();
    }
    if (!ultimo && verifica) return { errore: 'Il negozio chiede l’accesso o una verifica: completala nel tuo Chrome e premi Riprova.' };
    return ultimo ? { dati: ultimo } : { errore: 'Non è la pagina di un prodotto (forse una ricerca o una home). Apri il prodotto e copia quel link, oppure premi lì l’icona INGLY.' };
  } finally {
    await chrome.tabs.remove(tab.id).catch(() => {});
    if (davanti && pannello) await chrome.tabs.update(pannello.id, { active: true }).catch(() => {});
  }
}

async function foto(url) {
  if (!fotoAmmessa(url)) return { errore: 'Foto da un indirizzo non previsto.' };
  const r = await fetch(url, { credentials: 'omit' });
  const tipo = (r.headers.get('content-type') || '').split(';')[0];
  if (!r.ok || !/^image\/(jpeg|png|webp|avif|gif)$/.test(tipo)) return { errore: 'Foto non scaricabile.' };
  const b = new Uint8Array(await r.arrayBuffer());
  if (b.length > 12 * 1024 * 1024) return { errore: 'Foto troppo pesante.' };
  let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return { foto: 'data:' + tipo + ';base64,' + btoa(s) };
}

chrome.runtime.onMessage.addListener((m, da, rispondi) => {
  if (!da.tab || !/^https:\/\/(www\.)?inglydesign\.it\/admin/.test(da.url || '')) return false;
  const f = m.op === 'leggi' ? leggi(m.url, da.tab) : m.op === 'foto' ? foto(m.url) : null;
  if (!f) return false;
  f.catch(e => ({ errore: String((e && e.message) || e) })).then(rispondi);
  return true;
});

/* icona dell'estensione: manda al pannello il prodotto della pagina aperta */
chrome.action.onClicked.addListener(async tab => {
  const segno = t => { chrome.action.setBadgeText({ tabId: tab.id, text: t }); setTimeout(() => chrome.action.setBadgeText({ tabId: tab.id, text: '' }).catch(() => {}), 2500); };
  if (!ammesso(tab.url || '')) return segno('NO');
  try {
    const r = await leggiScheda(tab.id);
    if (!r || !r.ok) return segno('?');
    const [p] = await chrome.tabs.query({ url: ADMIN });
    if (p && await chrome.tabs.sendMessage(p.id, { op: 'arrivo', r }).catch(() => false)) return segno('OK');
    await chrome.tabs.create({ url: 'https://inglydesign.it/admin.html#importa=' + encodeURIComponent(JSON.stringify(r)) });
  } catch (e) { segno('?'); }
});
