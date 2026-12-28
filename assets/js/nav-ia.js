/* ============ ARCHITETTURA DELL'INFORMAZIONE ============

   Il problema, detto in una riga: tredici voci allineate in una barra non
   sono una navigazione, sono un indice. Chi arriva legge «molte cose
   interessanti» invece di «un'azienda organizzata», e non perché manchi
   qualcosa — perché c'è tutto, allo stesso livello.

   Qui le destinazioni restano TUTTE. Cambia solo come si presentano:
   cinque famiglie, ognuna con una ragione di esistere che si spiega in
   mezza frase.

       SHOP      cosa puoi comprare già fatto
       LAB       di cosa è fatto e con cosa lo facciamo
       ACADEMY   imparare a farlo da soli
       BUSINESS  se compri per un'azienda
       STUDIO    chi siamo e cosa abbiamo già fatto

   I pannelli non sono scritti a mano: le voci arrivano dai dati del sito —
   categorie, materiali, tecnologie, macchine, settori. Un materiale nuovo
   compare nel menu senza che nessuno tocchi il menu.

   Funzioni pure: nessun DOM. Verificate in tests/test-nav-ia.mjs. */

import * as CL from './collezioni.js';
import * as FORN from './forniture.js';
import { schedeMacchine } from './macchine-xtool.js';
import { segmentoMacchina } from './indirizzo-prodotto.js';

const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const L10n = (v, L = 'it') => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  return String(v[L] || v.it || v.en || '');
};

/* LE SETTE FAMIGLIE, ordinate per obiettivo di chi arriva.
   `rotta` è dove porta il titolo della famiglia stessa: un gruppo che non
   si può aprire cliccando è una trappola per chi usa la tastiera, e un
   sottomenu senza una pagina propria non ha un canonico.

   Prima erano cinque, e mettevano sullo stesso piano cose di natura
   diversa: «Lab» conteneva materiali, tecnologie E macchine — tre mondi
   commerciali distinti dentro una tendina sola — mentre i file digitali,
   che si vendono, non avevano una voce propria e stavano in fondo a una
   colonna. «Studio» (chi siamo, portfolio, FAQ, contatti) occupava una
   delle cinque posizioni della barra per contenuti che nessuno cerca
   prima di aver deciso di comprare: ora vive nel piè di pagina e nel
   cassetto mobile.

   PERSONALIZZA è `condizionata`: compare solo se almeno un prodotto è
   marcato «si personalizza» nell'Admin. Una voce di menu verso una pagina
   vuota è peggio di una voce che non c'è. */
export const FAMIGLIE = [
  { id: 'shop', rotta: 'shop', n: { it: 'Shop', en: 'Shop' },
    claim: { it: 'Creazioni, collezioni e file digitali.', en: 'Creations, collections and digital files.' } },
  { id: 'personalizza', rotta: 'personalizza', n: { it: 'Personalizza', en: 'Customise' },
    claim: { it: 'Un pezzo unico, dalla tua idea.', en: 'A one-off piece, designed with you.' } },
  { id: 'materiali', rotta: 'materiali', n: { it: 'Materiali', en: 'Materials' },
    claim: { it: 'Scegli la superficie: il laser fa il resto.', en: 'Find the right surface for your idea.' } },
  { id: 'business', rotta: 'business', n: { it: 'Business', en: 'Business' },
    claim: { it: 'Creazioni e lavorazioni per le aziende.', en: 'Corporate personalization and production.' } },
  { id: 'xtool', rotta: 'macchine', n: { it: 'Lab', en: 'Lab' },
    claim: { it: 'Macchine xTool, demo e assistenza.', en: 'xTool machines, demos and support.' } },
  /* 2026-11-28, richiesta del titolare: i corsi hanno una voce propria. */
  { id: 'academy', rotta: 'academy', n: { it: 'Corsi', en: 'Courses' },
    claim: { it: 'Impara le xTool, passo dopo passo.', en: 'Learn xTool machines, step by step.' } },
  /* Mondo xTool: la pagina pilastro /xtool/ (statica, generata dalla build):
     `url` è il vero indirizzo, `statica` evita che il router della SPA la intercetti. */
  { id: 'mondo', rotta: 'xtool', url: 'xtool/', statica: true, n: { it: 'Mondo xTool', en: 'xTool world' },
    claim: { it: 'Guide gratuite, demo, assistenza e recensioni.', en: 'Free guides, demos, support and reviews.' } }
];

/* IMMAGINI DEL MENU (cassetto mobile e pannelli): una per famiglia.
   Si cambiano dal pannello, Admin → Temi e sfondi → «Immagini del menu»,
   salvate in CONFIG.menuImmagini = { shop: "img/…webp", … }. Finché il
   titolare non carica le sue, valgono queste: lavori INGLY e foto
   ufficiali xTool già presenti nel sito. Solo percorsi img/… */
export const IMMAGINI_MENU = {
  shop: 'img/port-22.webp',
  personalizza: 'img/port-10.webp',
  materiali: 'img/material-legno.webp',
  business: 'img/cat-b2b.webp',
  xtool: 'img/cat-custom.webp',
  academy: 'img/xtool-c1-uso.webp',
  mondo: 'img/xtool-x1.webp'
};
/** Dove porta il nome di una famiglia (le pagine statiche hanno il loro indirizzo). */
const indirizzo = (f, base) => via(base, f.url || f.rotta);
const navAttr = f => f.statica ? '' : ` data-nav="${esc(f.rotta)}"`;
const percorsoValido = s => typeof s === 'string' && /^img\/[\w\-./]+\.(webp|jpe?g|png)$/i.test(s) && !s.includes('..');
/** L'immagine di una famiglia: quella scelta nel pannello o quella di partenza. */
export function immagineMenu(id, D = {}) {
  const m = D && D.CONFIG && D.CONFIG.menuImmagini;
  const v = m && m[id];
  return percorsoValido(v) ? v : (IMMAGINI_MENU[id] || '');
}
/** Variante 400px solo se esiste davvero (mappa MV, regola 2). */
const piccola = (p, D) => {
  const w = D && D.MV && D.MV[p];
  return Array.isArray(w) && w.includes(400) ? p.replace(/\.(\w+)$/, '-400.$1') : p;
};

/* Le voci che NON stanno nella barra: piè di pagina e cassetto mobile.
   Non sono meno importanti, sono di un altro momento — si cercano dopo
   aver deciso, non prima. */
export const SECONDARIE = [
  { id: 'portfolio', rotta: 'portfolio', n: { it: 'Portfolio', en: 'Portfolio' } },
  { id: 'about', rotta: 'about', n: { it: 'Chi siamo', en: 'About' } },
  { id: 'faq', rotta: 'faq', n: { it: 'Domande frequenti', en: 'FAQ' } },
  { id: 'forniture', rotta: 'forniture', n: { it: 'Forniture per il laser', en: 'Laser supplies' } },
  { id: 'quote', rotta: 'quote', n: { it: 'Contatti e preventivo', en: 'Contact and quote' } }
];

/** Le secondarie da mostrare: «Forniture» solo con l'interruttore dell'Admin acceso. */
export const secondarieVive = (D = {}) => SECONDARIE.filter(v => v.id !== 'forniture' || FORN.visibile(D));

/** La voce «Forniture» nei menu a tendina (Lab e Mondo xTool): c'è solo a
    sezione accesa dall'Admin, così il menu non porta mai a una pagina spenta. */
const voceForniture = (D, base, t) => FORN.visibile(D)
  ? [{ n: t('Forniture per il laser', 'Laser supplies'), href: via(base, 'forniture'), nota: t('per la tua macchina', 'for your machine') }] : [];

/** Quanti prodotti si possono personalizzare, secondo i dati. */
const quantiPersonalizzabili = D =>
  ((D && (D.P || D.PRODUCTS)) || []).filter(p => p && !p.hidden && (p.personalizzabile === true || p.creator === true)).length;

/**
 * Le famiglie da mostrare DAVVERO, per questi dati.
 * Una famiglia condizionata senza contenuto non entra nella barra.
 */
export function famiglieVive(D = {}) {
  return FAMIGLIE; /* Always show every primary landing; the Creator has a request fallback. */
}

const via = (base, p) => String(base || '').replace(/\/+$/, '') + '/' + String(p).replace(/^\/+/, '');

/** Una colonna del pannello: titolo, voci, e dove porta «vedi tutto». */
const col = (titolo, voci, tutto) => ({ titolo, voci: voci.filter(v => v && v.n), tutto });

/** Colonna «Accessori per le tue xTool» (menu Mondo xTool).
 *  2026-12-25: c'è anche senza prodotti, con una voce «Quale xTool hai?» che
 *  porta alle schede delle macchine («accessori in arrivo · chiedici»). Con i
 *  prodotti: una voce per ogni macchina che ne ha, col numero. Sparisce solo
 *  se il titolare spegne la sezione dal pannello. */
export const CAT_ACCESSORI_XTOOL = 'accessori-xtool';
function accessoriXtool(D, L, base, t) {
  const cat = (D.CATS || []).find(c => c && c.id === CAT_ACCESSORI_XTOOL);
  const stato = D.CONFIG && D.CONFIG.accessoriXtool && D.CONFIG.accessoriXtool.stato;
  if (!cat || stato === 'spento') return [];
  const tutti = { n: t('Quale xTool hai?', 'Which xTool do you have?'), href: via(base, 'shop?cat=' + CAT_ACCESSORI_XTOOL) };
  const schede = schedeMacchine(D, L).filter(m => m.conta > 0);
  const voci = schede.length
    ? schede.map(m => ({ n: m.id === 'universale' ? m.n : 'xTool ' + m.n, href: via(base, 'shop?cat=' + CAT_ACCESSORI_XTOOL + '&mx=' + encodeURIComponent(m.id)), nota: String(m.conta) }))
    : [{ n: t('Quale xTool hai?', 'Which xTool do you have?'), href: tutti.href, nota: t('in arrivo', 'coming soon') }];
  return [col(t('Accessori 3D per le tue xTool', '3D accessories for your xTool'), voci,
    schede.length ? { n: t('Tutte le macchine', 'All machines'), href: tutti.href } : undefined)];
}

/**
 * Il contenuto di una famiglia, costruito dai dati veri del sito.
 * @returns {{colonne:Array, evidenza:object|null}}
 */
export function pannello(id, D = {}, { L = 'it', base = '', max = 8 } = {}) {
  const t = (it, en) => (L === 'en' ? en : it);
  const vuoto = { colonne: [], evidenza: null };
  const materiali = (D.MATERIALI && D.MATERIALI.materiali) || [];
  const tecnologie = (D.TECNOLOGIE && D.TECNOLOGIE.tecnologie) || [];
  /* 2026-12-28: solo le pubblicate. Le archiviate (P2S, S1, F1…) stavano ancora
     nel menu, ma il loro indirizzo porta già alla macchina che le sostituisce. */
  const macchine = ((D.MACCHINE && D.MACCHINE.catalogo) || []).filter(m => m && m.stato === 'pubblicato');
  const corsi = (D.CORSI && D.CORSI.corsi) || [];

  if (id === 'shop') {
    const cats = (D.CATS || []).filter(c => c && c.id);
    return {
      colonne: [
        col(t('Categorie', 'Categories'),
          cats.slice(0, max).map(c => ({ n: L10n(c.n, L), href: via(base, 'shop?cat=' + c.id) })),
          { n: t('Tutto il catalogo', 'Full catalogue'), href: via(base, 'shop') }),
        /* Le collezioni arrivano dai dati e sono garantite non vuote.
           Prima questa colonna portava a `shop?coll=regalo` e
           `shop?coll=limited`: due valori che nessun prodotto ha e che lo
           shop non leggeva affatto, quindi due voci del menu principale
           aprivano il catalogo intero come se il filtro non esistesse. */
        col(t('Collezioni', 'Collections'),
          CL.inEvidenza(D, max).map(c => ({
            n: CL.lingua(c.n, L),
            href: via(base, 'shop?coll=' + CL.rifDi(c)),
            nota: String(CL.conta(c, D))
          })),
          { n: t('Tutto il catalogo', 'Full catalogue'), href: via(base, 'shop') }),
        col(t('Oppure', 'Or'), [
          { n: t('Cover con la tua foto · novità', 'Phone cases with your photo · new'), href: via(base, 'prova-cover.html') },
          { n: t('Personalizzati su misura', 'Made to measure'), href: via(base, 'quote') },
          { n: t('File digitali', 'Digital files'), href: via(base, 'digital') },
          { n: t('Generator Studio INGLY', 'INGLY Generator Studio'), href: via(base, 'generatori.html') }
        ])
      ],
      /* In evidenza la novità: la cover con la tua foto, da provare subito
         (prova-cover.html). Il preventivo su misura resta nella colonna «Oppure». */
      evidenza: {
        occhiello: t('Novità · stampa UV', 'New · UV printing'),
        titolo: t('La tua foto, sulla tua cover.', 'Your photo, on your case.'),
        testo: t('Scegli iPhone o Samsung, carica la foto e guardala subito. Provarla è gratis.', 'Pick iPhone or Samsung, upload the photo and see it right away. Trying it is free.'),
        cta: { n: t('Prova la tua cover', 'Try your phone case'), href: via(base, 'prova-cover.html') },
        img: 'img/cover-vetrina-menu.webp'
      }
    };
  }

  if (id === 'materiali') {
    return {
      colonne: [
        col(t('Materiali', 'Materials'),
          materiali.slice(0, max).map(m => ({ n: L10n(m.n, L), href: via(base, 'materiali/' + m.id) })),
          { n: t('Tutti i materiali', 'All materials'), href: via(base, 'materiali') }),
        col(t('Tecnologie', 'Technologies'),
          tecnologie.slice(0, max).map(x => ({ n: L10n(x.n, L), href: via(base, 'tecnologie/' + x.id) })),
          { n: t('Tutte le tecnologie', 'All technologies'), href: via(base, 'tecnologie') })
      ],
      evidenza: {
        occhiello: t('Non sai quale scegliere?', 'Not sure which one?'),
        titolo: t('Si parte da cosa devi fare.', 'Start from what you need to make.'),
        testo: t('Il materiale giusto dipende dall\u2019uso, non dal catalogo.', 'The right material depends on the use, not the catalogue.'),
        cta: { n: t('Trova il materiale', 'Find the material'), href: via(base, 'materiali') }
      }
    };
  }

  if (id === 'xtool') {
    /* Prima quelle che abbiamo davvero: sono le uniche che si possono
       venire a vedere, ed è l'informazione che conta di più. */
    const inOfficina = macchine.filter(m => m && m.inOfficina);
    const altre = macchine.filter(m => m && !m.inOfficina);
    return {
      colonne: [
        col(t('In officina', 'In the workshop'),
          inOfficina.slice(0, max).map(m => ({ n: L10n(m.n, L), href: via(base, 'macchine/' + segmentoMacchina(m)), nota: t('provabile', 'you can try it') })),
          { n: t('Tutta la gamma', 'The whole range'), href: via(base, 'macchine') }),
        /* Qui l'elenco è completo, non tagliato a `max`: una macchina
           pubblicata nascosta dalla fetta sarebbe una pagina che esiste e dal menu
           non si raggiunge. La colonna è un elenco semplice, ci sta. */
        col(t('Il resto della gamma', 'The rest of the range'),
          altre.map(m => ({ n: L10n(m.n, L), href: via(base, 'macchine/' + segmentoMacchina(m)) }))),
        col(t('Esplora il Lab', 'Explore the Lab'), [
          { n: t('Tecnologie di lavorazione', 'Technologies'), href: via(base, 'tecnologie') },
          { n: t('Stampa 3D su misura', 'Custom 3D printing'), href: via(base, 'stampa-3d') },
          { n: t('Academy e corsi', 'Academy and courses'), href: via(base, 'academy') },
          { n: t('Prenota una demo gratuita', 'Book a free demo'), href: via(base, 'demo') },
          { n: t('Assistenza xTool Squad', 'xTool Squad support'), href: via(base, 'macchine') },
          ...voceForniture(D, base, t)
        ])
      ],
      evidenza: {
        occhiello: t('Gratuita', 'Free'),
        titolo: t('Vedila lavorare, poi decidi.', 'See it working, then decide.'),
        testo: t('Ti mostriamo le possibilità in officina, su appuntamento.', 'Explore the possibilities in the workshop by appointment.'),
        cta: { n: t('Prenota la demo', 'Book the demo'), href: via(base, 'demo') }
      }
    };
  }

  if (id === 'academy') {
    const pubblicati = corsi.filter(c => c && c.stato !== 'bozza' && c.stato !== 'archiviato');
    return {
      colonne: [
        col(t('Un corso per ogni xTool', 'A course for every xTool'),
          pubblicati.slice(0, max).map(c => ({ n: L10n(c.n, L), href: via(base, 'academy/' + c.id) })),
          { n: t('Tutti i corsi', 'All courses'), href: via(base, 'academy') }),
        col(t('Come funziona', 'How it works'), [
          { n: t('In laboratorio a Palermo o online', 'In the Palermo workshop or online'), href: via(base, 'academy') },
          { n: t('Prova prima con una demo gratuita', 'Try first with a free demo'), href: via(base, 'demo') },
          { n: t('Le macchine xTool del laboratorio', 'The xTool machines in our workshop'), href: via(base, 'macchine') }
        ]),
        col(t('Impara da qui', 'Start here'), [
          { n: t('Come si lavora ogni tecnologia', 'How each technology works'), href: via(base, 'tecnologie') },
          { n: t('Cosa regge ogni materiale', 'What each material can take'), href: via(base, 'materiali') }
        ])
      ],
      evidenza: pubblicati.length ? {
        occhiello: t('xTool Squad Pro Hub', 'xTool Squad Pro Hub'),
        titolo: t('Impari sulla tua macchina.', 'Learn on your own machine.'),
        testo: t('Dal primo avvio con xTool Studio al primo pezzo da vendere, con chi le usa ogni giorno.', 'From first start-up in xTool Studio to your first piece to sell, with people who use them every day.'),
        cta: { n: t('Scegli il tuo corso', 'Choose your course'), href: via(base, 'academy') }
      } : {
        occhiello: t('In preparazione', 'Coming'),
        titolo: t('Il calendario non è ancora aperto.', 'The calendar is not open yet.'),
        testo: t('I primi percorsi nascono dalle richieste che arrivano.', 'The first courses come from the requests we receive.'),
        cta: { n: t('Dimmi cosa ti serve', 'Tell us what you need'), href: via(base, 'quote') }
      }
    };
  }

  if (id === 'business') {
    const vert = (D.VERTICALI || []).filter(v => v && v.attivo !== false && v.id);
    return {
      colonne: [
        col(t('Il tuo settore', 'Your sector'),
          vert.slice(0, max).map(v => ({ n: L10n(v.n, L), href: via(base, 'business/' + v.id) })),
          { n: t('Tutti i settori', 'All sectors'), href: via(base, 'business') }),
        col(t('Come lavoriamo', 'How we work'), [
          { n: t('Produzione in serie', 'Batch production'), href: via(base, 'business') },
          { n: t('Gadget e regalistica aziendale', 'Corporate gifts'), href: via(base, 'business') },
          { n: t('Prototipi e conto terzi', 'Prototypes and subcontracting'), href: via(base, 'business') },
          { n: t('Materiali per la tua produzione', 'Materials for your production'), href: via(base, 'materiali') }
        ])
      ],
      evidenza: {
        occhiello: t('Lavorazioni per aziende', 'Made for businesses'),
        titolo: t('Dicci quantità e tempi.', 'Tell us quantity and timing.'),
        testo: t('Il preventivo aziendale è un modulo diverso: chiede quello che serve davvero.', 'The business quote asks what actually matters.'),
        cta: { n: t('Preventivo aziendale', 'Business quote'), href: via(base, 'quote?tipo=azienda') }
      }
    };
  }

  if (id === 'mondo') {
    return {
      colonne: [
        /* Le guide per prime (2026-12-26): devono trovarsi subito. Stesso elenco di scripts/guide-ui.mjs. */
        col(t('Guide xTool gratuite', 'Free xTool guides'), [
          { n: t('Quale xTool scegliere', 'Which xTool to choose'), href: via(base, 'quale-xtool-scegliere/') },
          { n: t('xTool O1 Omni: quale versione', 'xTool O1 Omni: which edition'), href: via(base, 'xtool-o1-omni/') },
          { n: t('Manutenzione xTool', 'xTool maintenance'), href: via(base, 'manutenzione-xtool/') },
          { n: t('Manutenzione O1 Omni', 'O1 Omni maintenance'), href: via(base, 'xtool-o1-omni/manutenzione/') }
        ], { n: t('Tutte le guide', 'All guides'), href: via(base, 'xtool/#guide') }),
        col(t('Il tuo Pro Hub a Palermo', 'Your Pro Hub in Palermo'), [
          { n: t('Profilo host e recensioni', 'Host profile and reviews'), href: via(base, 'xtool/#host') },
          { n: t('Prenota una demo gratuita', 'Book a free demo'), href: via(base, 'demo') },
          { n: t('Corsi su ogni macchina', 'Courses on every machine'), href: via(base, 'academy') }
        ], { n: t('Tutto il Mondo xTool', 'The whole xTool world'), href: via(base, 'xtool/') }),
        col(FORN.visibile(D) ? t('Assistenza e forniture', 'Support and supplies') : t('Assistenza xTool', 'xTool support'), [
          { n: t('In tutta Italia e in Europa', 'Across Italy and Europe'), href: via(base, 'assistenza-xtool-palermo/') },
          { n: t('Le macchine del laboratorio', 'The machines in our workshop'), href: via(base, 'macchine') },
          ...voceForniture(D, base, t)
        ]),
        /* Accessori stampati in 3D per le xTool (2026-12-17): la colonna c'è solo
           quando nello Shop almeno un accessorio è visibile, così il menu non
           porta mai a una categoria vuota. Una voce per macchina con prodotti. */
        ...accessoriXtool(D, L, base, t)
      ],
      /* In primo piano la xTool O1 Omni (2026-12-25): guida alle 3 versioni da sfogliare e file di prova UV gratis */
      evidenza: {
        occhiello: t('In primo piano · guida gratuita', 'Featured · free guide'),
        titolo: t('xTool O1 Omni: quale delle 3 versioni?', 'xTool O1 Omni: which of the 3 editions?'),
        testo: t('Single UV, Dual-Head UV o UV + DT Fabric a confronto. Guida da sfogliare e file di prova UV da scaricare gratis.', 'Single UV, Dual-Head UV or UV + DT Fabric compared. Guide to read online and UV test files.'),
        img: 'img/xtool-o1-uv.webp',
        cta: { n: t('Leggi la guida O1 Omni', 'Read the O1 Omni guide'), href: via(base, 'xtool-o1-omni/') }
      }
    };
  }

  if (id === 'personalizza') {
    /* Nessuna colonna: è un collegamento diretto. La voce compare solo se
       c'è qualcosa da personalizzare (famiglieVive), quindi qui non serve
       nessun rimedio per il caso vuoto. */
    return vuoto;
  }

  if (id === 'digital') {
    const dig = (D.DIG || []).filter(d => d && d.id != null);
    const formati = [...new Set(dig.flatMap(d => Array.isArray(d.f) ? d.f : []))];
    return {
      colonne: [
        col(t('I file', 'The files'),
          dig.slice(0, max).map(d => ({ n: L10n(d.n, L), href: via(base, 'digital') })),
          { n: t('Tutti i file', 'All files'), href: via(base, 'digital') }),
        /* I formati arrivano dai file che esistono: un elenco scritto a
           mano prometterebbe tipi che nessun file fornisce. */
        col(t('Formati disponibili', 'Available formats'),
          formati.slice(0, max).map(f => ({ n: f, href: via(base, 'digital') }))),
        col(t('Strumenti creativi', 'Creative tools'), [
          { n: t('Generator Studio INGLY', 'INGLY Generator Studio'), href: via(base, 'generatori.html'), nota: 'SVG' },
          { n: t('Scatole, tag e forme', 'Boxes, tags & shapes'), href: via(base, 'generatori.html') }
        ])
      ],
      evidenza: {
        occhiello: t('Licenza d\u2019uso', 'Usage licence'),
        titolo: t('Si scaricano e si usano.', 'Download and use.'),
        testo: t('Compatibilit\u00e0 e materiali consigliati su ogni scheda.', 'Compatibility and suggested materials on each file.'),
        cta: { n: t('Vai ai file', 'Go to the files'), href: via(base, 'digital') }
      }
    };
  }

  return vuoto;
}

/** Tutte le destinazioni raggiungibili dal menu: serve ai test. */
export function destinazioni(D = {}, opt = {}) {
  const out = [];
  /* Le secondarie contano: sono uscite dalla barra, non dal sito. Vivono
     nel cassetto mobile e nel piè di pagina, e se sparissero da qui una
     pagina indicizzata resterebbe senza nessun collegamento interno. */
  for (const v of secondarieVive(D)) out.push('/' + v.rotta);
  for (const f of famiglieVive(D)) {
    out.push('/' + f.rotta);
    const p = pannello(f.id, D, opt);
    for (const c of p.colonne) {
      for (const v of c.voci) out.push(v.href);
      if (c.tutto) out.push(c.tutto.href);
    }
    if (p.evidenza && p.evidenza.cta) out.push(p.evidenza.cta.href);
  }
  return [...new Set(out)];
}

/* ---------- markup ---------- */

/** La barra: le famiglie vive, e nient'altro. */
export function barraHtml(D, { L = 'it', base = '', attiva = '' } = {}) {
  return famiglieVive(D).map(f => {
    const p = pannello(f.id, D, { L, base });
    const apribile = p.colonne.length > 0;
    const qui = attiva && (attiva === f.id || attiva === f.rotta);
    /* Il TESTO è un link e basta: un clic ci porta. La freccia è un
       PULSANTE separato, fratello del link, non annidato dentro — un
       bottone dentro un link non è markup valido e i lettori di schermo
       lo annunciano a caso.
       Prima il clic sul link veniva annullato con preventDefault() per
       aprire il pannello: chi voleva lo Shop doveva prima scegliere una
       sottosezione. */
    return `<span class="ia-gruppo${qui ? ' qui' : ''}">
      <a class="ia-voce${f.statica ? ' ia-voce--xtool' : ''}" href="${esc(indirizzo(f, base))}"${navAttr(f)} data-fam="${esc(f.id)}"
        ${qui ? 'aria-current="page"' : ''}>${esc(L10n(f.n, L))}</a>
      ${apribile ? `<button type="button" class="ia-freccia" data-apri="${esc(f.id)}"
        aria-haspopup="true" aria-expanded="false" aria-controls="ia-pan-${esc(f.id)}"
        aria-label="${esc(L === 'en' ? 'Open the ' + L10n(f.n, L) + ' menu' : 'Apri il menu ' + L10n(f.n, L))}"><i class="ia-caret" aria-hidden="true"></i></button>` : ''}
    </span>`;
  }).join('');
}

/** Il pannello editoriale di una famiglia. */
export function pannelloHtml(f, D, { L = 'it', base = '' } = {}) {
  const p = pannello(f.id, D, { L, base });
  if (!p.colonne.length) return '';
  const colonne = p.colonne.map(c => `
    <div class="ia-col">
      <p class="ia-col-tit">${esc(c.titolo)}</p>
      <ul class="ia-lista">
        ${c.voci.map(v => `<li><a href="${esc(v.href)}">${esc(v.n)}${v.nota ? `<em>${esc(v.nota)}</em>` : ''}</a></li>`).join('')}
      </ul>
      ${c.tutto ? `<a class="ia-tutto" href="${esc(c.tutto.href)}">${esc(c.tutto.n)} <i class="arr">→</i></a>` : ''}
    </div>`).join('');

  /* un riquadro può portare la sua immagine (la cover nello Shop), salvo che il
     titolare abbia scelto un'immagine per quel menu nel pannello */
  const scelta = D && D.CONFIG && D.CONFIG.menuImmagini && D.CONFIG.menuImmagini[f.id];
  const evImg = (!scelta && p.evidenza && percorsoValido(p.evidenza.img)) ? p.evidenza.img : immagineMenu(f.id, D);
  const ev = p.evidenza ? `
    <aside class="ia-evidenza${evImg ? ' ia-evidenza--img' : ''}">
      ${evImg ? `<img class="ia-ev-img" src="${esc(via(base, piccola(evImg, D)))}" alt="" width="400" height="300" loading="lazy" decoding="async">` : ''}
      <p class="ia-ev-occhiello">${esc(p.evidenza.occhiello)}</p>
      <p class="ia-ev-tit">${esc(p.evidenza.titolo)}</p>
      <p class="ia-ev-testo">${esc(p.evidenza.testo)}</p>
      <a class="ia-ev-cta" href="${esc(p.evidenza.cta.href)}">${esc(p.evidenza.cta.n)} <i class="arr">→</i></a>
    </aside>` : '';

  return `<div class="ia-pannello" id="ia-pan-${esc(f.id)}" data-fam="${esc(f.id)}" role="region"
            aria-label="${esc(L10n(f.n, L))}" hidden>
    <div class="wrap ia-pannello-in">
      <div class="ia-colonne" data-col="${p.colonne.length}">${colonne}</div>
      ${ev}
    </div>
  </div>`;
}

/** Il cassetto mobile: le stesse famiglie, aperte a fisarmonica, più le
 *  voci secondarie che nella barra non entrano. */

/** Il cassetto mobile: le stesse famiglie, aperte a fisarmonica, più le
 *  voci secondarie che nella barra non entrano. */
export function cassettoHtml(D, { L = 'it', base = '' } = {}) {
  /* Ogni famiglia ha la sua immagine (decorativa: il nome è già nel link)
     e la sua frase: chi apre il menu dal telefono capisce dove va prima di
     toccare. Il NOME resta il link, come prima. */
  const img = f => { const s = immagineMenu(f.id, D); return s ? `<img class="dr-img" src="${esc(via(base, piccola(s, D)))}" alt="" width="400" height="400" loading="lazy" decoding="async">` : ''; };
  const nome = f => `${img(f)}<span class="dr-txt"><span class="dr-nome">${esc(L10n(f.n, L))}</span><small class="dr-frase">${esc(L10n(f.claim, L))}</small></span>`;
  return famiglieVive(D).map(f => {
    const p = pannello(f.id, D, { L, base });
    const voci = p.colonne.flatMap(c => [...c.voci, ...(c.tutto ? [c.tutto] : [])]);
    if (!voci.length) {
      return `<div class="dr-item dr-item--img"><a class="dr-fam" href="${esc(indirizzo(f, base))}"${navAttr(f)}>${nome(f)}</a></div>`;
    }
    /* Due controlli distinti, affiancati: il NOME porta alla pagina, la
       freccia apre i sottolink. Prima il nome era un pulsante che apriva
       soltanto: dal cassetto del telefono alla pagina Shop non ci si
       arrivava affatto — si poteva solo scendere in una sottosezione. */
    return `<div class="dr-item dr-item--img">
      <div class="dr-riga">
        <a class="dr-fam" href="${esc(indirizzo(f, base))}"${navAttr(f)}>${nome(f)}</a>
        <button type="button" class="dr-freccia" aria-expanded="false" data-apri="dr-${esc(f.id)}"
          aria-controls="dr-${esc(f.id)}"
          aria-label="${esc(L === 'en' ? 'Show the ' + L10n(f.n, L) + ' sections' : 'Mostra le sezioni di ' + L10n(f.n, L))}"
          data-open-label="${esc(L === 'en' ? 'Show the ' + L10n(f.n, L) + ' sections' : 'Mostra le sezioni di ' + L10n(f.n, L))}"
          data-close-label="${esc(L === 'en' ? 'Hide the ' + L10n(f.n, L) + ' sections' : 'Nascondi le sezioni di ' + L10n(f.n, L))}"><i class="dr-piu" aria-hidden="true"></i></button>
      </div>
      <div class="dr-sub" id="dr-${esc(f.id)}">
        ${p.colonne.map(c => `
          <p class="dr-col-tit">${esc(c.titolo)}</p>
          ${c.voci.map(v => `<a href="${esc(v.href)}">${esc(v.n)}</a>`).join('')}
          ${c.tutto ? `<a class="dr-tutto" href="${esc(c.tutto.href)}">${esc(c.tutto.n)} →</a>` : ''}`).join('')}
      </div>
    </div>`;
  }).join('') + `<div class="dr-sec">
    <p class="dr-col-tit">${L === 'en' ? 'The studio' : 'Lo studio'}</p>
    ${secondarieVive(D).map(v => `<a href="${esc(via(base, v.rotta))}" data-nav="${esc(v.rotta)}">${esc(L10n(v.n, L))}</a>`).join('')}
  </div>`;
}
