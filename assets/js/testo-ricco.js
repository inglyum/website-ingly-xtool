/* =========================================================================
   DESCRIZIONE PRODOTTO LEGGIBILE — 2026-12-13
   Le descrizioni scritte nel pannello usano già «## Titolo», «- voce» e
   «**grassetto**», ma la scheda le mostrava come testo crudo (si vedevano i
   cancelletti). Qui diventano titoli, elenchi e grassetti.
   Sicuro per costruzione: tutto il testo viene prima "escapato", poi si
   aggiungono SOLO <h3>, <ul>/<li>, <p>, <br> e <strong>. Niente link, niente
   HTML scritto a mano: una descrizione non può iniettare nulla nella pagina.
   ========================================================================= */
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

export function descHtml(testo){
  const out = []; let par = [], lista = null;
  const chiudiPar = () => { if(par.length){ out.push('<p>' + par.map(inline).join('<br>') + '</p>'); par = []; } };
  const chiudiLista = () => { if(lista){ out.push('<ul>' + lista.map(x => '<li>' + inline(x) + '</li>').join('') + '</ul>'); lista = null; } };
  for(const riga of String(testo == null ? '' : testo).replace(/\r/g, '').split('\n')){
    const s = riga.trim(); let m;
    if(!s){ chiudiPar(); chiudiLista(); continue; }
    if((m = s.match(/^#{1,4}\s+(.+)$/))){ chiudiPar(); chiudiLista(); out.push('<h3>' + inline(m[1]) + '</h3>'); continue; }
    if((m = s.match(/^[-•*]\s+(.+)$/))){ chiudiPar(); (lista = lista || []).push(m[1]); continue; }
    chiudiLista(); par.push(s);
  }
  chiudiPar(); chiudiLista();
  return out.join('');
}

/* Lo stesso testo senza segni di formattazione (meta description, dati per Google). */
export function descPiana(testo){
  return String(testo == null ? '' : testo).replace(/\r/g, '')
    .split('\n').map(r => r.trim().replace(/^#{1,4}\s+/, '').replace(/^[-•*]\s+/, '• ').replace(/\*\*(.+?)\*\*/g, '$1'))
    .filter(Boolean).join('\n');
}
