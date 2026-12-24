/* TITOLI E DESCRIZIONI DELLE PAGINE DEL SITO — una sola fonte (2026-12-23).

   Prima tutte le pagine (catalogo, business, portfolio, chi siamo, FAQ,
   preventivo, personalizza) usavano la descrizione della home: per Google
   erano sette pagine con lo stesso riassunto, in concorrenza tra loro, e
   «personalizza» aveva come titolo la parola «personalizza».
   Le legge il prerender (pagine statiche, scripts/prerender.mjs e Admin) e
   seo.js (il sito aperto nel browser): così le due versioni non divergono.
   La home resta su config.seo (titolo e descrizione modificabili dall'Admin). */

/* Titoli per Google e per la scheda del browser. Prima nel browser comparivano
   gli slogan delle pagine («Il catalogo.», «La tua identità. La nostra
   precisione.»): belli in pagina, inutili come titolo di un risultato. */
export const TITOLI_PAGINE = {
  it: {
    shop: 'Catalogo: regali personalizzati incisi al laser e stampati in UV',
    digital: 'File digitali per laser e stampa 3D',
    business: 'Per le aziende: gadget, targhe e insegne con il tuo logo',
    portfolio: 'Portfolio: lavori di incisione laser, stampa UV e 3D',
    about: 'Chi siamo: laboratorio laser a Palermo e xTool Squad Pro Hub',
    faq: 'Domande frequenti su incisione laser, stampa UV e 3D',
    quote: 'Preventivo gratuito per incisione laser, stampa UV e 3D',
    personalizza: 'Personalizza il tuo regalo: laser, stampa UV e cover con foto',
  },
  en: {
    shop: 'Catalogue: laser-engraved and UV-printed custom gifts',
    digital: 'Digital files for laser and 3D printing',
    business: 'For businesses: gifts, signs and displays with your logo',
    portfolio: 'Portfolio: laser engraving, UV and 3D printing work',
    about: 'About us: laser workshop in Palermo and xTool Squad Pro Hub',
    faq: 'FAQ about laser engraving, UV and 3D printing',
    quote: 'Free quote for laser engraving, UV and 3D printing',
    personalizza: 'Personalise your gift: laser, UV printing and photo phone cases',
  },
};

export const DESCRIZIONI_PAGINE = {
  it: {
    shop: 'Catalogo INGLY DESIGN: regali personalizzati incisi al laser e stampati in UV, portachiavi, targhe, lampade, orologi, cover per telefono e oggetti in stampa 3D. Laboratorio a Palermo, spedizioni in tutta Italia.',
    digital: 'File digitali INGLY DESIGN per il laser e la stampa 3D: progetti vettoriali e modelli per xTool Creative Space, LightBurn e gli slicer, con parametri già provati.',
    business: 'Lavorazioni laser, stampa UV e stampa 3D per aziende: gadget con logo, targhe, insegne, portamenù e allestimenti per ristoranti, hotel, uffici ed eventi. Laboratorio a Palermo, spedizioni in tutta Italia.',
    portfolio: 'Lavori realizzati da INGLY DESIGN: incisione e taglio laser, stampa UV e stampa 3D per privati e aziende, con le foto prima e dopo.',
    about: 'INGLY DESIGN è un laboratorio di incisione e taglio laser, stampa UV e stampa 3D a Palermo, e xTool Squad Pro Hub: demo, corsi e assistenza xTool.',
    faq: 'Domande frequenti su incisione laser, stampa UV, stampa 3D, cover personalizzate, tempi, spedizioni e assistenza xTool a Palermo e online.',
    quote: 'Chiedi un preventivo gratuito per incisione laser, stampa UV, cover personalizzate, portachiavi, targhe o stampa 3D: allega foto o disegno, rispondiamo con la bozza.',
    personalizza: "Crea il tuo oggetto personalizzato con nome, data, foto o logo: incisione laser, stampa UV a colori e cover per telefono con la tua foto. Prima vedi l'anteprima, poi approvi la bozza.",
  },
  en: {
    shop: 'INGLY DESIGN catalogue: laser-engraved and UV-printed custom gifts, keychains, signs, lamps, clocks, phone cases and 3D-printed objects. Workshop in Palermo, shipping across Italy.',
    digital: 'INGLY DESIGN digital files for laser and 3D printing: vector projects and models for xTool Creative Space, LightBurn and slicers, with tested settings.',
    business: 'Laser, UV and 3D printing for businesses: logo gifts, signs, menu holders and fit-outs for restaurants, hotels, offices and events. Workshop in Palermo, shipping across Italy.',
    portfolio: 'Work by INGLY DESIGN: laser engraving and cutting, UV printing and 3D printing for individuals and businesses, with before and after photos.',
    about: 'INGLY DESIGN is a laser engraving and cutting, UV printing and 3D printing workshop in Palermo, and an xTool Squad Pro Hub: xTool demos, courses and support.',
    faq: 'Frequently asked questions about laser engraving, UV printing, 3D printing, custom phone cases, lead times, shipping and xTool support in Palermo and online.',
    quote: 'Ask for a free quote for laser engraving, UV printing, custom phone cases, keychains, signs or 3D printing: attach a photo or drawing and we reply with a proof.',
    personalizza: 'Create your custom object with a name, date, photo or logo: laser engraving, full-colour UV printing and phone cases with your photo. See the preview first, then approve the proof.',
  },
};

/** Descrizione della pagina, o '' se non ne ha una sua (allora vale quella del sito). */
export function descrizionePagina(pagina, L = 'it') {
  const d = DESCRIZIONI_PAGINE[L] || DESCRIZIONI_PAGINE.it;
  return d[pagina] || DESCRIZIONI_PAGINE.it[pagina] || '';
}

/** Titolo della pagina scritto qui, o '' (allora decide chi chiama). */
export function titoloPagina(pagina, L = 'it') {
  const t = TITOLI_PAGINE[L] || TITOLI_PAGINE.it;
  return t[pagina] || '';
}

/* Strumenti «guarda prima come viene» che una scheda prodotto può collegare
   (pannello → scheda prodotto → campo «Prova»). Solo questi: mai un indirizzo
   libero. Il testo del link è lo stesso nel sito e nella pagina statica. */
export const PROVE = {
  'prova-cover.html': {
    it: 'Vuoi la cover a colori con la tua foto? Prova la stampa UV sul tuo telefono →',
    en: 'Want a full-colour case with your photo? Try UV printing on your phone →',
  },
  'prova-incisione.html': {
    it: 'Guarda prima come viene: prova la tua foto incisa →',
    en: 'See it first: try your photo engraved →',
  },
  'litofania.html': {
    it: 'Guarda prima come viene: crea la tua litofania →',
    en: 'See it first: make your lithophane →',
  },
};

/** Testo del link «prova» di un prodotto, o '' se il prodotto non ne ha uno valido. */
export function testoProva(p, L = 'it') {
  const v = p && Object.prototype.hasOwnProperty.call(PROVE, p.prova) ? PROVE[p.prova] : null;
  return v ? (v[L] || v.it) : '';
}
