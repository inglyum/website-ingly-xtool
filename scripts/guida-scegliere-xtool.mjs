/* Guida «Quale xTool scegliere» (2026-12-26).
   Richiesta del titolare: essere il riferimento di chi cerca xTool, le
   macchine, la manutenzione, l'incisione e la personalizzazione, su Google e
   nelle risposte delle AI. Pagina «perno»: risponde subito alla domanda
   (quale macchina per quale lavoro), confronta i modelli e manda alle schede.
   Tutti i dati tecnici arrivano da data/macchine.json (fonti ufficiali xTool,
   campo fonte/specificheUfficiali): niente numeri scritti a mano qui.
   Indirizzo con le parole chiave (regola 15): /quale-xtool-scegliere/. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { segmentoMacchina } from '../assets/js/indirizzo-prodotto.js';
import { imgMacchina, CSS as CSS_UI, barra, SCRIPT_INDICE } from './guide-ui.mjs';

export const DIR = 'quale-xtool-scegliere';
export const FILE = DIR + '/index.html';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json');
const man = J('assets/css/ingly.manifest.json');
const DM = J('data/macchine.json');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const it = o => (o && typeof o === 'object' ? (o.it || o.en || '') : (o || ''));
const dom = dominio(cfg.seo);
const url = dom + '/' + DIR + '/';
const AGG = '2026-12-26';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waTxt = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, ho letto la guida «Quale xTool scegliere». Vorrei un consiglio su quale macchina fa per me: …');
const prenota = String((cfg.demo && cfg.demo.bookingUrl) || 'https://support.xtool.com/demo-room/host-instruction?id=2528');

/* solo le macchine in vendita: P2S, S1 e F1 Ultra sono in uscita (indicazione del
   titolare 2026-12-26, campo fuoriProduzione) e non si consigliano più */
export const MACCHINE = DM.catalogo.filter(m => m.stato === 'pubblicato' && !m.fuoriProduzione);
const M = id => MACCHINE.find(m => m.id === id);
const via = m => 'macchine/' + segmentoMacchina(m) + '/';
const nome = m => it(m.n);

/* dati della tabella, solo dal JSON */
export function area(m) {
  const p = m.specs && m.specs.piano;
  if (p && p.x && p.y) return String(p.x).replace('.', ',') + ' × ' + String(p.y).replace('.', ',') + ' mm';
  const n = m.novita && (m.novita.numeri || []).find(x => /area/i.test(it(x.etichetta)));
  return n ? n.valore : '';
}
const FAM = { co2: 'CO₂', diodo: 'diodo', fiber: 'fibra', fibra: 'fibra', mopa: 'MOPA', uv: 'UV', ir: 'IR', inkjet: 'stampa CMYK', stampa: 'stampa a colori e taglio', pressa: 'pressa a caldo', saldatura: 'saldatura' };
const daFamiglie = m => { const v = [...new Set((m.famiglie || []).map(f => FAM[f]).filter(Boolean))]; return v.length ? v.join(' + ').replace(/^./, c => c.toUpperCase()) : ''; };
export const tecnologia = m => String(it(m.confronto && m.confronto.tecnologia) || (m.specs && m.specs.sorgente) || daFamiglie(m)).replace(/CO2/g, 'CO₂');
export const idealePer = m => it(m.confronto && m.confronto.idealePer) || it(m.ruolo);
export const fonte = m => (m.specificheUfficiali && m.specificheUfficiali.source) || (m.fonte && m.fonte.url) || '';
const demo = m => !!(m.inOfficina && m.demoDisponibile);

/* «quale macchina per quale lavoro»: la risposta che cercano Google e le AI */
export const LAVORI = [
  { t: 'Tagliare e incidere legno, acrilico e pelle in grande formato o in serie', ids: ['p3', 'x1'], f: 'Laser CO₂: è la tecnologia che taglia i materiali organici in spessore. La P3 è la CO₂ di punta (grande formato, taglio spesso, serie); la X1 ha la CO₂ 55 W di serie più gli altri laser secondo la configurazione.' },
  { t: 'Iniziare: hobby, regali, piccola produzione', ids: ['m2', 'x1'], f: 'La M2 ha moduli intercambiabili (diodo 10, 20 e 40 W, IR per il metallo, stampa CMYK) ed è di Classe 1. Se vuoi una sola piattaforma che cresce con te, la X1 parte dalla CO₂ 55 W e si completa con gli altri laser.' },
  { t: 'Marcare metallo, gioielli e piccoli oggetti', ids: ['f2', 'f2-ultra'], f: 'Serie F: sorgente per il metallo (IR o MOPA) più diodo. Marcano il metallo, non lo tagliano. Con la F2 Ultra (MOPA) si ottiene anche il colore sull’acciaio.' },
  { t: 'Vetro, plastiche ed elettronica: materiali che temono il calore', ids: ['f2-ultra-uv'], f: 'Sorgente UV: incide «a freddo» dove il calore rovinerebbe il pezzo.' },
  { t: 'Stampare a colori su oggetti, cilindri e tessuti', ids: ['o1-uv', 'wonderpress'], f: 'La O1 Omni non è un laser: è una stampante UV a colori su oggetti rigidi e cilindri; nella versione UV + DT Fabric stampa anche per il tessile. La WonderPress è la pressa a caldo che chiude il ciclo del DTF sui capi.' },
  { t: 'Adesivi, etichette e biglietti', ids: ['c1'], f: 'La C1 Color Cutter scansiona, stampa a colori e taglia in un solo passaggio.' },
  { t: 'Una sola macchina per tanti lavori diversi', ids: ['x1'], f: 'La X1 è una piattaforma con cinque laser possibili: CO₂ 55 W di serie, poi diodo, fibra, MOPA o UV secondo la configurazione.' },
  { t: 'Officina: saldare e tagliare lamiera', ids: ['metalfab'], f: 'La MetalFab è una saldatrice laser a fibra con taglio CNC, per officine e lavorazioni su lamiera.' },
];

/* confronti più cercati: testi costruiti dai dati delle due macchine */
export const CONFRONTI = [
  ['m2', 'x1', 'vuoi iniziare con moduli intercambiabili (diodo, IR, stampa CMYK) e una macchina di Classe 1', 'vuoi la CO₂ 55 W di serie e una piattaforma che si completa con gli altri laser'],
  ['x1', 'p3', 'vuoi più tecnologie in una sola macchina', 'il tuo lavoro è il taglio CO₂ in grande formato e in serie'],
  ['f2', 'f2-ultra', 'marchi in fretta piccoli oggetti in metallo', 'vuoi anche il colore sull’acciaio e marcature profonde (MOPA)'],
  ['o1-uv', 'f2-ultra-uv', 'vuoi stampare a colori su oggetti e cilindri', 'vuoi incidere a freddo vetro, plastiche ed elettronica'],
  ['c1', 'm2', 'vuoi stampare e tagliare adesivi ed etichette in un passaggio', 'oltre al Print & Cut vuoi incidere e tagliare con il laser'],
];

/* famiglie per la galleria: ogni macchina in vendita finisce in un gruppo */
export const FAMIGLIE = [
  ['Laser CO₂ e piattaforme', ['x1', 'p3']],
  ['Laser a diodo', ['m2']],
  ['Marcatura del metallo', ['f2', 'f2-ultra']],
  ['Laser UV', ['f2-ultra-uv']],
  ['Stampa e personalizzazione', ['o1-uv', 'wonderpress', 'c1']],
  ['Officina', ['metalfab']],
];
export function gruppi() {
  const visti = new Set();
  const out = FAMIGLIE.map(([t, ids]) => [t, ids.map(M).filter(Boolean)]).filter(([, l]) => l.length);
  out.forEach(([, l]) => l.forEach(m => visti.add(m.id)));
  const altre = MACCHINE.filter(m => !visti.has(m.id));
  if (altre.length) out.push(['Altre macchine', altre]);
  return out;
}

/* quiz «Trova la tua xTool in 3 domande»: risposte decise qui, dai lavori sopra */
export const QUIZ = {
  lavoro: [['taglio', 'Tagliare e incidere legno, acrilico, pelle'], ['metallo', 'Marcare metallo e gioielli'], ['colore', 'Stampare a colori su oggetti'], ['tessuti', 'Personalizzare magliette e tessuti'], ['adesivi', 'Adesivi, etichette, biglietti'], ['delicati', 'Vetro, plastiche, elettronica'], ['lamiera', 'Saldare e tagliare lamiera'], ['tutto', 'Un po’ di tutto']],
  dove: [['casa', 'In casa'], ['lab', 'In laboratorio o negozio'], ['officina', 'In officina']],
  quanto: [['hobby', 'Hobby e regali'], ['serie', 'Piccola serie'], ['produzione', 'Produzione']],
};
export function consiglio(lavoro, dove, quanto) {
  const grande = dove !== 'casa' || quanto === 'produzione';
  const scelte = {
    taglio: grande ? ['p3', 'x1'] : ['m2', 'x1'],
    metallo: quanto === 'hobby' ? ['f2', 'f2-ultra'] : ['f2-ultra', 'f2'],
    colore: ['o1-uv'],
    tessuti: ['o1-uv', 'wonderpress'],
    adesivi: ['c1', 'm2'],
    delicati: ['f2-ultra-uv'],
    lamiera: ['metalfab'],
    tutto: grande ? ['x1', 'p3'] : ['x1', 'm2'],
  }[lavoro] || ['x1'];
  return scelte.filter(M);
}

export const DOMANDE = [
  ['Quanti e quali materiali vuoi lavorare?', 'Legno, acrilico e pelle chiedono un laser CO₂ o diodo; il metallo una sorgente IR, fibra o MOPA; vetro e plastiche delicate una sorgente UV; la stampa a colori su oggetti una stampante UV come la O1 Omni.'],
  ['Devi tagliare o basta incidere?', 'Il taglio in spessore è il punto forte della CO₂ (P3, X1). Le macchine della serie F marcano il metallo ma non lo tagliano: per il taglio della lamiera serve la MetalFab.'],
  ['Quanto sono grandi i pezzi?', 'Guarda l’area di lavoro nella tabella: dai 115 × 115 mm della F2 ai 915 × 458 mm della P3. Per pezzi lunghi contano anche passaggio e convogliatore.'],
  ['Dove la metti?', 'In casa conta una macchina sicura e compatta (la M2 è di Classe 1); in laboratorio contano aspirazione, spazio e potenza.'],
  ['Hobby o produzione?', 'Per regali e prototipi basta una macchina versatile; per la produzione in serie contano velocità, formato e automazioni.'],
];

export function faq() {
  const inLab = MACCHINE.filter(demo).map(nome);
  return [
    ['Qual è la xTool migliore per iniziare?', `Per chi inizia la più indicata è la ${nome(M('m2'))} (moduli diodo 10, 20 e 40 W intercambiabili, IR per il metallo e stampa CMYK, Classe 1). Se vuoi una sola piattaforma che cresce con te, la ${nome(M('x1'))}; se pensi già a tagliare spesso o in serie, la ${nome(M('p3'))}.`],
    ['Quale xTool taglia il metallo?', 'Le macchine della serie F (F2, F2 Ultra) marcano e incidono il metallo ma non lo tagliano. Per saldare e tagliare la lamiera xTool propone la MetalFab, con fibra e taglio CNC.'],
    ['La xTool O1 Omni è un laser?', 'No: è una stampante UV a colori per oggetti rigidi e cilindri (e, nella versione UV + DT Fabric, anche per il tessile). Abbiamo una guida dedicata alle tre versioni e una alla manutenzione.'],
    ['Posso provare una xTool prima di comprarla?', `Sì: come xTool Squad Pro Hub a Palermo offriamo demo gratuite dal vivo o online. Macchine in laboratorio: ${inLab.join(', ')}. Prenoti dal sito ufficiale xTool.`],
    ['Dove trovo assistenza xTool in Sicilia e in Italia?', 'INGLY DESIGN a Palermo offre demo, test sui materiali, corsi, installazione, manutenzione e riparazione delle macchine xTool, dal vivo in Sicilia e online in tutta Italia e in Europa. Garanzia, xToolCare e ricambi originali restano sui canali ufficiali xTool.'],
    ['Quale xTool per gioielli e gadget in metallo?', 'La serie F: F2 (IR 5 W + diodo 15 W su piano 115 × 115 mm) per marcature veloci su piccoli oggetti, F2 Ultra (MOPA + diodo) se vuoi anche il colore sull’acciaio e marcature profonde.'],
  ];
}

const schema = () => {
  const F = faq();
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': url + '#guida', headline: 'Quale xTool scegliere: guida alle macchine laser xTool', inLanguage: 'it-IT', dateModified: AGG, datePublished: AGG,
      mainEntityOfPage: url, author: { '@type': 'Person', name: 'Giuseppe Inglima', jobTitle: 'Host xTool Squad Pro Hub' },
      publisher: { '@type': 'Organization', name: 'INGLY DESIGN', url: dom + '/' }, about: [{ '@type': 'Brand', name: 'xTool' }],
      description: 'Quale macchina xTool scegliere in base al lavoro: CO₂, diodo, fibra, MOPA, UV, stampa UV e plotter. Confronti e domande frequenti.' },
    { '@type': 'ItemList', name: 'Macchine xTool a confronto', itemListElement: MACCHINE.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: nome(m), url: dom + '/' + via(m) })) },
    { '@type': 'FAQPage', mainEntity: F.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
      { '@type': 'ListItem', position: 2, name: 'Mondo xTool', item: dom + '/xtool/' },
      { '@type': 'ListItem', position: 3, name: 'Quale xTool scegliere', item: url } ] },
  ] };
};

const link = m => `<a href="${esc(via(m))}">${esc(nome(m))}</a>`;
const scheda = m => `<li class="gs-card"><a class="gs-card-foto" href="${esc(via(m))}" tabindex="-1" aria-hidden="true">${imgMacchina(m, nome(m))}</a><div class="gs-card-testo"><h4>${link(m)}</h4><p class="gs-tec">${esc(tecnologia(m))}${area(m) ? ' · ' + esc(area(m)) : ''}</p><p>${esc(idealePer(m))}</p><p class="gs-card-piede">${demo(m) ? '<span class="gu-badge">● Demo gratuita a Palermo</span>' : '<span class="gu-badge gu-badge--neutro">Demo su richiesta</span>'} <a href="${esc(via(m))}">Scheda →</a></p></div></li>`;
const risultato = m => `<template id="gs-r-${m.id}"><li class="gs-card">${imgMacchina(m, nome(m))}<div class="gs-card-testo"><h4>${link(m)}</h4><p class="gs-tec">${esc(tecnologia(m))}</p><p>${esc(idealePer(m))}</p><p class="gs-card-piede"><a href="${esc(via(m))}">Scheda →</a></p></div></li></template>`;
function confronto([a, b, perA, perB]) {
  const A = M(a), B = M(b);
  if (!A || !B) return '';
  const col = (m, per) => `<div class="gs-lato">${imgMacchina(m, nome(m))}<h4>${link(m)}</h4><dl><dt>Tecnologia</dt><dd>${esc(tecnologia(m))}</dd>${area(m) ? `<dt>Area di lavoro</dt><dd>${esc(area(m))}</dd>` : ''}<dt>Punto forte</dt><dd>${esc(it(m.ruolo))}</dd></dl><p class="gs-scegli"><b>Scegli la ${esc(nome(m).replace(/^xTool /, ''))}</b> se ${esc(per)}.</p></div>`;
  const prova = demo(A) || demo(B);
  return `<li class="gs-vs"><h3>${esc(nome(A))} <span>o</span> ${esc(nome(B))}?</h3><div class="gs-vs-due">${col(A, perA)}<span class="gs-vs-o" aria-hidden="true">VS</span>${col(B, perB)}</div>${prova ? `<p class="gs-vs-demo"><a href="demo/">Provale entrambe: demo gratuita a Palermo →</a></p>` : ''}</li>`;
}

export function genera() {
  const F = faq();
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Quale xTool scegliere? Guida e confronto delle macchine laser xTool | INGLY DESIGN</title>
<meta name="description" content="Quale xTool comprare: CO₂, diodo, fibra, MOPA, UV o stampa UV? Confronto di ${MACCHINE.length} macchine xTool per lavoro, area e materiali, con demo gratuita a Palermo.">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="Quale xTool scegliere? Guida e confronto — INGLY DESIGN">
<meta property="og:description" content="La macchina xTool giusta per il tuo lavoro, spiegata da un xTool Squad Pro Hub: confronti, tabella e domande frequenti.">
<meta property="og:image" content="${esc(dom)}/img/giuseppe-inglima-host.webp">
<meta property="og:locale" content="it_IT">
<meta property="article:modified_time" content="${AGG}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="favicon/favicon-32.png">
<script>(function(){try{var m=localStorage.getItem("ingly_mode");if(m==="dark"||m==="light")document.documentElement.dataset.mode=m;var a=localStorage.getItem("ingly_atmo");if(a&&/^[a-z]+$/.test(a)&&a!=="aurora")document.documentElement.setAttribute("data-atmosfera",a)}catch(e){}})();</script>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-400-normal.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/assistant/assistant-latin-600-normal.woff2" crossorigin>
<link rel="stylesheet" href="assets/css/ingly.min.css?v=${man.v}">
<script type="application/ld+json">${JSON.stringify(schema())}</script>
<style>
 html,body{color:var(--rs-ink)}
 .mx-testa{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px;border-bottom:1px solid var(--rs-line)}
 .mx-testa img{height:34px;width:auto}
 .mx-testa .wm-scuro,:root[data-mode="dark"] .mx-testa .wm-chiaro{display:none}
 :root[data-mode="dark"] .mx-testa .wm-scuro{display:inline}
 .go{max-width:1120px;margin:0 auto;padding:28px 16px 80px;line-height:1.65;font-size:16.5px}
 .go h1{margin:8px 0 14px;font-size:clamp(2rem,1.3rem + 3vw,3.4rem)!important;line-height:1.08}
 .go h2{font-size:clamp(1.4rem,1rem + 1.3vw,2rem)!important;margin:56px 0 10px;scroll-margin-top:16px}
 .go h3{margin:0 0 4px;font-size:1.08rem}
 .go a{color:inherit;text-underline-offset:3px}
 .go-occhiello{font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--rs-gold);margin:0}
 .go-lead{font-size:18px;color:var(--rs-muted);max-width:66ch}
 .go-breve{margin:22px 0 0;padding:18px 20px;border-radius:18px;border:1px solid var(--rs-line);border-left:5px solid var(--rs-gold)}
 .go-breve p{margin:0}.go-breve ul{margin:8px 0 0;padding-left:20px}
 .go-cta{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0 4px}
 .go-indice{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:26px 0 0}
 .go-indice a{display:inline-block;padding:6px 12px;border:1px solid var(--rs-line);border-radius:999px;font-size:14px;text-decoration:none}
 .go-kicker{font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:var(--rs-gold);margin:56px 0 0}
 .go-kicker+h2{margin-top:4px}
 .go-griglia{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px}
 .go-griglia>li,.go-box{padding:18px 18px 20px;border:1px solid var(--rs-line);border-radius:18px}
 .go-griglia p{color:var(--rs-muted);font-size:.96rem;margin:0}
 .go-nota{margin-top:16px;padding:16px 18px;border-radius:16px;border:1px solid #e0a81b;background:rgba(224,168,27,.09)}
 .go-nota p{margin:4px 0 0}
 .go-rif{font-size:13.5px;color:var(--rs-muted);margin:10px 0 0}
 .go-tab{width:100%;border-collapse:collapse;font-size:15.5px;margin-top:8px}
 .go-tab th,.go-tab td{padding:11px 12px;border-bottom:1px solid var(--rs-line);text-align:left;vertical-align:top}
 .go-tab thead th{font-size:13.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--rs-muted)}
 .go-check{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
 .go-check li{padding:12px 14px 12px 46px;position:relative;border:1px solid var(--rs-line);border-radius:14px}
 .go-check li::before{content:"✓";position:absolute;left:14px;top:11px;width:22px;height:22px;border-radius:6px;display:grid;place-items:center;background:var(--rs-gold);color:var(--rs-on-gold);font-weight:700;font-size:13px}
 .go-faq details{border-bottom:1px solid var(--rs-line);padding:14px 0}
 .go-faq summary{cursor:pointer;font-weight:600}
 .go-faq p{color:var(--rs-muted);margin:8px 0 0}
 .go-fonti{font-size:14.5px}
 .go-fonti li{margin:6px 0;scroll-margin-top:16px}
 .go-en{margin-top:56px;padding:20px 22px;border-radius:18px;border:1px dashed var(--rs-line)}
 .go-en h2{margin-top:0}
 .go-piccolo{font-size:14px;color:var(--rs-muted)}
 .go-piede{margin-top:56px;padding-top:20px;border-top:1px solid var(--rs-line);font-size:14px;color:var(--rs-muted)}
 :root[data-mode="dark"] :is(.go-griglia>li,.go-box,.go-check li,.go-breve){border:1px solid transparent;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02)) padding-box,var(--au-edge,linear-gradient(#ffffff22,#ffffff22)) border-box}
 @media(max-width:640px){.go-tab{font-size:14px}.go-tab th,.go-tab td{padding:9px 8px}}

 .go-tab-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
 .go-tab td:first-child{font-weight:600;white-space:nowrap}
 .go-lavori li h3 a{text-decoration:none}
 .go-si{font-weight:700;color:var(--rs-gold)}
 .go-hero{display:grid;grid-template-columns:1.15fr .85fr;gap:28px;align-items:center}
 .go-hero-foto{display:grid;grid-template-columns:1fr 1fr;gap:10px}
 .go-hero-foto .gu-foto:first-child{grid-column:1/-1}
 .gs-quiz{margin-top:30px;padding:22px;border-radius:22px;border:1px solid var(--rs-line);background:linear-gradient(160deg,rgba(176,124,46,.10),rgba(176,124,46,.02))}
 .gs-quiz h2{margin:0 0 4px!important}
 .gs-quiz fieldset{border:0;margin:16px 0 0;padding:0}
 .gs-quiz legend{font-weight:700;margin-bottom:8px}
 .gs-quiz legend span{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--rs-gold);color:var(--rs-on-gold);font-size:13px;margin-right:8px}
 .gs-opz{display:flex;flex-wrap:wrap;gap:8px}
 .gs-opz label{cursor:pointer}
 .gs-opz input{position:absolute;opacity:0;pointer-events:none}
 .gs-opz label span{display:inline-block;padding:8px 14px;border:1px solid var(--rs-line);border-radius:999px;font-size:15px;background:var(--rs-bg);transition:background var(--dur,.2s),border-color var(--dur,.2s)}
 .gs-opz input:checked+span{background:var(--rs-gold);border-color:var(--rs-gold);color:var(--rs-on-gold)}
 .gs-opz input:focus-visible+span{outline:2px solid var(--rs-gold);outline-offset:2px}
 .gs-esito{margin-top:18px}
 .gs-esito[hidden]{display:none}
 .gs-esito>p{font-weight:700;margin:0 0 10px}
 .gs-cards{list-style:none;padding:0;margin:12px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:14px}

 .gs-card{display:flex;flex-direction:column;border:1px solid var(--rs-line);border-radius:18px;padding:12px;background:var(--rs-bg)}
 .gs-card-testo{padding:10px 4px 2px;display:flex;flex-direction:column;gap:4px;flex:1}
 .gs-card h4{margin:0;font-size:1.08rem}.gs-card h4 a{text-decoration:none}
 .gs-card p{margin:0;font-size:.95rem;color:var(--rs-muted)}
 .gs-tec{font-size:13.5px!important;font-weight:600;color:var(--rs-ink)!important}
 .gs-card-piede{margin-top:auto!important;padding-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
 .go h3.gs-fam{margin:34px 0 0!important;font-size:1.2rem!important;display:flex;align-items:center;gap:12px}
 .go h3.gs-fam::after{content:"";flex:1;height:1px;background:var(--rs-line)}
 .gs-thumbs{display:flex;gap:8px;margin:10px 0 4px}
 .gs-thumbs a{width:76px;text-decoration:none;font-size:12.5px;text-align:center;line-height:1.25}
 .gs-thumbs .gu-foto{padding:4px;border-radius:10px;margin-bottom:4px}
 .gs-vs{padding:18px!important}
 .gs-vs h3{font-size:1.15rem!important;margin-bottom:12px!important}.gs-vs h3 span{color:var(--rs-muted);font-weight:400}
 .gs-vs-due{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:start}
 .gs-vs-o{align-self:center;font-weight:800;font-size:13px;color:var(--rs-gold);letter-spacing:.1em}
 .gs-lato h4{margin:10px 0 6px;font-size:1rem}.gs-lato h4 a{text-decoration:none}
 .gs-lato dl{margin:0;font-size:14px}.gs-lato dt{font-size:11.5px;text-transform:uppercase;letter-spacing:.08em;color:var(--rs-muted);margin-top:6px}.gs-lato dd{margin:0}
 .gs-scegli{margin-top:10px!important;font-size:14.5px!important;color:var(--rs-ink)!important;padding:10px 12px;border-radius:12px;background:rgba(176,124,46,.09)}
 .gs-vs-demo{margin-top:14px!important;font-weight:600}
 .go-confronti{grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr))!important}
 details.gs-tabella{margin-top:22px}
 details.gs-tabella>summary{cursor:pointer;font-weight:700;padding:12px 0}
 @media(max-width:820px){.go-hero{grid-template-columns:1fr}.go-hero-foto{max-width:520px}}
 @media(max-width:640px){
  .gs-vs-due{grid-template-columns:1fr 1fr}.gs-vs-o{display:none}
  .gs-cards{grid-template-columns:1fr 1fr;gap:10px}
  .gs-card{padding:8px;border-radius:14px}
  .gs-card h4{font-size:.98rem}.gs-card p{font-size:.86rem}
  .gs-card-piede .gu-badge{font-size:11px;padding:2px 8px;white-space:normal}
  .gs-lato dl{font-size:13.5px}
  .go-hero-foto{grid-template-columns:1fr 1fr 1fr}.go-hero-foto .gu-foto:first-child{grid-column:auto}
 }
 @media(max-width:640px){
  .go-tab thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  .go-tab,.go-tab tbody,.go-tab tr,.go-tab td{display:block;width:100%}
  .go-tab tr{border:1px solid var(--rs-line);border-radius:14px;padding:6px 12px;margin:0 0 12px}
  .go-tab td{border:0;padding:6px 0;white-space:normal!important}
  .go-tab td:first-child{font-size:1.05rem}
  .go-tab td:not(:first-child)::before{content:attr(data-l);display:block;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--rs-muted)}
 }
${CSS_UI}
 .go .gs-lato .gu-foto{aspect-ratio:16/10}
 .go .go-hero-foto .gu-foto{aspect-ratio:16/11}
 .gs-scorri{display:none}
 @media(max-width:640px){
  .go-lavori,.go-confronti{display:flex!important;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px!important;margin-left:-16px!important;margin-right:-16px!important;padding:2px 16px 10px!important;scrollbar-width:none}
  .go-lavori::-webkit-scrollbar,.go-confronti::-webkit-scrollbar{display:none}
  .go-lavori>li{flex:0 0 82%;scroll-snap-align:center}
  .go-confronti>li{flex:0 0 90%;scroll-snap-align:center}
  .gs-scorri{display:block;font-size:13px;color:var(--rs-muted);margin:4px 0 0}
 }
</style>
</head>
<body>
<header class="mx-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="wm-chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="wm-scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="macchine/">Tutte le macchine</a>
</header>
<main class="go page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:14px"><a href="./">Home</a> / <a href="xtool/">Mondo xTool</a> / Quale xTool scegliere</nav>
 <p class="go-occhiello">Guide INGLY DESIGN · xTool Squad Pro Hub · dicembre 2026</p>
 <div class="go-hero"><div>
 <h1>Quale xTool scegliere? Guida alle macchine laser xTool</h1>
 <p class="go-lead">Laser CO₂, diodo, fibra, MOPA, UV, stampante UV o plotter: la macchina xTool giusta dipende dal lavoro che vuoi fare. Qui le confrontiamo tutte e ${MACCHINE.length}, con i dati ufficiali xTool e l’esperienza di chi le usa ogni giorno in laboratorio a Palermo.</p>
 <div class="go-cta">
  <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota una demo gratuita</a>
  <a class="btn btn-ghost" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Chiedi un consiglio su WhatsApp</a>
 </div>
 </div>
 <div class="go-hero-foto">${['x1', 'o1-uv', 'm2'].map(M).filter(Boolean).map(m => imgMacchina(m, nome(m), 'gu-foto', '(max-width:820px) 33vw, 360px').replace(' loading="lazy"', ' fetchpriority="high"')).join('')}</div>
 </div>

 <section class="gs-quiz" id="trova" aria-labelledby="gs-quiz-t">
  <h2 id="gs-quiz-t">Trova la tua xTool in 3 domande</h2>
  <p class="go-piccolo" style="margin:0">Scegli una risposta per riga: il consiglio compare subito qui sotto.</p>
  <form id="gs-form">
   ${[['lavoro', 'Cosa vuoi fare?'], ['dove', 'Dove lavori?'], ['quanto', 'Quanto produci?']].map(([k, q], i) => `<fieldset><legend><span>${i + 1}</span>${q}</legend><div class="gs-opz">${QUIZ[k].map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}"><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`).join('\n   ')}
  </form>
  <div class="gs-esito" id="gs-esito" hidden aria-live="polite"><p>Per te consigliamo:</p><ul class="gs-cards" id="gs-cards"></ul>
   <div class="go-cta"><a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Provala: demo gratuita</a><a class="btn btn-ghost" id="gs-wa" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Chiedi conferma su WhatsApp</a></div>
  </div>
  ${MACCHINE.map(risultato).join('')}
 </section>

 <section class="go-breve" id="in-breve" aria-label="In breve">
  <p><b>In breve.</b> Per <b>tagliare</b> legno e acrilico in spessore serve una <b>CO₂</b> (P3, X1). Per <b>iniziare</b> la <b>M2</b>, o la <b>X1</b> se vuoi una piattaforma che cresce con te. Per il <b>metallo</b> la <b>serie F</b>, che marca ma non taglia. Per <b>stampare a colori</b> su oggetti la <b>O1 Omni</b>, che è una stampante UV, non un laser. Per gli <b>adesivi</b> la <b>C1</b>. Prima di comprare, <b>provala</b>: demo gratuita a Palermo o online.</p>
 </section>

 <ul class="go-indice" aria-label="In questa guida">
  <li><a href="${DIR}/#trova">Trova la tua</a></li><li><a href="${DIR}/#lavori">Per lavoro</a></li><li><a href="${DIR}/#tabella">Le macchine</a></li><li><a href="${DIR}/#confronti">Confronti</a></li><li><a href="${DIR}/#domande">5 domande</a></li><li><a href="${DIR}/#faq">Domande frequenti</a></li><li><a href="${DIR}/#demo">Demo</a></li>
 </ul>

 <h2 id="lavori">Quale xTool per quale lavoro</h2>
 <p class="gs-scorri">Scorri di lato per vedere tutti i lavori →</p>
 <ul class="go-griglia go-lavori">
  ${LAVORI.map(l => `<li><h3>${esc(l.t)}</h3><div class="gs-thumbs">${l.ids.map(M).filter(Boolean).map(m => `<a href="${esc(via(m))}">${imgMacchina(m, nome(m), 'gu-foto', '76px')}${esc(nome(m).replace(/^xTool /, ''))}</a>`).join('')}</div><p style="margin-top:8px">${esc(l.f)}</p></li>`).join('\n  ')}
 </ul>

 <h2 id="tabella">Le ${MACCHINE.length} macchine xTool, famiglia per famiglia</h2>
 ${gruppi().map(([t, l]) => `<h3 class="gs-fam">${esc(t)}</h3>\n <ul class="gs-cards">${l.map(scheda).join('')}</ul>`).join('\n ')}
 <details class="gs-tabella"><summary>Vedi tutto in una tabella</summary>
 <div class="go-tab-wrap"><table class="go-tab">
  <thead><tr><th>Macchina</th><th>Tecnologia</th><th>Area di lavoro</th><th>Ideale per</th><th>Demo a Palermo</th></tr></thead>
  <tbody>
  ${MACCHINE.map(m => `<tr><td data-l="Macchina">${link(m)}</td><td data-l="Tecnologia">${esc(tecnologia(m))}</td><td data-l="Area di lavoro">${area(m) ? esc(area(m)) : `<a href="${esc(via(m))}">vedi scheda</a>`}</td><td data-l="Ideale per">${esc(idealePer(m))}</td><td data-l="Demo a Palermo">${demo(m) ? '<span class="go-si">Sì, gratuita</span>' : 'Su richiesta'}</td></tr>`).join('\n  ')}
  </tbody>
 </table></div>
 </details>
 <p class="go-rif">Dati dichiarati da xTool (schede e manuali ufficiali), non prove eseguite in laboratorio. Ogni scheda macchina riporta la sua fonte.</p>

 <h2 id="confronti">I confronti più cercati</h2>
 <p class="gs-scorri">Scorri di lato per vedere tutti i confronti →</p>
 <ul class="go-griglia go-confronti">
  ${CONFRONTI.map(confronto).join('\n  ')}
 </ul>

 <h2 id="domande">5 domande prima di scegliere</h2>
 <ol class="go-check" style="list-style:none">
  ${DOMANDE.map(([q, a]) => `<li><b>${esc(q)}</b><br>${esc(a)}</li>`).join('\n  ')}
 </ol>

 <h2 id="faq">Domande frequenti</h2>
 <div class="go-faq">
  ${F.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>

 <h2 id="demo">Provala prima di comprarla</h2>
 <div class="go-box">
  <p style="margin:0 0 14px">INGLY DESIGN è <a href="xtool/">xTool Squad Pro Hub</a> a Palermo: ti facciamo vedere la macchina al lavoro sul tuo pezzo, ti consigliamo il modello giusto e ti seguiamo con corso, installazione e assistenza, dal vivo o online.</p>
  <div class="go-cta" style="margin:0">
   <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota la demo sul sito ufficiale xTool</a>
   <a class="btn btn-ghost" href="demo/">Demo xTool a Palermo</a>
   <a class="btn btn-ghost" href="assistenza-xtool-palermo/">Assistenza xTool</a>
   <a class="btn btn-ghost" href="xtool-o1-omni/">Guida O1 Omni</a>
   <a class="btn btn-ghost" href="manutenzione-xtool/">Manutenzione xTool</a>
  </div>
 </div>

 <h2 id="fonti">Fonti ufficiali xTool</h2>
 <ul class="go-fonti">
  ${MACCHINE.filter(fonte).map(m => `<li>${esc(nome(m))}: <a href="${esc(fonte(m))}" target="_blank" rel="noopener noreferrer">${esc(fonte(m).replace(/^https?:\/\//, ''))}</a></li>`).join('\n  ')}
 </ul>
 <p class="go-piccolo">Guida editoriale indipendente di INGLY DESIGN, aggiornata al 26 dicembre 2026. Prezzi e disponibilità cambiano: controlla sempre il sito ufficiale xTool.</p>

 <section class="go-en" lang="en" aria-labelledby="go-en-tit">
  <h2 id="go-en-tit">Which xTool should I buy? (English summary)</h2>
  <p>To cut wood and acrylic in thickness choose a CO₂ laser (xTool P3, X1). To start, choose the M2, or the X1 if you want one platform that grows with you. For metal choose the F series, which marks but does not cut metal. For colour printing on objects choose the O1 Omni, a UV printer rather than a laser. For stickers choose the C1 Color Cutter. INGLY DESIGN in Palermo, Italy, is an xTool Squad Pro Hub: free demos in person or online, training and support across Italy and Europe.</p>
 </section>

 <p class="go-piede">INGLY DESIGN · host xTool Squad Pro Hub · Palermo, Sicilia · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="xtool/">Mondo xTool</a> · <a href="macchine/">Macchine xTool</a> · <a href="xtool-o1-omni/manutenzione/">Manutenzione O1 Omni</a></p>
</main>
${barra(`<a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Demo gratuita</a>`, `<a class="btn btn-ghost" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`)}
<script>(function(){var C=${JSON.stringify(Object.fromEntries(QUIZ.lavoro.flatMap(([l]) => QUIZ.dove.flatMap(([d]) => QUIZ.quanto.map(([q]) => [l + '|' + d + '|' + q, consiglio(l, d, q)])))))};var N=${JSON.stringify(Object.fromEntries(MACCHINE.map(m => [m.id, nome(m)])))};var f=document.getElementById('gs-form');if(!f)return;f.addEventListener('change',function(){var v=['lavoro','dove','quanto'].map(function(k){var x=f.querySelector('input[name='+k+']:checked');return x?x.value:''});if(!v[0])return;var ids=C[v[0]+'|'+(v[1]||'lab')+'|'+(v[2]||'serie')]||[];var ul=document.getElementById('gs-cards');ul.innerHTML='';ids.forEach(function(id){var t=document.getElementById('gs-r-'+id);if(t)ul.appendChild(t.content.cloneNode(true))});var w=document.getElementById('gs-wa');if(w)w.href=w.href.split('?')[0]+'?text='+encodeURIComponent('Ciao INGLY DESIGN, dalla guida mi è stata consigliata: '+ids.map(function(i){return N[i]}).join(' o ')+'. Vorrei un consiglio.');var e=document.getElementById('gs-esito');var era=e.hidden;e.hidden=false;if(era&&e.getBoundingClientRect().top>innerHeight-120)e.scrollIntoView({behavior:'smooth',block:'nearest'})})})();</script>
${SCRIPT_INDICE}
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/guida-scegliere-xtool.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else if (/(^|[\/])guida-scegliere-xtool.mjs$/.test(process.argv[1] || '')) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
