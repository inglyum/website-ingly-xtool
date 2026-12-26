/* PAGINA PILASTRO «MONDO xTOOL» — inglydesign.it/xtool/
   (richiesta del titolare, 2026-11-28: una parte xTool completa e ben
   posizionata, come quella dei colleghi host xTool Squad).

   Una pagina sola che risponde a chi cerca «xTool Palermo», «xTool Sicilia»,
   «demo xTool», «corso xTool», «assistenza xTool Catania/Messina/Calabria»,
   «xTool Studio»: macchine in laboratorio, demo gratuita, corsi, assistenza,
   acquisto assistito, zone servite, gamma attuale, domande frequenti, e
   collegamenti verso tutte le pagine di dettaglio (macchine, demo, corsi,
   assistenza). Dati strutturati: attività locale con servizi e corsi,
   elenco macchine, FAQ, percorso.

   Tutto arriva dai dati (Admin): macchine.json, corsi.json, config.json.
   Niente prezzi, sconti, tempi o recensioni inventati: le recensioni stanno
   sul profilo host ufficiale xTool, a cui si rimanda.

   Uso: node scripts/mondo-xtool.mjs            (genera)
        node scripts/mondo-xtool.mjs --verifica (controlla che sia aggiornata) */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { orariSchema } from '../assets/js/schema-engine.js';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { segmentoMacchina } from '../assets/js/indirizzo-prodotto.js';
import { carteGuide, CSS as CSS_UI, CSS_GUIDE, SCRIPT_INDICE } from './guide-ui.mjs';

export const FILE = 'xtool/index.html';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json'), mac = J('data/macchine.json'), cor = J('data/corsi.json');
/* recensioni vere dal profilo host xTool (data/recensioni-xtool.json): mai nei dati strutturati */
const REC = existsSync('data/recensioni-xtool.json') ? J('data/recensioni-xtool.json') : { recensioni: [] };
const recensioni = (REC.recensioni || []).filter(r => r && r.testo && Number(r.voto) >= 1 && Number(r.voto) <= 5);
const mediaTesti = recensioni.length ? recensioni.reduce((a, r) => a + Number(r.voto), 0) / recensioni.length : 0;
/* totale e media come li mostra il profilo ufficiale (alcune valutazioni non hanno testo) */
const PROF = REC.profilo || {};
const totale = Math.max(Number(PROF.totale) || 0, recensioni.length);
const media = Number(PROF.media) || mediaTesti;
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const mese = m => { const x = /^(\d{4})-(\d{2})$/.exec(m || ''); return x ? MESI[+x[2] - 1] + ' ' + x[1] : ''; };
const STELLA = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z"/></svg>';
const stelle = n => '<span class="mx-stelle" role="img" aria-label="' + n + ' stelle su 5">' + STELLA.repeat(n) + '</span>';
const voto = n => n.toFixed(1).replace('.', ',');
const man = J('assets/css/ingly.manifest.json');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const it = v => (v && typeof v === 'object') ? (v.it || v.en || '') : (v || '');
const dom = dominio(cfg.seo);
const url = dom + '/xtool/';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const email = String(cfg.email || 'inglydesign@gmail.com');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waDemo = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, vorrei prenotare una demo gratuita xTool. Macchina: … Cosa vorrei realizzare: …');
/* link «Lascia una recensione su Google» dall'Admin (config.seo.recensioneGoogle) */
const recGoogle = (u => /^https:\/\/(g\.page|search\.google\.com|www\.google\.[a-z.]+|maps\.app\.goo\.gl)\//.test(u) ? u : '')(String((cfg.seo && cfg.seo.recensioneGoogle) || '').trim());
const prenota = String((cfg.demo && cfg.demo.bookingUrl) || 'https://support.xtool.com/demo-room/host-instruction?id=2528');
const SQUAD = 'https://support.xtool.com/xtool-squad';
const SHOP = 'https://www.xtool.eu/';

const valido = m => m && /^[a-z0-9-]+$/.test(m.id) && m.stato !== 'bozza' && m.stato !== 'archiviato';
const modelli = (mac.catalogo || []).filter(valido);
const inLab = modelli.filter(m => m.inOfficina).sort((a, b) => ((a.demo && a.demo.ordine) || 99) - ((b.demo && b.demo.ordine) || 99));
const gamma = modelli.filter(m => !m.inOfficina);
const corsi = (cor.corsi || []).filter(c => c && /^[a-z0-9-]+$/.test(c.id) && c.stato !== 'bozza' && c.stato !== 'archiviato');
const corsoDi = id => corsi.find(c => c.macchina === id);
const foto = m => {
  const g = (m.galleria || []).find(x => x && x.src && !/^https?:/.test(x.src) && existsSync(x.src));
  if (g) return g.src;
  const f = 'img/xtool-' + m.id + '.webp';
  return existsSync(f) ? f : 'assets/images/xtool-lab-default.svg';
};
const tag = m => it(m.demo && m.demo.tag) || it(m.ruolo);

const SICILIA = ['Palermo', 'Catania', 'Messina', 'Trapani', 'Agrigento', 'Siracusa', 'Ragusa', 'Caltanissetta', 'Enna'];
const CALABRIA = ['Reggio Calabria', 'Cosenza', 'Catanzaro', 'Crotone', 'Vibo Valentia'];
/* 2026-11-28, indicazione del titolare: non solo Sicilia e Calabria, ma tutta Italia e l'Europa */
const ITALIA = ['Roma', 'Milano', 'Napoli', 'Torino', 'Bologna', 'Firenze', 'Bari', 'Venezia'];
const EUROPA = ['Malta', 'Spagna', 'Francia', 'Germania', 'Svizzera', 'Austria'];

const SERVIZI = [
  ['Demo gratuita', 'Vedi la macchina lavorare su un tuo pezzo, in laboratorio a Palermo oppure online, prima di scegliere. Si prenota dalla Demo Room di xTool Support.'],
  ['Corsi pratici', 'Su ogni macchina che abbiamo in laboratorio: installazione, xTool Studio, materiali e parametri, fino al primo pezzo da vendere.'],
  ['Test sui materiali', 'Proviamo i tuoi materiali sulla macchina giusta e ti diamo le impostazioni adatte.'],
  ['Installazione e messa in servizio', 'Montaggio, collegamento, aspirazione e primo avvio della macchina nuova, hardware e software.'],
  ['Manutenzione e riparazione', 'Diagnosi, manutenzione e sostituzione dei pezzi con ricambi originali xTool.'],
  ['Acquisto assistito', 'Ti aiutiamo a scegliere modello, moduli e accessori giusti per il tuo lavoro. L’acquisto si fa sullo shop ufficiale xTool.'],
];

const FAQ = [
  ['Dove posso provare una macchina xTool in Sicilia?', 'Nel laboratorio INGLY DESIGN a Palermo, con una demo gratuita: la prenoti dalla Demo Room di xTool Support o ci scrivi su WhatsApp. In laboratorio ci sono ' + inLab.map(m => it(m.n)).join(', ') + '.'],
  ['Fate corsi sulle macchine xTool?', 'Sì: un corso pratico per ogni macchina che abbiamo in laboratorio, in officina a Palermo oppure online. Durata e calendario si concordano in base a quello che ti serve.'],
  ['Seguite clienti in tutta Italia e in Europa?', 'Sì. Il laboratorio è a Palermo; per il resto d’Italia e per l’Europa facciamo demo, corsi e consigli online, diagnosi a distanza con foto e video e, quando serve, ci spedisci la macchina. Garanzia e ricambi restano sui canali ufficiali xTool del tuo Paese.'],
  ['Cosa vuol dire Pro Hub?', 'Nella rete xTool Squad ci sono tre tipi di spazi: Demo Room, Service Station e Pro Hub. Il Pro Hub è il più completo: demo, manutenzione, installazione, soluzioni per aziende ed eventi della community. INGLY DESIGN è Pro Hub a Palermo.'],
  ['Seguite anche Catania, Messina e la Calabria?', 'Sì. Il laboratorio è a Palermo e seguiamo clienti a Catania, Messina, in tutta la Sicilia e in Calabria: demo e corsi anche online, assistenza con ritiro o spedizione della macchina.'],
  ['Vendete le macchine xTool?', 'No: le macchine si acquistano sullo shop ufficiale xTool. Noi ti aiutiamo a scegliere il modello giusto, con una demo, un test sui tuoi materiali o un consiglio, e poi ti seguiamo con corsi e assistenza.'],
  ['Cos’è xTool Squad?', 'È il programma ufficiale di xTool con cui gli host locali offrono demo, test sui materiali, formazione, installazione e assistenza. INGLY DESIGN è host xTool Squad, livello Pro Hub, a Palermo.'],
  ['Che differenza c’è tra le versioni della xTool O1 Omni?', 'La O1 Omni (stampante UV A3+, 720 × 1440 dpi) esiste in tre versioni: Single UV con una testina UV per oggetti rigidi, Dual-Head UV con due testine UV, inchiostri fluorescenti e bianco flessibile, e UV + DT Fabric che stampa anche magliette in DTG e DTF. Le versioni UV non si aggiornano a Fabric. Trovi il confronto completo, la guida PDF e i file di prova UV gratuiti nella nostra guida xTool O1 Omni.'],
  ['Quale xTool scegliere per iniziare?', 'Dipende da cosa vuoi realizzare e su quali materiali. Il modo più semplice per deciderlo è una demo gratuita: porti un’idea o un pezzo e lo provi sulle macchine che abbiamo in laboratorio.'],
  ['Cos’è xTool Studio e lo insegnate?', 'È il software di xTool con cui si preparano e si avviano i lavori. Lo usiamo ogni giorno e lo spieghiamo in tutti i corsi, dal primo file al pezzo finito.'],
  ['Dove leggo le recensioni?', 'In questa pagina e sul nostro profilo di host nel sito di assistenza ufficiale xTool, dove le lascia chi ha prenotato una demo o un servizio.'],
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'ProfessionalService'], '@id': url + '#xtool-lab',
      name: 'INGLY DESIGN — xTool Lab Palermo, xTool Squad Pro Hub', url,
      description: 'Demo gratuite, corsi, test sui materiali, installazione, manutenzione e riparazione delle macchine xTool: dal vivo a Palermo, online in tutta Italia e in Europa.',
      telephone: tel.replace(/\s+/g, ''), email,
      image: dom + '/assets/images/xtool-authorized-service-centre-premium.svg',
      address: { '@type': 'PostalAddress', addressLocality: 'Palermo', addressRegion: 'Sicilia', addressCountry: 'IT' },
      areaServed: [...['Palermo', 'Catania', 'Messina', 'Reggio Calabria'].map(n => ({ '@type': 'City', name: n })),
        { '@type': 'AdministrativeArea', name: 'Sicilia' }, { '@type': 'AdministrativeArea', name: 'Calabria' }, { '@type': 'Country', name: 'Italia' }, { '@type': 'Place', name: 'Europa' }],
      openingHoursSpecification: orariSchema(cfg.seo && cfg.seo.orari),
      brand: { '@type': 'Brand', name: 'xTool' },
      knowsAbout: ['xTool', 'xTool Studio', 'incisione laser', 'taglio laser', 'laser CO2', 'laser a diodo', 'stampa UV', 'Print & Cut'],
      makesOffer: SERVIZI.map(([n, d]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n + ' xTool', description: d, areaServed: ['Sicilia', 'Calabria', 'Italia', 'Europa'] } })),
      hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Corsi xTool', itemListElement: corsi.map(c => ({ '@type': 'Offer', itemOffered: { '@type': 'Course', name: it(c.n), description: it(c.sommario), url: dom + '/academy/' + c.id, provider: { '@type': 'Organization', name: 'INGLY DESIGN', sameAs: dom } } })) },
      sameAs: [prenota, ...Object.values(cfg.social || {}).filter(u => /^https:\/\//.test(u) && !/wa\.me/.test(u))]
    },
    { '@type': 'Person', '@id': url + '#giuseppe-inglima', name: 'Giuseppe Inglima', jobTitle: 'Host xTool Squad Pro Hub',
      image: dom + '/img/giuseppe-inglima-host.webp', worksFor: { '@id': url + '#xtool-lab' },
      knowsAbout: ['xTool', 'xTool Studio', 'incisione laser', 'taglio laser', 'stampa UV'], sameAs: [prenota] },
    { '@type': 'ItemList', name: 'Macchine xTool nel laboratorio INGLY DESIGN', itemListElement: inLab.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: it(m.n), url: dom + '/macchine/' + segmentoMacchina(m) })) },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
      { '@type': 'ListItem', position: 2, name: 'Mondo xTool', item: url }] }
  ]
};

const carta = m => {
  const c = corsoDi(m.id);
  return `<li class="mx-mac">
   <img src="${esc(foto(m))}" alt="${esc(it(m.n))} nel laboratorio INGLY DESIGN a Palermo" width="320" height="240" loading="lazy" decoding="async">
   <div><h3>${esc(it(m.n))}</h3><p>${esc(tag(m))}</p>
   <p class="mx-link"><a href="macchine/${esc(segmentoMacchina(m))}">Scheda</a> · <a href="demo">Demo gratuita</a>${c ? ` · <a href="academy/${esc(c.id)}">Corso</a>` : ''} · <a href="assistenza-xtool-palermo/">Assistenza</a></p></div>
  </li>`;
};

export function genera() {
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>xTool a Palermo, in Sicilia e in Italia: demo gratis, corsi e assistenza | INGLY DESIGN</title>
<meta name="description" content="Mondo xTool di INGLY DESIGN, xTool Squad Pro Hub a Palermo: demo gratuite, corsi su ogni macchina e assistenza in tutta Italia e in Europa.">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="Mondo xTool a Palermo: demo, corsi e assistenza — INGLY DESIGN">
<meta property="og:description" content="Prova le xTool gratis, impara a usarle e falle assistere da un xTool Squad Pro Hub: dal vivo a Palermo, online in tutta Italia e in Europa.">
<meta property="og:image" content="${esc(dom)}/assets/images/og-image.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="favicon/favicon-32.png">
<script>(function(){try{var m=localStorage.getItem("ingly_mode");if(m==="dark"||m==="light")document.documentElement.dataset.mode=m;var a=localStorage.getItem("ingly_atmo");if(a&&/^[a-z]+$/.test(a)&&a!=="aurora")document.documentElement.setAttribute("data-atmosfera",a)}catch(e){}})();</script>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-400-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-600-normal.woff2" crossorigin>
<link rel="stylesheet" href="assets/css/ingly.min.css?v=${man.v}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<style>
 html,body{color:var(--rs-ink)}
 .mx-testa{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px;border-bottom:1px solid var(--rs-line)}
 .mx-testa img{height:34px;width:auto}
 .mx-testa .wm-scuro,:root[data-mode="dark"] .mx-testa .wm-chiaro{display:none}
 :root[data-mode="dark"] .mx-testa .wm-scuro{display:inline}
 .mx-wrap{max-width:1120px;margin:0 auto;padding:28px 16px 80px;line-height:1.65;font-size:16.5px}
 .mx-wrap h1{margin:8px 0 14px;font-size:clamp(2.1rem,1.4rem + 3vw,3.6rem)!important;line-height:1.08}
 .mx-wrap h2{font-size:clamp(1.4rem,1rem + 1.3vw,2rem)!important;margin:56px 0 14px}
 .mx-wrap h3{margin:0 0 4px;font-size:1.1rem}
 .mx-wrap .ihost h3{font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem)!important;margin:2px 0 0}
 .mx-wrap a{color:inherit;text-underline-offset:3px}
 .mx-lead{font-size:18px;color:var(--rs-muted);max-width:66ch}
 .mx-cta{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0 8px}
 .mx-griglia{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
 .mx-griglia>li,.mx-box{padding:18px 18px 20px;border:1px solid var(--rs-line);border-radius:18px}
 .mx-griglia b{display:block;margin-bottom:4px}
 .mx-griglia span{color:var(--rs-muted);font-size:.95rem}
 .mx-macchine{list-style:none;padding:0;margin:0;display:grid;gap:12px}
 .mx-mac{display:grid;grid-template-columns:150px minmax(0,1fr);gap:18px;align-items:center;padding:12px;border:1px solid var(--rs-line);border-radius:18px}
 .mx-mac img{width:150px;height:112px;object-fit:contain;background:#fff;border-radius:12px;padding:6px}
 .mx-mac p{margin:0;color:var(--rs-muted)}
 .mx-mac .mx-link{margin-top:6px;font-size:.95rem;color:var(--rs-ink)}
 .mx-zone{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:8px 0 14px}
 .mx-zone li{padding:6px 12px;border:1px solid var(--rs-line);border-radius:999px;font-size:14.5px}
 .mx-passi{counter-reset:p;list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
 .mx-passi li{counter-increment:p;padding:16px 16px 16px 58px;position:relative;border:1px solid var(--rs-line);border-radius:16px}
 .mx-passi li::before{content:counter(p);position:absolute;left:16px;top:16px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--rs-gold);color:var(--rs-on-gold);font-weight:700;font-size:14px}
 .mx-faq details{border-bottom:1px solid var(--rs-line);padding:14px 0}
 .mx-faq summary{cursor:pointer;font-weight:600}
 .mx-faq p{color:var(--rs-muted);margin:8px 0 0}
 .mx-voto{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0;color:var(--rs-muted)}
 .mx-voto b{color:var(--rs-ink)}
 .mx-stelle{display:inline-flex;gap:2px;color:#f5b301;vertical-align:-2px}
 .mx-recensioni{list-style:none;padding:0;margin:14px 0;columns:3 300px;column-gap:14px}
 .mx-recensioni li{break-inside:avoid;margin:0 0 14px}
 .mx-recensioni figure{margin:0;padding:18px;border:1px solid var(--rs-line);border-radius:18px}
 .mx-rec-testa{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}
 .mx-rec-testa>span:not(.mx-stelle){font-size:12.5px;color:var(--rs-muted);border:1px solid var(--rs-line);border-radius:999px;padding:2px 10px}
 .mx-recensioni blockquote{margin:0;color:var(--rs-ink);line-height:1.6}
 .mx-recensioni figcaption{margin-top:10px;font-size:14px;color:var(--rs-muted)}
 :root[data-mode="dark"] .mx-recensioni figure{border:1px solid transparent;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02)) padding-box,var(--au-edge,linear-gradient(#ffffff22,#ffffff22)) border-box}
 .mx-primo{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.4fr);gap:24px;align-items:center;margin:34px 0 0;padding:20px;border-radius:22px;border:1px solid var(--rs-line);border-top:5px solid var(--rs-gold)}
 .mx-primo img{width:100%;height:auto;background:#fff;border-radius:14px;padding:8px}
 .mx-primo h2{margin:4px 0 8px!important}
 .mx-primo p{margin:0;color:var(--rs-muted)}
 .mx-primo .mx-primo-occhiello{font-size:12.5px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--rs-gold)}
 @media(max-width:820px){.mx-primo{grid-template-columns:1fr}.mx-primo img{max-width:360px}}
 .mx-wrap h2{scroll-margin-top:70px}
 .mx-wrap p+:is(.mx-griglia,.mx-macchine){margin-top:14px}
 .go-indice{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:26px 0 0}
 .go-indice a{display:inline-block;padding:6px 12px;border:1px solid var(--rs-line);border-radius:999px;font-size:14px;text-decoration:none}
 :root[data-mode][data-mode] .mx-wrap .mx-piede{display:block;overflow-wrap:anywhere}
 .mx-piede{margin-top:56px;padding-top:20px;border-top:1px solid var(--rs-line);font-size:14px;color:var(--rs-muted)}
 :root[data-mode="dark"] :is(.mx-griglia>li,.mx-box,.mx-mac,.mx-passi li){border:1px solid transparent;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02)) padding-box,var(--au-edge,linear-gradient(#ffffff22,#ffffff22)) border-box;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
 @media(max-width:640px){.mx-mac{grid-template-columns:96px minmax(0,1fr)}.mx-mac img{width:96px;height:72px}}
${CSS_UI.replace('body{padding-bottom:76px}', '')}${CSS_GUIDE}</style>
</head>
<body>
<header class="mx-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="wm-chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="wm-scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="./#lab">Torna al sito</a>
</header>
<main class="mx-wrap page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:14px"><a href="./">Home</a> / Mondo xTool</nav>
 <h1>xTool a Palermo, in Sicilia, in Calabria, in tutta Italia e in Europa: demo gratuite, corsi e assistenza</h1>
 <p class="mx-lead">INGLY DESIGN è host di <a href="${SQUAD}" target="_blank" rel="noopener noreferrer">xTool Squad</a>, il programma ufficiale di xTool. Nel nostro laboratorio di Palermo lavoriamo ogni giorno con ${inLab.length} macchine xTool: puoi provarle gratis, imparare a usarle con un corso pratico e avere un’assistenza vicina prima e dopo l’acquisto.</p>
 ${recensioni.length ? `<p class="mx-voto">${stelle(Math.round(media))} <b>${voto(media)} su 5</b> · <a href="xtool/#recensioni">${totale} recensioni</a> dei clienti delle demo, sul profilo host ufficiale xTool</p>` : ''}
 <div class="mx-cta">
  <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota una demo gratuita</a>
  <a class="btn btn-ghost" href="${esc(waDemo)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a>
  <a class="btn btn-ghost" href="academy">Vedi i corsi</a>
 </div>

 <ul class="go-indice" aria-label="In questa pagina">
  <li><a href="xtool/#guide">Guide gratuite</a></li><li><a href="xtool/#host">Il tuo host</a></li><li><a href="xtool/#macchine">Macchine</a></li><li><a href="xtool/#servizi">Servizi</a></li><li><a href="xtool/#corsi">Corsi</a></li><li><a href="xtool/#recensioni">Recensioni</a></li><li><a href="xtool/#domande">Domande</a></li>
 </ul>

 <h2 id="guide" style="margin-top:34px">Guide xTool gratuite</h2>
 <p>Quale macchina scegliere, come tenerla in forma, come risolvere un problema: parti da qui.</p>
 ${carteGuide()}

 <section class="mx-primo" aria-labelledby="mxPrimoTit">
  <img src="img/xtool-o1-uv.webp" alt="Stampante UV xTool O1 Omni" width="832" height="644" loading="lazy" decoding="async">
  <div>
   <p class="mx-primo-occhiello">In primo piano</p>
   <h2 id="mxPrimoTit">xTool O1 Omni: Single UV, Dual-Head UV o UV + DT Fabric?</h2>
   <p>La stampante UV A3+ di xTool in tre versioni: cosa cambia, le quattro tecnologie (UV, UV DTF, DTG, DTF) e quale scegliere. Con la guida completa da sfogliare e 7 file di prova per stampante UV da scaricare gratis.</p>
   <div class="mx-cta" style="margin:14px 0 0">
    <a class="btn btn-primary" href="xtool-o1-omni/">Leggi la guida O1 Omni</a>
    <a class="btn btn-ghost" href="download/ingly-uv-test-kit-stampante-uv.zip" download>File di prova UV</a>
   </div>
  </div>
 </section>

 <h2>Il tuo host xTool a Palermo</h2>
 <article class="ihost" id="host" aria-labelledby="ihostNome">
  <img class="ihost__foto" src="img/giuseppe-inglima-host-480.webp" srcset="img/giuseppe-inglima-host-480.webp 480w, img/giuseppe-inglima-host.webp 960w" sizes="(max-width: 640px) 168px, 220px" width="480" height="503" alt="Giuseppe Inglima, host xTool Squad Pro Hub, INGLY DESIGN Palermo" decoding="async">
  <div class="ihost__testo">
   <div class="ihost__testa"><h3 id="ihostNome">Giuseppe Inglima</h3><a class="iprohub" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer" title="Livello ufficiale xTool Squad: vedi il profilo su xTool Support">${esc(PROF.livello || 'Pro Hub ★★')}</a></div>
   <p class="ihost__ruolo">Host ufficiale xTool Squad · Fondatore di INGLY DESIGN · Palermo</p>
   <p class="ihost__livello">Pro Hub è il livello più completo della rete ufficiale xTool Squad: demo, manutenzione, installazione, soluzioni per aziende ed eventi.</p>
   ${recensioni.length ? `<p class="ihost__voto">${stelle(Math.round(media))} <b>${voto(media)} su 5</b> · <a href="xtool/#recensioni">${totale} recensioni</a> sul profilo host xTool</p>` : ''}
   <p class="ihost__bio">Lavoro ogni giorno con le macchine xTool nel laboratorio INGLY DESIGN: le uso per produrre, le faccio provare in demo gratuita e insegno a usarle, dal primo avvio al primo pezzo da vendere. Seguo clienti in tutta Italia e in Europa: dal vivo a Palermo, online ovunque.</p>
   <dl class="ihost__fatti">
    <div><dt>Macchine in laboratorio</dt><dd>${inLab.length} xTool</dd></div>
    <div><dt>Demo</dt><dd>Gratuite, dal vivo o online</dd></div>
    <div><dt>Orari</dt><dd>Lun–sab 8–12 · 14–18, su appuntamento</dd></div>
    <div><dt>Corsi</dt><dd>Uno per ogni macchina</dd></div>
    <div><dt>Zone</dt><dd>Italia ed Europa</dd></div>
   </dl>
   <div class="ihost__azioni">
    <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota una demo con me</a>
    <a class="btn btn-ghost" href="${esc(waDemo)}" target="_blank" rel="noopener noreferrer">Scrivimi su WhatsApp</a>
   </div>
  </div>
 </article>

 <h2 id="macchine">Le macchine xTool nel nostro laboratorio</h2>
 <p>Le stesse che usiamo per produrre: per ognuna trovi la scheda, la demo gratuita, il corso e l’assistenza.</p>
 <ul class="mx-macchine">
  ${inLab.map(carta).join('\n  ')}
 </ul>

 <h2 id="servizi">Cosa facciamo come host xTool Squad</h2>
 <ul class="mx-griglia">
  ${SERVIZI.map(([n, d]) => `<li><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('\n  ')}
 </ul>

 <h2>Come funziona</h2>
 <ol class="mx-passi">
  <li><b>Raccontaci il progetto</b><br><span>Cosa vuoi realizzare, su quali materiali, per hobby o per lavoro.</span></li>
  <li><b>Provala dal vivo</b><br><span>Demo gratuita in laboratorio o online, su un tuo pezzo.</span></li>
  <li><b>Scegli con calma</b><br><span>Ti aiutiamo a scegliere modello e accessori; l’acquisto è sullo shop ufficiale xTool.</span></li>
  <li><b>Impara e produci</b><br><span>Corso pratico, installazione e assistenza quando ti serve.</span></li>
 </ol>

 <h2 id="corsi">Corsi xTool</h2>
 <p>Un corso pratico per ogni macchina in laboratorio, con xTool Studio, i materiali e i parametri giusti, fino al primo pezzo da vendere. In officina a Palermo oppure online.</p>
 <ul class="mx-griglia">
  ${corsi.map(c => `<li><b><a href="academy/${esc(c.id)}">${esc(it(c.n))}</a></b><span>${esc(it(c.sommario))}</span></li>`).join('\n  ')}
 </ul>

 <h2>xTool Studio</h2>
 <div class="mx-box"><p style="margin:0">xTool Studio è il software di xTool con cui si preparano e si avviano i lavori. Lo usiamo ogni giorno su tutte le macchine del laboratorio e lo spieghiamo in ogni corso: importare un file, scegliere il materiale, posizionare con la telecamera, fare i test e salvare impostazioni che danno risultati costanti.</p></div>

 <h2>Dove arriviamo</h2>
 <p>Laboratorio a Palermo; demo e corsi anche online; assistenza con ritiro o spedizione della macchina.</p>
 <p><b>Sicilia</b></p><ul class="mx-zone">${SICILIA.map(z => `<li>${esc(z)}</li>`).join('')}</ul>
 <p><b>Calabria</b></p><ul class="mx-zone">${CALABRIA.map(z => `<li>${esc(z)}</li>`).join('')}</ul>
 <p><b>Tutta Italia</b> · online, con spedizione della macchina quando serve</p><ul class="mx-zone">${ITALIA.map(z => `<li>${esc(z)}</li>`).join('')}<li>e ogni altra città</li></ul>
 <p><b>Europa</b> · online, con spedizione della macchina quando serve</p><ul class="mx-zone">${EUROPA.map(z => `<li>${esc(z)}</li>`).join('')}<li>e gli altri Paesi europei</li></ul>

 <h2>Il resto della gamma xTool</h2>
 <p>Modelli in vendita oggi sul sito ufficiale xTool che non abbiamo in laboratorio: ti aiutiamo comunque a capire se fanno per te e li seguiamo in assistenza.</p>
 <ul class="mx-zone">${gamma.map(m => `<li><a href="macchine/${esc(segmentoMacchina(m))}">${esc(it(m.n))}</a></li>`).join('')}</ul>

 <h2 id="recensioni">Cosa dicono i clienti delle demo</h2>
 ${recensioni.length ? `<p class="mx-voto">${stelle(Math.round(media))} <b>${voto(media)} su 5</b> · ${totale} recensioni sul nostro profilo di host nel sito ufficiale xTool Support. Le riportiamo come le hanno scritte i clienti.</p>
 <ul class="mx-recensioni">
  ${recensioni.map(r => `<li><figure><div class="mx-rec-testa">${stelle(Number(r.voto))}<span>${esc(r.servizio || 'Demo')}</span></div><blockquote>${esc(r.testo)}</blockquote><figcaption><b>${esc(r.nome)}</b>${mese(r.mese) ? ' · ' + esc(mese(r.mese)) : ''}</figcaption></figure></li>`).join('\n  ')}
 </ul>` : ''}
 <div class="mx-box"><p style="margin:0 0 12px">Le recensioni sono pubblicate sul nostro profilo di host nel sito di assistenza ufficiale xTool, dove si prenotano anche le demo: le può lasciare solo chi ha prenotato un servizio.</p>
 <a class="btn btn-ghost" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Leggi tutte le recensioni su xTool Support</a>${recGoogle ? ` <a class="btn btn-ghost" href="${esc(recGoogle)}" target="_blank" rel="noopener noreferrer">Lascia una recensione su Google</a>` : ''}</div>

 <h2 id="domande">Domande frequenti</h2>
 <div class="mx-faq">
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>

 <p class="mx-piede">INGLY DESIGN · host xTool Squad · Palermo, Sicilia · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="mailto:${esc(email)}">${esc(email)}</a> · <a href="macchine">Macchine</a> · <a href="demo">Demo gratuita</a> · <a href="academy">Corsi</a> · <a href="assistenza-xtool-palermo/">Assistenza</a> · <a href="${SHOP}" target="_blank" rel="noopener noreferrer">Shop ufficiale xTool</a></p>
</main>
${SCRIPT_INDICE}
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/mondo-xtool.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else {
  mkdirSync('xtool', { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
