/* Il ponte tra il pannello INGLY e l'estensione. Gira solo nella pagina del pannello. */
document.documentElement.dataset.inglyLettore = chrome.runtime.getManifest().version;
window.addEventListener('message', async e => {
  const m = e.data;
  if (e.source !== window || e.origin !== location.origin || !m || m.ingly !== 'lettore-chiedi') return;
  let r;
  try { r = await chrome.runtime.sendMessage({ op: m.op, url: m.url }); } catch (x) { r = { errore: 'Estensione aggiornata o spenta: ricarica la pagina del pannello.' }; }
  window.postMessage({ ingly: 'lettore-risposta', id: m.id, r }, location.origin);
});
chrome.runtime.onMessage.addListener((m, _s, rispondi) => {
  if (m && m.op === 'arrivo') { window.postMessage({ ingly: 'lettore-arrivo', r: m.r }, location.origin); rispondi(true); }
});
