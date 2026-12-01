/* «CREARE INSIEME»: CORSI DI GRUPPO, SCUOLE, GRUPPI — pagina Corsi (2026-12-01)
   Richiesta del titolare: riquadri con le sue foto per corsi di gruppo,
   creatività per le scuole, attività per gruppi e le macchine al lavoro.
   Stanno nella pagina Corsi (INGLY Academy), non in Business: sono corsi.

   Dati: content.json → ATTIVITA = { attivo, eyebrow, titolo, sottotitolo,
   schede:[{ id, icona, titolo, testo, img }] }, modificabili nel pannello →
   Materiali, macchine, corsi → «Corsi di gruppo e scuole».
   Regole: solo foto locali, srcset dalle varianti esistenti (regola 2),
   nessuna animazione sulle immagini (regola 1), testi trattati come testo. */
import { imgFoto } from './business-ui.js';

const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const lingua = (x, L) => (x && typeof x === 'object') ? String(x[L] || x.it || x.en || '') : String(x || '');

export const ATTIVITA_BASE = {
  attivo: true,
  eyebrow: { it: 'INGLY Creatività', en: 'INGLY Creativity' },
  titolo: { it: 'Creare insieme.', en: 'Making things together.' },
  sottotitolo: { it: 'Corsi di gruppo, laboratori per le scuole e attività per gruppi: piccoli progetti da pensare e realizzare insieme, con le macchine del nostro laboratorio. Date, programma e numero di partecipanti li concordiamo con te.',
    en: 'Group courses, school workshops and group activities: small projects to design and make together, with the machines in our workshop. Dates, programme and group size are agreed with you.' },
  schede: [
    { id: 'corsi-di-gruppo', icona: '🎓', img: '',
      titolo: { it: 'Corsi di gruppo', en: 'Group courses' },
      testo: { it: 'Impariamo insieme a usare laser e stampa UV: dal file al primo pezzo finito, ognuno con il suo progetto.', en: 'Learn laser and UV printing together: from the file to the first finished piece, each with their own project.' } },
    { id: 'scuole', icona: '🏫', img: '',
      titolo: { it: 'Creatività per le scuole', en: 'Creativity for schools' },
      testo: { it: 'Laboratori per classi e insegnanti: piccoli oggetti da disegnare e realizzare insieme, pensati per l\'età dei ragazzi.', en: 'Workshops for classes and teachers: small objects to design and make together, tailored to the students\' age.' } },
    { id: 'gruppi', icona: '🤝', img: '',
      titolo: { it: 'Gruppi, associazioni e aziende', en: 'Groups, associations and companies' },
      testo: { it: 'Un pomeriggio creativo per team, associazioni e amici: un progetto comune e un pezzo da portare a casa.', en: 'A creative afternoon for teams, associations and friends: a shared project and a piece to take home.' } },
    { id: 'macchine', icona: '◇', img: '',
      titolo: { it: 'Le macchine al lavoro', en: 'The machines at work' },
      testo: { it: 'Vedi da vicino le macchine xTool del laboratorio: come tagliano, incidono e stampano, e quale fa per te.', en: 'See the xTool machines in our workshop up close: how they cut, engrave and print, and which one suits you.' } },
  ],
};

/** La sezione com'è nei dati, ripulita: niente schede senza titolo, id sicuri. */
export function attivita(A) {
  const a = A && typeof A === 'object' && !Array.isArray(A) ? A : ATTIVITA_BASE;
  const schede = (Array.isArray(a.schede) ? a.schede : []).filter(s => s && typeof s === 'object' && lingua(s.titolo, 'it').trim())
    .map((s, i) => ({ ...s, id: /^[a-z0-9-]+$/.test(String(s.id || '')) ? s.id : 'attivita-' + (i + 1) }));
  return { ...ATTIVITA_BASE, ...a, schede, attivo: a.attivo !== false && schede.length > 0 };
}

export function numeroWhatsApp(cfg = {}) {
  const n = String((cfg.whatsappFab && cfg.whatsappFab.numero) || cfg.whatsapp || '393296904627').replace(/\D/g, '');
  return n || '393296904627';
}

export function htmlAttivita(A, { L = 'it', base = '', mv = {}, cfg = {} } = {}) {
  const a = attivita(A);
  if (!a.attivo) return '';
  const wa = numeroWhatsApp(cfg);
  const msg = t => 'https://wa.me/' + wa + '?text=' + encodeURIComponent((L === 'en' ? 'Hi INGLY, I would like information about: ' : 'Ciao INGLY, vorrei informazioni su: ') + t);
  const carte = a.schede.map((s, i) => {
    const t = lingua(s.titolo, L), foto = imgFoto(s.img, t, { base, mv, sizes: '(max-width:640px) 92vw, (max-width:980px) 46vw, 300px', w: 1200, h: 900 });
    return '<article class="ingly-gruppi__card reveal" style="transition-delay:' + (i * 0.06).toFixed(2) + 's">'
      + '<figure class="ingly-gruppi__media' + (foto ? '' : ' ingly-gruppi__media--vuota') + '">'
      + (foto || '<span class="ingly-gruppi__icona" aria-hidden="true">' + esc(s.icona || '✦') + '</span>') + '</figure>'
      + '<div class="ingly-gruppi__body"><h3>' + esc(t) + '</h3><p>' + esc(lingua(s.testo, L)) + '</p>'
      + '<a class="ingly-gruppi__link vert-go" href="' + esc(msg(t)) + '" target="_blank" rel="noopener noreferrer">' + (L === 'en' ? 'Ask on WhatsApp' : 'Chiedi su WhatsApp') + ' <i class="arr" aria-hidden="true">→</i></a></div>'
      + '</article>';
  }).join('');
  return '<section class="ingly-gruppi" aria-labelledby="inglyGruppiTitolo">'
    + '<div class="ingly-gruppi__head reveal"><span class="eyebrow">' + esc(lingua(a.eyebrow, L)) + '</span>'
    + '<h2 id="inglyGruppiTitolo">' + esc(lingua(a.titolo, L)) + '</h2>'
    + '<p>' + esc(lingua(a.sottotitolo, L)) + '</p></div>'
    + '<div class="ingly-gruppi__grid">' + carte + '</div>'
    + '<div class="hero-ctas ingly-gruppi__cta reveal">'
    + '<a class="btn btn-primary magnetic" href="' + esc(msg(L === 'en' ? 'a group activity' : 'un\'attività di gruppo')) + '" target="_blank" rel="noopener noreferrer">' + (L === 'en' ? 'Plan an activity' : 'Organizza un\'attività') + ' <span class="arr">→</span></a>'
    + '<button type="button" class="btn btn-ghost magnetic" data-action="go" data-arg="quote">' + (L === 'en' ? 'Request a quote' : 'Richiedi preventivo') + '</button>'
    + '</div></section>';
}
