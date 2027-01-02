/* ============ PAGINE STATICHE: UNICO GENERATORE ============
   Usato da scripts/prerender.mjs (build) e dall'Admin (pubblicazione).
   Prima erano due copie: quella dell'Admin si era fermata indietro (niente
   domande frequenti, niente pagine del Lab e dei settori), e ogni
   pubblicazione dall'Admin impoveriva le schede prodotto. Una sola funzione
   pura: dati + guscio → { percorso: html }.

   I dati NON vengono modificati: categorie nascoste e catalogo in
   aggiornamento si applicano su una copia. */
import * as P from './prerender-engine.js';
import { urlProdotto, segmentoProdotto, percorsoProdotto, percorsoVecchioProdotto } from './indirizzo-prodotto.js';
import * as SCH from './schema-engine.js';
import * as FAQ from './faq-engine.js';
import * as FORN from './forniture.js';
import * as VD from './vendita-diretta.js';
import * as S3D from './stampa3d.js';
import * as VERT from './verticali.js';
import * as PR from './prezzi.js';
import * as LAB from './lab.js';
import { applicaCatalogo, statoCatalogo, asideAvvisoVetrina } from './catalogo-stato.js';
import * as CL from './collezioni.js';
import * as PSEO from './pagine-seo.js';
import { dominio, normalizzaLink } from './indirizzo-vero.js';
import { descrizioneSeo } from './meta-seo.js';

const copia = x => JSON.parse(JSON.stringify(x == null ? null : x));

export function generaSito(dati, guscio){
  const cfg = copia(dati.cfg) || {};
  const prodotti = copia(dati.prodotti) || [];
  const categorie = copia(dati.categorie) || [];
  const contenuti = dati.contenuti || {};
  applicaCatalogo({ CONFIG: cfg, CATS: categorie, P: prodotti, MV: contenuti.MV });
  const testi = dati.testi || {};
  const DLAB = { MATERIALI: dati.materiali || {}, TECNOLOGIE: dati.tecnologie || {}, MACCHINE: dati.macchine || {}, IMMAGINI_MACCHINE: dati.immaginiMacchine || {}, CORSI: dati.corsi || {}, CONFIG: cfg, PRODUCTS: prodotti };

  const S = cfg.seo || {};
  const base = dominio(S);
  const azienda = S.azienda || 'INGLY DESIGN';
  const L = 'it';
  const T = k => (testi[L] && testi[L][k]) || '';
  /* avviso «Catalogo in vetrina» già nelle pagine con lo Shop attivo (niente scatto al caricamento) */
  const STATO_CAT = statoCatalogo(cfg, L);
  const ASIDE_VETRINA = STATO_CAT.vetrina ? asideAvvisoVetrina(STATO_CAT, { T, wa: cfg.whatsapp }) : '';
  const conAvvisoVetrina = html => ASIDE_VETRINA && !html.includes('id="catVetrina"') ? html.replace(/(<section class="page active(?: coll-attiva)?" id="page-shop">)/, '$1' + ASIDE_VETRINA) : html;

  const MATN = contenuti.MATN || {};
  const nomeMateriale = m => (MATN[m] && MATN[m][L]) || m || '';
  const nomeCategoria = id => {
    const c = categorie.find(x => x.id === id);
    return (c && c.n && c.n[L]) || '';
  };

  /* le entità comuni a ogni pagina: azienda, sito, lavorazioni */
  const entitaBase = [
    SCH.organizzazione(cfg, { base, social: Object.values(cfg.social || {}) }),
    SCH.sitoWeb(cfg, { base }),
    SCH.servizi(contenuti.TECH || [], { base, azienda }),
  ];

  const AGGIUNTA_SITO = 'INGLY DESIGN, laboratorio laser a Palermo e xTool Squad Pro Hub: spedizioni in tutta Italia.';
  const TITOLI = {
    forniture:'Forniture per il laser', 'stampa-3d':'Stampa 3D su misura',
    /* catalogo, business, portfolio, chi siamo, FAQ, preventivo, digitale e
       personalizza: stessi titoli del sito aperto nel browser (pagine-seo.js) */
    ...PSEO.TITOLI_PAGINE.it,
  };
  /* Strumenti per vedere il risultato prima di ordinare: link veri, nella
     pagina statica, così Google li collega a «personalizza» */
  const STRUMENTI = [
    ['prova-cover.html', 'Cover personalizzate con la tua foto (stampa UV per iPhone e Samsung)'],
    ['prova-incisione.html', 'La tua foto incisa al laser: prova su legno, pelle, acciaio, vetro'],
    ['litofania.html', 'Litofania 3D dalla tua foto'],
    ['generatori.html', 'Generator Studio: file SVG per il laser'],
  ];

  /* il prezzo come lo vede il visitatore: cifra o «Prezzo su richiesta» */
  const prezzoVisibile = n => PR.testoPrezzo(n, cfg, { L, eur: P.prezzo });

  function paginaProdotto(p){
    const canonico = P.indirizzo('product', { base, prodotto: p });
    const titolo = (p.n && p.n[L]) + ' — ' + azienda;
    const desc = P.soloTesto((p.desc && p.desc[L]) || S.descrizione || '').slice(0, 300);
    /* per Google: 110–158 caratteri, con il nome e dove lo facciamo (meta-seo.js) */
    const descMeta = descrizioneSeo(desc, VD.daPartner(p) ? [((p.n && p.n[L]) || 'Oggetto') + ': ' + VD.testoPartner(p, L), 'Resi entro 14 giorni e assistenza INGLY DESIGN.'] : [((p.n && p.n[L]) || 'Oggetto') + ' realizzato da INGLY DESIGN a Palermo con incisione laser e stampa UV, spedizione in tutta Italia.', 'Personalizzazione e spedizione in tutta Italia.']);
    const inVendita = VD.vendibile(cfg, p);
    const ctx = { L, azienda, base, categoria: nomeCategoria(p.cat), materiale: nomeMateriale(p.mat), prezzo: inVendita ? P.prezzo : prezzoVisibile, prezziNascosti: !inVendita && !PR.mostraPrezzi(cfg) };
    /* Le domande sono la parte che i motori AI citano più volentieri: vanno
       nell'HTML statico, non solo nei dati strutturati. */
    const faqs = FAQ.perProdotto(p, contenuti.FAQS || [], ctx);
    const contenuto = P.corpoProdotto(p, ctx) + '\n' + FAQ.html(faqs);
    const jsonld = SCH.grafo([
      ...entitaBase,
      FAQ.schema(faqs, { url: canonico }),
      SCH.compatta({
        '@type':'Product',
        name:(p.n && p.n[L]) || '', sku:p.sku || ('INGLY-' + p.id),
        description:desc,
        image:SCH.immagini(p, { base, cartella:cfg.cartellaImmagini || 'img/', L }),
        category:nomeCategoria(p.cat) || undefined,
        material:p.mat || undefined,
        brand:VD.daPartner(p) ? undefined : { '@type':'Brand', name:azienda },
        /* con i prezzi spenti nell'Admin non si dichiara una cifra che la
           pagina non mostra: Google segnala i prezzi che non corrispondono */
        offers:PR.offertaSchema(p, inVendita ? { ...cfg, catalogo: null, prezzi: { ...cfg.prezzi, mostra: true } } : cfg, { url:canonico, venditore:{ '@id': base + SCH.ID.org } }),
      }),
    ]);
    return P.componi(guscio, { pagina: 'product', titolo, descrizione:descMeta, canonico, contenuto, jsonld });
  }

  function paginaSito(pg){
    const canonico = P.indirizzo(pg, { base });
    const titolo = pg === 'home' ? (S.titolo || azienda) : (TITOLI[pg] || pg) + ' — ' + azienda;
    const desc = descrizioneSeo((pg !== 'home' && PSEO.descrizionePagina(pg, L)) || S.descrizione || '', [AGGIUNTA_SITO]);
    let contenuto = P.corpoPagina(pg, {
      L, base, titolo: pg === 'home' ? azienda : (TITOLI[pg] || pg), descrizione: desc,
      prodotti: pg === 'shop' ? prodotti.filter(x => !x.hidden) : [],
      categorie: pg === 'shop' ? categorie : [],
      prezzo: prezzoVisibile,
    });
    if (pg === 'personalizza') {
      const pers = prodotti.filter(x => !x.hidden && (x.personalizzabile || x.creator));
      contenuto += '\n<h2>Guarda prima come viene</h2><ul>' + STRUMENTI.map(([h, n]) =>
        `<li><a href="${base}/${h}">${esc(n)}</a></li>`).join('') + '</ul>';
      if (pers.length) contenuto += '\n<h2>Oggetti da personalizzare</h2><ul>' + pers.map(p =>
        `<li><a href="${esc(P.indirizzo('product', { base, prodotto: p }))}">${esc((p.n && p.n[L]) || '')}</a></li>`).join('') + '</ul>';
    }
    /* il catalogo statico porta anche le raccolte: è da qui che un crawler
       scopre le pagine per occasione e per oggetto */
    const raccolte = pg === 'shop' ? CL.pubblicate(DCOLL).filter(c => c.gruppo === 'occasione' || c.gruppo === 'oggetto') : [];
    const contenutoPiu = raccolte.length ? contenuto + '\n<h2>Scegli per occasione o per oggetto</h2><ul>' +
      raccolte.map(c => `<li><a href="${base}/collezioni/${CL.rifDi(c)}">${esc(CL.lingua(c.n, L))}</a></li>`).join('') + '</ul>' : contenuto;
    /* le forniture: schede con il consiglio INGLY, link al negozio e avviso di affiliazione */
    if (pg === 'forniture' && !FORN.visibile(contenuti)) {
      /* spenta dall'Admin: la pagina esiste (nessun 404) ma non va su Google */
      return P.componi(guscio, { pagina: pg, titolo, descrizione: desc, canonico,
        contenuto: contenuto + '\n<p>Questa sezione al momento non è disponibile.</p>', jsonld: SCH.grafo([...entitaBase]) })
        .replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex, follow">');
    }
    if (pg === 'stampa-3d') {
      const D3 = S3D.dati(contenuti);
      return P.componi(guscio, { pagina: pg, titolo: 'Stampa 3D su misura: prototipi, ricambi, lampade e litofanie — ' + azienda,
        descrizione: S3D.lingua(D3.intro, L), canonico,
        contenuto: S3D.corpoStatico(D3, { L, base, esc, prodotti: S3D.prodotti3d(prodotti) }),
        jsonld: SCH.grafo([...entitaBase, ...S3D.schema(D3, { L, base, idAzienda: SCH.ID.org })]) });
    }
    if (pg === 'forniture') {
      const DF = FORN.dati(contenuti);
      const sez = FORN.categorieVive(DF).map(c => '<h2>' + esc(FORN.lingua(c.n, L)) + '</h2>' +
        FORN.articoli(DF, { cat: c.id }).map(a => FORN.scheda(a, DF, { L, esc, base, mv: contenuti.MV })).join('\n')).join('\n');
      const av = FORN.avviso(DF, L);
      const perMx = '\n<h2>Scegli in base alla tua macchina</h2><ul>' + FORN.macchineVive(DF).map(m =>
        `<li><a href="${esc(FORN.viaMacchina(m, base))}">xTool ${esc(m.n)}</a> (${esc(FORN.lingua(m.tipo, L))}): ${esc(FORN.lingua(m.per, L))}</li>`).join('') +
        `</ul><p><a href="${base}/quale-xtool-scegliere/">Quale xTool scegliere</a></p>`;
      return P.componi(guscio, { pagina: pg, titolo, descrizione: FORN.lingua(DF.intro, L) || desc, canonico,
        contenuto: contenuto + '\n<p>' + esc(FORN.lingua(DF.intro, L)) + '</p>' + perMx + '\n' + sez + (av ? '\n<p>' + esc(av) + '</p>' : ''),
        jsonld: SCH.grafo([...entitaBase]) });
    }
    const extra = pg === 'shop'
      ? [SCH.paginaCollezione(prodotti.filter(x => !x.hidden), { base, L, titolo: azienda + ' — Catalogo', url: canonico })]
      : [];
    return P.componi(guscio, { pagina: pg, titolo, descrizione:desc, canonico, contenuto: contenutoPiu, jsonld: SCH.grafo([...entitaBase, ...extra]) });
  }

  /* Pagina di settore: /business/ristoranti e simili.
     Stesso guscio delle altre, contenuto e dati strutturati propri. È la pagina
     che intercetta «menu qr personalizzato ristorante» — una ricerca che il
     catalogo generico non può soddisfare, perché non parla quella lingua. */
  function paginaVerticale(v){
    const canonico = VERT.indirizzo(v, base);
    const mv = VERT.meta(v, { L, azienda, citta: S.citta || '' });
    const titolo = mv.titolo, descrizione = descrizioneSeo(mv.descrizione, [AGGIUNTA_SITO]);
    const contenuto = VERT.corpo(v, { L, base, prodotti, prezzo: prezzoVisibile });
    const jsonld = SCH.grafo([
      ...entitaBase,
      ...VERT.schema(v, { L, base, azienda, idAzienda: SCH.ID.org }),
      VERT.briciole(v, { L, base }),
    ]);
    return P.componi(guscio, { pagina: 'business', titolo, descrizione, canonico, contenuto, jsonld });
  }

  /* Pagina di raccolta: /collezioni/matrimonio e simili.
     È la pagina che intercetta «segnaposto matrimonio personalizzati» o
     «targhe personalizzate Palermo»: una domanda per occasione o per oggetto,
     che il catalogo intero non sa a chi rispondere. Solo le raccolte con
     almeno un prodotto visibile: una pagina vuota è un vicolo cieco. */
  const DCOLL = { P: prodotti, COLLEZIONI: dati.collezioni || { collezioni: [] } };
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const GRUPPI = { occasione: 'Per occasione', oggetto: 'Per tipo di oggetto', 'per-chi': 'Per la casa e per le aziende', vetrina: 'In evidenza' };
  function paginaCollezione(c){
    const slug = CL.rifDi(c);
    const canonico = base + '/collezioni/' + slug;
    const nome = CL.lingua(c.n, L);
    const seoT = c.seo && CL.lingua(c.seo.titolo, L);
    const seoD = c.seo && CL.lingua(c.seo.descrizione, L);
    const titolo = (seoT || (nome + ': regali personalizzati incisi al laser')) + ' | ' + azienda;
    const desc = descrizioneSeo(seoD || CL.lingua(c.s, L) || S.descrizione || '', [nome + ': oggetti personalizzati incisi al laser e stampati in UV da INGLY DESIGN a Palermo.', 'Da INGLY DESIGN a Palermo, spedizione in tutta Italia.', 'Spedizione in tutta Italia.']);
    const items = CL.prodottiDi(c, DCOLL);
    const sorelle = CL.pubblicate(DCOLL).filter(x => x.id !== c.id && (x.gruppo || 'vetrina') === (c.gruppo || 'vetrina'));
    const contenuto = [
      `<nav aria-label="Percorso"><a href="${base}/">Home</a> › <a href="${base}/shop">Catalogo</a> › ${esc(nome)}</nav>`,
      `<h1>${esc(nome)}</h1>`,
      `<p>${esc(CL.lingua(c.intro, L) || CL.lingua(c.s, L))}</p>`,
      `<h2>${items.length === 1 ? '1 creazione' : items.length + ' creazioni'}</h2>`,
      '<ul>' + items.map(p => `<li><a href="${esc(urlProdotto(p, base))}">${esc(p.n && p.n[L])}</a>${nomeCategoria(p.cat) ? ' — ' + esc(nomeCategoria(p.cat)) : ''}</li>`).join('') + '</ul>',
      `<p>Non trovi quello che cerchi? Lo realizziamo su misura: <a href="${base}/quote">chiedi un preventivo</a>.</p>`,
      sorelle.length ? `<h2>${esc(GRUPPI[c.gruppo] || 'Altre raccolte')}</h2><ul>` + sorelle.map(x => `<li><a href="${base}/collezioni/${CL.rifDi(x)}">${esc(CL.lingua(x.n, L))}</a></li>`).join('') + '</ul>' : '',
    ].join('\n');
    const briciole = { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
      { '@type': 'ListItem', position: 2, name: 'Catalogo', item: base + '/shop' },
      { '@type': 'ListItem', position: 3, name: nome, item: canonico } ] };
    const jsonld = SCH.grafo([...entitaBase, CL.schema(c, DCOLL, { L, base }), briciole].filter(Boolean));
    return P.componi(guscio, { pagina: 'shop', titolo, descrizione: desc, canonico, contenuto, jsonld });
  }

  /* ===== LAB: materiali, tecnologie, macchine =====
     Una scheda materiale è la pagina che intercetta «si può incidere il
     plexiglass» o «quale legno per un'incisione fine»: ricerche che il
     catalogo non può soddisfare, perché non parla quella lingua. */
  const TITOLI_LAB = {
    materiali: { t: 'Materiali per incisione e taglio laser: legno, plexiglass, metallo, pelle', d: 'Materiali per incisione e taglio laser e stampa UV a Palermo: legno, plexiglass, metallo, pelle, vetro. Tecnologie, spessori e limiti dichiarati per ognuno.' },
    tecnologie: { t: 'Tecnologie: laser CO₂, fibra, MOPA, stampa UV, DTF e stampa 3D', d: 'Laser CO₂, fibra, MOPA, stampa UV, DTF e stampa 3D a Palermo: cosa fa ognuna, su quali materiali e quando conviene. Il laboratorio INGLY DESIGN spiegato.' },
    macchine: { t: 'Macchine laser xTool a Palermo: demo, consigli e assistenza', d: 'Le macchine xTool che conosciamo come host xTool Squad a Palermo: demo, consigli sulla scelta, formazione, manutenzione e riparazione per la Sicilia e il Sud Italia.' },
    academy: { t: 'Corsi xTool e laser a Palermo e online — INGLY Academy', d: 'Imparare a usare le macchine da chi ci produce tutti i giorni, in officina a Palermo o collegati.' },
    demo: { t: 'Demo xTool gratuita a Palermo, Sicilia: M2 10/20/40W, C1, X1', d: 'Prova gratis le macchine xTool a Palermo con INGLY DESIGN, host ufficiale xTool Squad: M2 10, 20 e 40 W, C1 Color Cutter, X1, P3, F2, O1 UV e WonderPress. Prenoti dalla Demo Room xTool Support; demo anche online in tutta Italia.' }
  };

  function paginaLabSezione(sezione){
    const canonico = base + '/' + sezione;
    const info = TITOLI_LAB[sezione];
    const titolo = info.t + ' — ' + azienda;
    const contenuto = sezione === 'demo'
      ? LAB.corpoDemo(DLAB, { L, base })
      : LAB.corpoSezione(DLAB, sezione, { L, base, titolo: info.t, descrizione: info.d });
    const extra = sezione === 'demo' ? LAB.schemaDemo(DLAB, { L, base, idAzienda: SCH.ID.org }) : [];
    const jsonld = SCH.grafo([...entitaBase, ...extra, LAB.briciole(sezione, null, { L, base })]);
    return P.componi(guscio, { pagina: sezione, titolo, descrizione: info.d, canonico, contenuto, jsonld });
  }

  /* solo a sezione Forniture accesa: cosa lavorare con questa macchina */
  function fornitureMacchina(id){
    const DF = FORN.dati(contenuti), m = FORN.MACCHINE.find(x => x.id === id), voci = m ? FORN.perMacchina(DF, id) : [];
    return voci.length ? `\n<h2>Cosa lavorare con la xTool ${esc(m.n)}</h2><ul>` + voci.map(a => `<li>${esc(FORN.lingua(a.n, L))}: ${esc(FORN.lingua(a.desc, L))}</li>`).join('') + `</ul><p><a href="${base}/forniture">Tutte le forniture per il laser</a></p>` : '';
  }

  function paginaLabScheda(sezione, id){
    const e = sezione === 'materiali' ? LAB.materiale(DLAB, id)
            : sezione === 'tecnologie' ? LAB.tecnologia(DLAB, id)
            : sezione === 'macchine' ? LAB.modello(DLAB, id)
            : LAB.corso(DLAB, id);
    const canonico = sezione === 'macchine' ? LAB.viaMacchina(e, base) : base + '/' + sezione + '/' + id;
    const nome = LAB.lingua(e && e.n, L);
    const meta = sezione === 'materiali' ? LAB.metaMateriale(e, { L, azienda })
      : sezione === 'tecnologie' ? LAB.metaTecnologia(e, { L, azienda })
      : sezione === 'macchine'
        ? { titolo: `${nome} — ${e.inOfficina && e.demoDisponibile ? 'demo gratuita e assistenza a Palermo, Sicilia' : e.inOfficina ? 'demo e assistenza a Palermo' : 'assistenza e riparazione a Palermo'} | ${azienda}`,
            descrizione: descrizioneSeo(LAB.lingua(e.ruolo, L), [`${nome}: ${e.inOfficina && e.demoDisponibile ? 'demo gratuita, ' : ''}consigli, corsi, manutenzione e assistenza a Palermo, in Sicilia e online con INGLY DESIGN, xTool Squad Pro Hub.`, `${e.inOfficina && e.demoDisponibile ? 'Demo gratuita, corsi' : 'Corsi'} e assistenza a Palermo, in Sicilia e online con INGLY DESIGN, xTool Squad Pro Hub.`, 'Demo, corsi e assistenza xTool a Palermo con INGLY DESIGN.', 'Assistenza xTool a Palermo con INGLY DESIGN.']) }
        : { titolo: `${nome} | ${azienda}`, descrizione: descrizioneSeo(LAB.lingua(e.sommario, L), [`Corso ${nome} con INGLY DESIGN, xTool Squad Pro Hub: in laboratorio a Palermo o online.`, 'Corso con INGLY DESIGN, xTool Squad Pro Hub, a Palermo o online.', 'Corso a Palermo o online con INGLY DESIGN.']) };
    if (sezione === 'materiali') meta.descrizione = descrizioneSeo(meta.descrizione, [`Incisione e taglio laser su ${nome.toLowerCase()} a Palermo con INGLY DESIGN: oggetti personalizzati e lavorazioni su misura.`, 'Lavorazioni su misura a Palermo.']);
    if (sezione === 'tecnologie') meta.descrizione = descrizioneSeo(meta.descrizione, [`${nome} a Palermo con INGLY DESIGN: oggetti personalizzati, prove sui materiali e preventivi gratuiti.`, 'Preventivi gratuiti a Palermo.']);
    const contenuto = sezione === 'materiali' ? LAB.corpoMateriale(DLAB, e, { L, base, prezzo: prezzoVisibile })
      : sezione === 'tecnologie' ? LAB.corpoTecnologia(DLAB, e, { L, base, prezzo: prezzoVisibile })
      : sezione === 'macchine' ? LAB.corpoMacchina(DLAB, e, { L, base }) + fornitureMacchina(id)
      : LAB.corpoCorso(DLAB, e, { L, base });
    const schema = sezione === 'materiali' ? LAB.schemaMateriale(DLAB, e, { L, base, azienda, idAzienda: SCH.ID.org })
      : sezione === 'tecnologie' ? LAB.schemaTecnologia(DLAB, e, { L, base, idAzienda: SCH.ID.org })
      : sezione === 'macchine' ? LAB.schemaMacchina(DLAB, e, { L, base, idAzienda: SCH.ID.org })
      : LAB.schemaCorso(DLAB, e, { L, base, azienda, idAzienda: SCH.ID.org });
    const jsonld = SCH.grafo([...entitaBase, ...schema, LAB.briciole(sezione, e, { L, base })]);
    return P.componi(guscio, { pagina: sezione, titolo: meta.titolo, descrizione: meta.descrizione, canonico, contenuto, jsonld });
  }

    const verticali = contenuti.VERTICALI || [];
    const lista = [...P.elenco({ prodotti, verticali }),
    ...CL.pubblicate(DCOLL).filter(c => /^[a-z0-9-]+$/.test(CL.rifDi(c))).map(c => ({ file: 'collezioni/' + CL.rifDi(c) + '/index.html', pagina: 'collezione', rif: c.id })),
    ...LAB.elencoPagine(DLAB).map(v => ({ file: v.file, pagina: 'lab', sezione: v.sezione, id: v.id }))];

  const pagine = {}, problemi = [];
  for(const voce of lista){
    if(voce.file === 'index.html') continue;      /* la home resta il guscio originale */
    const p = (voce.pagina !== 'lab' && voce.id != null) ? prodotti.find(x => x.id === voce.id) : null;
    const html = voce.pagina === 'product' ? paginaProdotto(p)
               : voce.pagina === 'verticale' ? paginaVerticale(VERT.perId(verticali, voce.id))
               : voce.pagina === 'collezione' ? paginaCollezione(CL.trova(voce.rif, DCOLL))
               : voce.pagina === 'lab' ? (voce.id ? paginaLabScheda(voce.sezione, voce.id) : paginaLabSezione(voce.sezione))
               : paginaSito(voce.pagina);
    if(!/<h1>/.test(html)) problemi.push(voce.file + ': manca il titolo principale');
    if(html.includes('<title></title>')) problemi.push(voce.file + ': titolo vuoto');
    /* pagine di una raccolta: lo Shop nasce già in modalità raccolta (classe coll-attiva,
       che nasconde l'intestazione generica), come la rende il JavaScript: niente salto */
    const html2 = voce.pagina === 'collezione' ? html.replace('<section class="page active" id="page-shop">', '<section class="page active coll-attiva" id="page-shop">') : html;
    pagine[voce.file] = normalizzaLink(conAvvisoVetrina(html2), base);   /* indirizzo vero: senza www, barra finale */
  }
  /* 2026-12-13 — prodotti nascosti e SOSTITUITI da uno nuovo: il vecchio
     indirizzo (già su Google, nei messaggi WhatsApp) porta al nuovo invece di
     finire nel nulla. GitHub Pages non fa redirect 301: si usa la pagina con
     canonical + refresh immediato, che Google tratta come redirect. */
  const e = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function rimando(file, nuovo){
    if(pagine[file]) return;   /* mai sopra una pagina vera */
    /* la base `../../` come tutte le pagine generate: i link si scrivono dalla radice del sito */
    const dove = urlProdotto(nuovo).slice(1), canon = urlProdotto(nuovo, base);
    const nome = (nuovo.n && (nuovo.n[L] || nuovo.n.it)) || ('Prodotto ' + nuovo.id);
    pagine[file] = '<!doctype html>\n<html lang="' + L + '"><head><meta charset="utf-8">' +
      '<base href="../../"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(nome) + ' — ' + e(azienda) + '</title>' +
      '<meta name="robots" content="noindex,follow"><link rel="canonical" href="' + e(canon) + '">' +
      '<meta http-equiv="refresh" content="0; url=' + e(dove) + '">' +
      '<script>location.replace(' + JSON.stringify(dove) + '+location.search+location.hash)</script></head>' +
      '<body><h1>' + e(nome) + '</h1><p>Questo prodotto ora si trova qui: <a href="' + e(dove) + '">' + e(nome) + '</a>.</p></body></html>\n';
  }
  /* 2026-12-26 — indirizzi con le parole chiave (/product/7-dima-…/): il
     vecchio /product/7/, già su Google e nei messaggi, porta alla pagina nuova */
  for(const p of prodotti){
    if(!p || p.hidden || segmentoProdotto(p) === String(p.id)) continue;
    rimando(percorsoVecchioProdotto(p.id), p);
  }
  /* stesso rimando per le macchine: /macchine/o1-uv/ → /macchine/xtool-o1-omni/ */
  for(const m of LAB.catalogo(DLAB)){
    const file = 'macchine/' + m.id + '/index.html';
    if(LAB.segmentoMacchina(m) === m.id || pagine[file]) continue;
    const dove = LAB.viaMacchina(m).slice(1) + '/', canon = LAB.viaMacchina(m, base) + '/';
    const nome = LAB.lingua(m.n, L) || m.id;
    pagine[file] = '<!doctype html>\n<html lang="' + L + '"><head><meta charset="utf-8">' +
      '<base href="../../"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(nome) + ' — ' + e(azienda) + '</title>' +
      '<meta name="robots" content="noindex,follow"><link rel="canonical" href="' + e(canon) + '">' +
      '<meta http-equiv="refresh" content="0; url=' + e(dove) + '">' +
      '<script>location.replace(' + JSON.stringify(dove) + '+location.search+location.hash)</script></head>' +
      '<body><h1>' + e(nome) + '</h1><p>Questa pagina ora si trova qui: <a href="' + e(dove) + '">' + e(nome) + '</a>.</p></body></html>\n';
  }
  /* 2026-12-26 — macchine archiviate con una sostituta (fuoriProduzione.sostituitaDa):
     /macchine/xtool-p2s/ e /macchine/p2s/, già su Google, portano alla scheda nuova */
  for(const m of ((DLAB.MACCHINE && DLAB.MACCHINE.catalogo) || [])){
    if(!m || m.stato !== 'archiviato' || !m.fuoriProduzione || !m.fuoriProduzione.sostituitaDa) continue;
    /* catena: P2 → P2S (archiviata anche lei) → X1 */
    const tutte = (DLAB.MACCHINE && DLAB.MACCHINE.catalogo) || [];
    let idN = m.fuoriProduzione.sostituitaDa, nuova = null;
    for(let i = 0; i < 5 && idN && !(nuova = LAB.modello(DLAB, idN)); i++){
      const x = tutte.find(y => y && y.id === idN); idN = x && x.fuoriProduzione && x.fuoriProduzione.sostituitaDa;
    }
    if(!nuova) continue;
    const dove = LAB.viaMacchina(nuova).slice(1) + '/', canon = LAB.viaMacchina(nuova, base) + '/';
    const nome = LAB.lingua(nuova.n, L) || nuova.id;
    for(const file of new Set(['macchine/' + m.id + '/index.html', 'macchine/' + LAB.segmentoMacchina(m) + '/index.html'])){
      if(pagine[file]) continue;
      pagine[file] = '<!doctype html>\n<html lang="' + L + '"><head><meta charset="utf-8">' +
        '<base href="../../"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + e(nome) + ' — ' + e(azienda) + '</title>' +
        '<meta name="robots" content="noindex,follow"><link rel="canonical" href="' + e(canon) + '">' +
        '<meta http-equiv="refresh" content="0; url=' + e(dove) + '">' +
        '<script>location.replace(' + JSON.stringify(dove) + '+location.search+location.hash)</script></head>' +
        '<body><h1>' + e(nome) + '</h1><p>Questo modello è uscito di produzione: guarda la ' + e(nome) + '.</p><p><a href="' + e(dove) + '">' + e(nome) + '</a></p></body></html>\n';
    }
  }
  for(const p of prodotti){
    if(!p || !p.hidden || p.sostituitoDa == null) continue;
    const nuovo = prodotti.find(x => x.id === +p.sostituitoDa && !x.hidden);
    if(!nuovo) continue;
    rimando(percorsoVecchioProdotto(p.id), nuovo);
    rimando(percorsoProdotto(p), nuovo);
  }
  return { pagine, problemi, prodotti, verticali };
}

/* Cartelle interamente generate: una pagina che qui non viene più prodotta
   (prodotto eliminato o nascosto, materiale tolto) va rimossa. */
export const CARTELLE_GENERATE = ['product/', 'materiali/', 'tecnologie/', 'macchine/', 'academy/', 'demo/', 'business/', 'collezioni/'];
