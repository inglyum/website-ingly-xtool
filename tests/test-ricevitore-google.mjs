/* Ricevitore Google: preventivi, file e iscrizioni arrivano sul Google del titolare. */
import { readFileSync } from 'node:fs';
import { RE_RICEVITORE, urlRicevitore, inviaRicevitore } from '../assets/js/ricevitore-google.js';
const js = readFileSync('assets/js/forms.js', 'utf8'), rg = readFileSync('assets/js/ricevitore-google.js', 'utf8');
const ad = readFileSync('admin.html', 'utf8'), gs = readFileSync('tools/ricevitore-google/Codice.gs', 'utf8');
const fb = readFileSync('assets/js/app.fallback.js', 'utf8');
let ok = 0, ko = 0; const t = (n, c) => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n); };
const U = 'https://script.google.com/macros/s/AKfycbx' + 'A'.repeat(60) + '/exec';
t('indirizzo valido riconosciuto', urlRicevitore({ moduli: { googleScript: U } }) === U);
t('indirizzi non Google rifiutati', ['', 'https://evil.example/macros/s/x/exec', 'http://script.google.com/macros/s/' + 'A'.repeat(30) + '/exec', U + '?x=1', U.replace('/exec', '/dev')].every(u => !RE_RICEVITORE.test(u)));
t('senza indirizzo → nessun ricevitore (resta FormSubmit)', urlRicevitore({}) === '' && urlRicevitore({ moduli: {} }) === '');
t('il sito prova prima il ricevitore Google', js.indexOf('urlRicevitore(CONFIG)') > 0 && js.indexOf('urlRicevitore(CONFIG)') < js.indexOf('const url=endpoint(key)'));
t('se Google non risponde: WhatsApp con i dati, mai richiesta persa in silenzio', /if\(esito\.ok\)[\s\S]{0,400}else\{[\s\S]{0,200}quoteFallback\(/.test(js));
t('corpo text/plain (niente preflight CORS)', rg.includes("'Content-Type': 'text/plain;charset=utf-8'"));
t('file inviati in base64 con nome e tipo', rg.includes('dati: base64(await f.arrayBuffer())'));
t('campi disattivati e tecnici esclusi', rg.includes("el.disabled || el.type === 'file' || el.name.charAt(0) === '_'"));
t('versione per browser vecchi aggiornata', fb.includes('ingly-ricevitore') || fb.includes('script\\.google\\.com\\/macros'));
/* invio simulato */
{
  let visto = null;
  const finto = async (u, o) => { visto = { u, o }; return { ok: true, json: async () => ({ ok: true, id: 'R1' }) }; };
  const r = await inviaRicevitore(U, { tipo: 'preventivo', campi: { nome: 'A' }, file: [] }, { fetchImpl: finto });
  t('invio: ok solo con conferma del ricevitore', r.ok === true && r.id === 'R1' && visto.o.method === 'POST' && JSON.parse(visto.o.body).campi.nome === 'A');
  const r2 = await inviaRicevitore(U, {}, { fetchImpl: async () => ({ ok: true, json: async () => ({ ok: false, errore: 'vuota' }) }) });
  const r3 = await inviaRicevitore(U, {}, { fetchImpl: async () => { throw new Error('x'); } });
  const r4 = await inviaRicevitore(U, {}, { fetchImpl: async () => ({ ok: false, status: 500 }) });
  t('errore del ricevitore, di rete o HTTP → non risulta inviato', !r2.ok && !r3.ok && !r4.ok);
}
t('Apps Script: registro nel Foglio prima dell\'email', gs.indexOf('foglio.appendRow') > 0 && gs.indexOf('foglio.appendRow') < gs.indexOf('MailApp.sendEmail(opzioni)'));
t('Apps Script: file in Drive + allegati email + rispondi al cliente', gs.includes('sotto.createFile(b)') && gs.includes('opzioni.attachments = blob') && gs.includes('opzioni.replyTo = emailCliente'));
t('Apps Script: nessuna email scritta nel codice (destinatario = account Google)', gs.includes('Session.getEffectiveUser().getEmail()') && !/[\w.]+@gmail\.com/i.test(gs));
t('Apps Script: conferma al cliente a testo fisso e con limiti', gs.includes('MAX_RISPOSTE_AL_GIORNO') && gs.includes('puoiRispondere_(emailCliente)'));
t('Apps Script: anti-spam e limiti dimensione', gs.includes('if (dati.honey)') && gs.includes('MAX_BYTE_TOTALI') && gs.includes('MAX_FILE'));
t('pannello: campo indirizzo, verifica, prova con file, guida', ad.includes('data-b="CONFIG.moduli.googleScript"') && ad.includes('id="grVerifica"') && ad.includes('id="grProva"') && ad.includes("tipo:'prova'") && ad.includes('id="grCopia"'));
t('pannello: con ricevitore collegato sparisce l\'avviso grave', ad.includes('fsOk=grOk||'));
t('nessuna chiave segreta nel sito (regola 6)', !/api[_-]?key\s*[:=]\s*['"][A-Za-z0-9]{16,}/i.test(js + rg));
console.log(`\n=========== RICEVITORE GOOGLE: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
