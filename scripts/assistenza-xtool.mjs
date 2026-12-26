/* PAGINA «ASSISTENZA xTOOL A PALERMO» — INGLY DESIGN host xTool Squad

   Chi cerca «assistenza xTool Palermo» o «riparazione laser xTool Sicilia»
   deve trovare una pagina fatta per quella domanda.

   I servizi elencati sono SOLO quelli che xTool attribuisce agli host
   xTool Squad (support.xtool.com/xtool-squad, xtool.eu/pages/xtool-squad-community,
   letti il 2026-11-01): demo prima dell'acquisto, test sui materiali,
   formazione, installazione e messa in servizio, manutenzione e riparazione,
   eventi. Garanzia/xToolCare e ricambi sono di xTool: si rimanda ai canali
   ufficiali, non si dice di venderli.

   - Telefono, email e sede arrivano da data/config.json (Admin).
   - L'elenco delle macchine arriva da data/macchine.json (Admin → Lab).
   - Niente tempi, prezzi o garanzie che non sono stati decisi: si chiede
     il modello e il problema e si risponde con un preventivo.

   Uso: node scripts/assistenza-xtool.mjs            (genera)
        node scripts/assistenza-xtool.mjs --verifica (controlla che sia aggiornata) */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { orariSchema } from '../assets/js/schema-engine.js';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { segmentoMacchina } from '../assets/js/indirizzo-prodotto.js';

export const FILE = 'assistenza-xtool-palermo/index.html';
const cfg = JSON.parse(readFileSync('data/config.json', 'utf8'));
const mac = JSON.parse(readFileSync('data/macchine.json', 'utf8'));
const man = JSON.parse(readFileSync('assets/css/ingly.manifest.json', 'utf8'));
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = dominio(cfg.seo);
const url = dom + '/assistenza-xtool-palermo/';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const email = String(cfg.email || 'inglydesign@gmail.com');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waTesto = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, ho bisogno di assistenza per la mia xTool. Modello: … Problema: …');
const modelli = (mac.catalogo || []).filter(m => m && /^[a-z0-9-]+$/.test(m.id) && m.stato !== 'bozza' && m.stato !== 'archiviato');
const nome = m => (m.n && (m.n.it || m.n.en)) || m.id;
/* le macchine accese in laboratorio, provabili in demo gratuita (Admin → Lab) */
const inDemo = modelli.filter(m => m.inOfficina && m.demoDisponibile)
  .sort((a, b) => ((a.demo && a.demo.ordine) || 99) - ((b.demo && b.demo.ordine) || 99));
const versioni = m => ((m.demo && m.demo.varianti) || []).map(id => (m.variantiLaser || []).find(v => v && v.id === id)).filter(Boolean);
/* «10W, 20W e 40W»: virgole e «e» solo prima dell'ultima */
const elenco = xs => xs.length > 1 ? xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1] : xs.join('');
const nomeDemo = m => nome(m) + (versioni(m).length ? ' ' + elenco(versioni(m).map(v => v.potenza.replace(/\s+/g, ''))) : '');

/* 2026-11-20, indicazione del titolare: assistenza anche a Catania, Messina, in tutta la Sicilia e in Calabria.
   Il laboratorio resta a Palermo: fuori Palermo si lavora con ritiro, spedizione o online. */
const SICILIA = ['Palermo e provincia', 'Catania', 'Messina', 'Trapani', 'Agrigento', 'Siracusa', 'Ragusa', 'Caltanissetta', 'Enna'];
const CALABRIA = ['Reggio Calabria', 'Cosenza', 'Catanzaro', 'Crotone', 'Vibo Valentia'];
const SUD = ['Campania', 'Puglia', 'Basilicata'];
/* 2026-11-28, indicazione del titolare: non solo Sicilia e Calabria, ma tutta Italia e l'Europa
   (dal vivo a Palermo; altrove online, con spedizione della macchina quando serve). */
const ITALIA = ['Roma', 'Milano', 'Napoli', 'Torino', 'Bologna', 'Firenze', 'Bari', 'Venezia'];
const EUROPA = ['Malta', 'Spagna', 'Francia', 'Germania', 'Svizzera', 'Austria'];

const SQUAD = 'https://support.xtool.com/xtool-squad';
const SERVICE = 'https://support.xtool.com/all-services';
const SHOP = 'https://www.xtool.eu/';
const FAQ = [
  ['Siete un centro ufficiale xTool?', 'Sì: INGLY DESIGN è host di xTool Squad, il programma ufficiale di xTool con cui host locali offrono demo, test sui materiali, formazione, installazione e assistenza prima e dopo l\'acquisto. Lavoriamo ogni giorno con le macchine xTool nel nostro laboratorio di Palermo.'],
  ['Vendete i ricambi xTool?', 'No: i ricambi originali li vende xTool sul suo shop ufficiale (xtool.eu). Ti aiutiamo a capire quale serve e, durante la manutenzione o la riparazione, possiamo sostituirlo noi.'],
  ['La garanzia la gestite voi?', 'La garanzia e i piani xToolCare sono di xTool: la richiesta si apre sul Service Center ufficiale (support.xtool.com). Possiamo aiutarti a preparare foto e descrizione del problema.'],
  ['Seguite clienti in tutta Italia e in Europa?', 'Sì. Il laboratorio è a Palermo; per il resto d\'Italia e per l\'Europa lavoriamo online (consigli, formazione, diagnosi a distanza con foto e video) e, quando serve, ci spedisci la macchina. Garanzia e ricambi restano sui canali ufficiali xTool del tuo Paese.'],
  ['Seguite anche Catania, Messina e la Calabria?', 'Sì. Il laboratorio è a Palermo e seguiamo clienti a Catania, Messina, in tutta la Sicilia e in Calabria: puoi portarci la macchina, spedircela o, per formazione e consigli, collegarti online. Scrivici il modello e il problema e ti diciamo come procedere.'],
  ['Quali modelli seguite?', 'Tutta la gamma xTool: laser a diodo, CO₂, fibra, MOPA e UV, stampanti UV, presse e le novità come X1 e C1. L\'elenco completo è più sotto, con il link alla scheda di ogni macchina.'],
  ['Quanto costa una riparazione?', 'Dipende dal modello e dal guasto. Prima facciamo la diagnosi e ti mandiamo un preventivo: si procede solo se lo approvi.'],
  ['Posso provare una macchina prima di comprarla?', 'Sì, con una demo gratuita nel nostro laboratorio di Palermo o online: la vedi lavorare su un tuo pezzo prima di scegliere. Puoi provare ' + inDemo.map(nomeDemo).join(', ') + '.']
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['LocalBusiness', 'ProfessionalService'],
      '@id': url + '#assistenza',
      name: 'INGLY DESIGN — Assistenza xTool a Palermo, in Italia e in Europa, xTool Squad Pro Hub',
      url, telephone: tel.replace(/\s+/g, ''), email,
      image: dom + '/assets/images/xtool-authorized-service-centre-premium.svg',
      address: { '@type': 'PostalAddress', addressLocality: 'Palermo', addressRegion: 'Sicilia', addressCountry: 'IT' },
      areaServed: [
        ...['Palermo', 'Catania', 'Messina', 'Reggio Calabria'].map(c => ({ '@type': 'City', name: c })),
        { '@type': 'AdministrativeArea', name: 'Sicilia' },
        { '@type': 'AdministrativeArea', name: 'Calabria' },
        ...SUD.map(r => ({ '@type': 'AdministrativeArea', name: r })),
        { '@type': 'Country', name: 'Italia' },
        { '@type': 'Place', name: 'Europa' }
      ],
      openingHoursSpecification: orariSchema(cfg.seo && cfg.seo.orari),
      brand: { '@type': 'Brand', name: 'xTool' },
      knowsAbout: ['xTool', 'incisione laser', 'taglio laser', 'laser CO2', 'laser a fibra', 'laser MOPA', 'stampa UV'],
      makesOffer: ['Demo delle macchine xTool prima dell\'acquisto', 'Test sui materiali con le impostazioni consigliate', 'Formazione sull\'uso delle macchine xTool', 'Installazione e messa in servizio di macchine xTool', 'Manutenzione e riparazione di macchine xTool']
        .map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s, areaServed: ['Sicilia', 'Calabria', 'Italia', 'Europa'] } })),
      sameAs: Object.values(cfg.social || {}).filter(u => /^https:\/\//.test(u) && !/wa\.me/.test(u))
    },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
      { '@type': 'ListItem', position: 2, name: 'Macchine', item: dom + '/macchine' },
      { '@type': 'ListItem', position: 3, name: 'Assistenza xTool Palermo', item: url }
    ] }
  ]
};

export function genera() {
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Assistenza xTool a Palermo, Catania, Messina · Italia ed Europa, xTool Squad Pro Hub | INGLY DESIGN</title>
<meta name="description" content="Assistenza xTool a Palermo da INGLY DESIGN, xTool Squad Pro Hub: demo, test sui materiali, corsi, installazione, manutenzione e riparazione, anche online.">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="Assistenza xTool in Italia ed Europa · xTool Squad Pro Hub — INGLY DESIGN">
<meta property="og:description" content="Demo, test sui materiali, formazione, installazione, manutenzione e riparazione delle macchine xTool: dal vivo a Palermo, online in tutta Italia e in Europa.">
<meta property="og:image" content="${esc(dom)}/assets/images/og-image.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="favicon/favicon-32.png">
<script>(function(){try{var m=localStorage.getItem("ingly_mode");if(m==="dark"||m==="light")document.documentElement.dataset.mode=m}catch(e){}})();</script>
<link href="https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-400-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-600-normal.woff2" crossorigin>
<link rel="stylesheet" href="assets/css/ingly.min.css?v=${man.v}">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<style>
 html,body{background:var(--brand-bg);color:var(--brand-ink)}
 .ax-testa{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px;border-bottom:1px solid var(--brand-border)}
 .ax-testa img{height:34px;width:auto}
 .ax-wrap{max-width:900px;margin:0 auto;padding:32px 16px 80px;line-height:1.65;font-size:16.5px}
 .ax-wrap h1{margin:0 0 12px;font-size:clamp(2rem,1.4rem + 2.6vw,3.2rem)!important;line-height:1.1}
 .ax-wrap h2{font-size:clamp(1.3rem,1rem + 1vw,1.7rem)!important;margin:40px 0 10px}
 .ax-wrap a{color:inherit;text-underline-offset:3px}
 .ax-lead{font-size:18px;color:var(--brand-muted);max-width:62ch}
 .ax-cta{display:flex;flex-wrap:wrap;gap:12px;margin:24px 0 8px}
 .ax-wrap ul:not(.ax-zone),.ax-wrap ol:not(.ax-passi){padding-left:22px}
 .ax-lista{columns:2 240px;padding-left:22px}
 .ax-zone{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}
 .ax-zone li{padding:6px 12px;border:1px solid var(--brand-border);border-radius:999px;font-size:14.5px}
 .ax-passi{counter-reset:p;list-style:none;padding:0;display:grid;gap:12px}
 .ax-passi li{counter-increment:p;padding-left:44px;position:relative}
 .ax-passi li::before{content:counter(p);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--brand-gold);color:var(--brand-action-ink);font-weight:700;font-size:14px}
 .ax-faq details{border-bottom:1px solid var(--brand-border);padding:12px 0}
 .ax-faq summary{cursor:pointer;font-weight:600}
 .ax-piede{margin-top:48px;padding-top:20px;border-top:1px solid var(--brand-border);font-size:14px;color:var(--brand-muted)}
</style>
</head>
<body>
<header class="ax-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="ax-marchio ax-marchio--chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="ax-marchio ax-marchio--scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="macchine">Tutte le macchine</a>
 <a class="btn btn-ghost" href="quale-xtool-scegliere/">Quale xTool scegliere</a>
 <a class="btn btn-ghost" href="manutenzione-xtool/">Manutenzione xTool e problemi comuni</a>
</header>
<main class="ax-wrap page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:18px"><a href="./">Home</a> / <a href="macchine">Macchine</a> / Assistenza xTool Palermo</nav>
 <figure class="xtool-asc"><img src="assets/images/xtool-asc-trasparente-320.webp" srcset="assets/images/xtool-asc-trasparente-320.webp 320w, assets/images/xtool-asc-trasparente-640.webp 640w" sizes="160px" alt="xTool Authorized Service Centre" width="320" height="276" decoding="async"><figcaption>Centro assistenza autorizzato xTool</figcaption></figure>
 <h1>Assistenza xTool a Palermo, in Sicilia, in tutta Italia e in Europa</h1>
 <p class="ax-lead">INGLY DESIGN è host di <a href="${SQUAD}" target="_blank" rel="noopener noreferrer">xTool Squad</a>, la rete ufficiale di xTool che porta le macchine vicino a chi le usa: le vedi lavorare dal vivo, ricevi consigli esperti e hai un supporto locale prima e dopo l'acquisto. Laboratorio a Palermo; seguiamo clienti in Sicilia, in Calabria, in tutta Italia e in Europa, dal vivo o online.</p>
 <div class="ax-cta">
  <a class="btn btn-primary" href="${esc(waTesto)}" target="_blank" rel="noopener noreferrer">Chiedi assistenza su WhatsApp <span class="arr">→</span></a>
  <a class="btn btn-ghost" href="mailto:${esc(email)}?subject=${encodeURIComponent('Assistenza xTool')}">Scrivi una email</a>
  <a class="btn btn-ghost" href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a>
 </div>

 <h2>Cosa facciamo come host xTool Squad</h2>
 <ul>
  <li><b>Demo prima dell'acquisto:</b> vedi la macchina lavorare e capisci se fa per te.</li>
  <li><b>Test sui materiali:</b> proviamo i tuoi materiali sulla macchina scelta e ti diamo le impostazioni adatte.</li>
  <li><b>Formazione:</b> impari a usare bene la macchina, con le buone pratiche.</li>
  <li><b>Installazione e messa in servizio</b> della macchina nuova, sia hardware sia software.</li>
  <li><b>Manutenzione e riparazione:</b> per tenere la macchina al massimo delle prestazioni.</li>
  <li><b>Eventi e incontri</b> con la community xTool.</li>
 </ul>
 <p>Non vendiamo macchine: ti aiutiamo a scegliere quella giusta per il tuo lavoro, con un consiglio, un test sui tuoi materiali o una demo. L'acquisto si fa sullo <a href="${SHOP}" target="_blank" rel="noopener noreferrer">shop ufficiale xTool</a>.</p>

 <h2>Garanzia, xToolCare e ricambi</h2>
 <p>La garanzia e i piani xToolCare sono gestiti da xTool: le richieste si aprono sul <a href="${SERVICE}" target="_blank" rel="noopener noreferrer">Service Center ufficiale xTool</a>. I ricambi originali si acquistano sullo <a href="${SHOP}" target="_blank" rel="noopener noreferrer">shop ufficiale xTool</a>: ti aiutiamo a trovare quello giusto e, se serve, lo sostituiamo durante la manutenzione o la riparazione.</p>

 <h2>Demo xTool gratuita a Palermo</h2>
 <p>Prima di comprare, provala. Queste macchine sono accese nel nostro laboratorio e le puoi vedere lavorare con una demo gratuita, su appuntamento: prenoti dalla Demo Room di xTool Support oppure ci scrivi su WhatsApp.</p>
 <ul class="ax-lista">
  ${inDemo.map(m => `<li><a href="macchine/${esc(segmentoMacchina(m))}">${esc(nomeDemo(m))}</a></li>`).join('\n  ')}
 </ul>
 <p><a class="btn btn-primary" href="demo">Vedi le macchine e prenota la demo <span class="arr">→</span></a></p>

 <h2>Come funziona l'assistenza</h2>
 <ol class="ax-passi">
  <li>Scrivici su WhatsApp o via email il modello della macchina e cosa succede, meglio con una foto o un breve video.</li>
  <li>Ti diciamo se si risolve a distanza o se serve vederla, e ti mandiamo un preventivo.</li>
  <li>Porti la macchina in laboratorio a Palermo, oppure ce la spedisci da qualunque parte d'Italia o d'Europa.</li>
  <li>La ripariamo, la proviamo su un lavoro vero e te la riconsegniamo.</li>
 </ol>

 <h2>Le macchine xTool che seguiamo</h2>
 <ul class="ax-lista">
  ${modelli.map(m => `<li><a href="macchine/${esc(segmentoMacchina(m))}">${esc(nome(m))}</a></li>`).join('\n  ')}
 </ul>

 <h2>Dove arriviamo</h2>
 <p>In laboratorio a Palermo e, con ritiro o spedizione, in tutta la Sicilia:</p>
 <ul class="ax-zone">${SICILIA.map(z => `<li>${esc(z)}</li>`).join('')}</ul>
 <p>In Calabria, con ritiro, spedizione o assistenza online:</p>
 <ul class="ax-zone">${CALABRIA.map(z => `<li>${esc(z)}</li>`).join('')}</ul>
 <p>Seguiamo anche clienti nel resto del Sud Italia:</p>
 <ul class="ax-zone">${SUD.map(z => `<li>${esc(z)}</li>`).join('')}</ul>
 <p>In tutta Italia, online e con spedizione della macchina:</p>
 <ul class="ax-zone">${ITALIA.map(z => `<li>${esc(z)}</li>`).join('')}<li>e ogni altra città</li></ul>
 <p>In Europa, online e con spedizione della macchina:</p>
 <ul class="ax-zone">${EUROPA.map(z => `<li>${esc(z)}</li>`).join('')}<li>e gli altri Paesi europei</li></ul>

 <h2>Domande frequenti</h2>
 <div class="ax-faq">
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>

 <p class="ax-piede">INGLY DESIGN · Palermo, Sicilia · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="mailto:${esc(email)}">${esc(email)}</a> · <a href="xtool/">Mondo xTool</a> · <a href="demo">Demo gratuita</a> · <a href="academy">Academy</a></p>
</main>
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/assistenza-xtool.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else {
  mkdirSync('assistenza-xtool-palermo', { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
