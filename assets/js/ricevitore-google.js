/* ============ RICEVITORE GOOGLE ============
   Invio dei moduli (preventivo, newsletter) al ricevitore installato sul
   Google del titolare (tools/ricevitore-google/Codice.gs): la richiesta
   finisce in un Foglio, i file in Drive e arriva un'email.
   L'indirizzo dello script è pubblico come quello di un modulo: nessuna
   chiave nel sito (regola 6). Il corpo è JSON inviato come text/plain, così
   il browser non fa la richiesta preliminare CORS che Apps Script non gestisce. */

export const RE_RICEVITORE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,200}\/exec$/;

export function urlRicevitore(cfg){
  const u = String((((cfg || {}).moduli) || {}).googleScript || '').trim();
  return RE_RICEVITORE.test(u) ? u : '';
}

function base64(buf){
  const b = new Uint8Array(buf); let s = '';
  for(let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(s);
}

/* campi del modulo (esclusi file, campi disattivati e campi tecnici "_") */
export function campiModulo(form){
  const out = {};
  form.querySelectorAll('input,select,textarea').forEach(el => {
    if(!el.name || el.disabled || el.type === 'file' || el.name.charAt(0) === '_') return;
    if((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
    const v = String(el.value || '').trim();
    if(!v) return;
    out[el.name] = out[el.name] ? out[el.name] + ', ' + v : v;
  });
  return out;
}

export async function fileModulo(form){
  const lista = [];
  for(const input of form.querySelectorAll('input[type="file"]')){
    if(input.disabled) continue;
    for(const f of [...(input.files || [])]){
      lista.push({ nome: f.name, tipo: f.type || 'application/octet-stream', dati: base64(await f.arrayBuffer()) });
    }
  }
  return lista;
}

export async function pacchettoRichiesta(form, { tipo = 'preventivo', lingua = 'it', oggetto = '', pagina = '' } = {}){
  const honey = form.querySelector('[name="_honey"]');
  return {
    tipo, lingua, oggetto, pagina,
    honey: honey ? String(honey.value || '') : '',
    campi: campiModulo(form),
    file: await fileModulo(form)
  };
}

/* Risponde { ok:true, id } solo se il ricevitore conferma davvero. */
export async function inviaRicevitore(url, pacchetto, { fetchImpl = fetch, attesa = 90000 } = {}){
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), attesa) : null;
  try{
    const r = await fetchImpl(url, {
      method: 'POST', redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(pacchetto),
      signal: ctrl ? ctrl.signal : undefined
    });
    if(!r.ok) return { ok: false, errore: 'http ' + r.status };
    const j = await r.json();
    return j && j.ok === true ? { ok: true, id: String(j.id || '') } : { ok: false, errore: String((j && j.errore) || 'risposta') };
  }catch(e){
    return { ok: false, errore: 'rete' };
  }finally{
    if(timer) clearTimeout(timer);
  }
}
