/* PAGINA BUSINESS: FOTO DAL PANNELLO + «INGLY CREATIVITÀ» (2026-12-01)
   Richiesta del titolare: le immagini della pagina Business si cambiano dal
   pannello, e serve uno spazio per corsi di gruppo, scuole, gruppi e le
   macchine al lavoro, con le foto che inserisce lui.

   Dati (tutti modificabili nel pannello → Sezione Business):
   - CONFIG.bizHero            foto grande in alto (vuoto = quella di partenza)
   - BIZ[i][3]                 foto del servizio i (vuoto = illustrazione)
   - VERTICALI[k].img          foto del settore (vuoto = illustrazione)
   - ATTIVITA = { attivo, eyebrow, titolo, sottotitolo, schede:[{ id, icona,
       titolo, testo, img }] }  la sezione delle attività di gruppo

   Regole: solo foto locali img/… (niente indirizzi esterni né codice); srcset
   solo con le varianti che esistono (MV, regola 2); nessuna animazione sulle
   immagini (regola 1); i testi scritti nel pannello sono testo, mai markup. */

/* le illustrazioni di partenza (assets/images/business-editorial/<id>.svg) */
export const ILLUSTRAZIONI_SERVIZI = ['targhe-professionali', 'gadget-aziendali', 'qr-menu-branding', 'produzione-conto-terzi', 'incisioni-industriali', 'prototipazione-laser'];
export const ILLUSTRAZIONI_SETTORI = ['ristoranti', 'uffici-studi', 'hotel', 'eventi-aziendali'];
export const HERO_BASE = 'img/cat-b2b.webp';

export const valida = p => typeof p === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(p) && !p.includes('..');
const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const lingua = (x, L) => (x && typeof x === 'object') ? String(x[L] || x.it || x.en || '') : String(x || '');
const ver = () => (typeof window !== 'undefined' && window.INGLY && window.INGLY.__v) || 0;
const conV = p => p + (p.includes('?') ? '' : '?v=' + ver());

/** srcset con le sole varianti presenti in MV (o ''). */
export function srcsetDi(p, mv) {
  const w = mv && !Array.isArray(mv) && typeof mv === 'object' ? mv[p] : null;
  const v = Array.isArray(w) ? w.filter(x => x === 400 || x === 800) : [];
  if (!v.length || !/\.webp$/i.test(p)) return '';
  return v.map(x => conV(p.replace(/\.webp$/i, '-' + x + '.webp')) + ' ' + x + 'w').concat(conV(p) + ' 1600w').join(', ');
}

/** <img> di una foto caricata dal titolare (stesse misure delle illustrazioni, 3:2). */
export function imgFoto(p, alt, { base = '', mv = {}, sizes = '(max-width:640px) 92vw, 420px', w = 1200, h = 800 } = {}) {
  if (!valida(p)) return '';
  const pre = String(base || '').replace(/\/+$/, '');
  const ss = srcsetDi(p, mv);
  /* come le illustrazioni: percorso dalla radice del sito, così funziona
     anche nelle pagine di settore (/business/ristoranti) */
  const sset = ss ? ' srcset="' + esc(ss.split(', ').map(x => pre + '/' + x).join(', ')) + '" sizes="' + esc(sizes) + '"' : '';
  return '<img src="' + esc(pre + '/' + conV(p)) + '"' + sset + ' alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async">';
}

/* ---------- foto grande in alto ---------- */
/** Applica CONFIG.bizHero alla figura in alto (scritta nella pagina). */
export function applicaHero(cfg, L = 'it', doc = document) {
  const fig = doc.querySelector('#page-business .signature-b2b-visual');
  if (!fig) return false;
  const img = fig.querySelector('img'), cap = fig.querySelector('figcaption');
  const p = cfg && cfg.bizHero;
  if (!img || !valida(p)) return false;
  const mv = (window.INGLY && window.INGLY.MV) || {};
  if (img.getAttribute('src') !== p && img.getAttribute('src') !== conV(p)) {
    const ss = srcsetDi(p, mv);
    if (ss) img.setAttribute('srcset', ss); else img.removeAttribute('srcset');
    img.setAttribute('src', conV(p));
  }
  img.setAttribute('alt', L === 'en' ? 'INGLY DESIGN business work' : 'Lavori INGLY DESIGN per aziende');
  /* la didascalia «immagine dimostrativa» vale solo per la foto di partenza */
  if (cap) cap.hidden = true;
  return true;
}

/* ---------- servizi e settori ---------- */
export function coperturaServizio(b, i, { L = 'it', base = '', mv = {}, illustrazione }) {
  const titolo = lingua(b && b[1], L);
  const foto = b && valida(b[3]) ? imgFoto(b[3], titolo, { base, mv }) : '';
  if (foto) return '<figure class="ingly-biz-cover ingly-biz-cover--foto">' + foto + '</figure>';
  return typeof illustrazione === 'function' ? illustrazione(i, titolo) : '';
}

/* ---------- INGLY Creatività: attività di gruppo ---------- */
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
