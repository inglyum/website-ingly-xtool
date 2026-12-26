/* Guida «Manutenzione xTool e problemi comuni» (2026-12-26).
   Pagina perno per chi cerca «manutenzione xTool», «pulizia lente xTool»,
   «xTool non taglia», «surriscaldamento laser xTool». Ogni indicazione
   (frequenze, prodotti, procedure) è presa da un articolo ufficiale del
   xTool Support Center ed è accompagnata dalla sua lettera di fonte:
   niente valori scritti a memoria. Indirizzo con le parole chiave (regola 15). */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { segmentoMacchina } from '../assets/js/indirizzo-prodotto.js';
import { imgMacchina, CSS as CSS_UI, CSS_GUIDE, barra, altreGuide, SCRIPT_INDICE } from './guide-ui.mjs';

export const DIR = 'manutenzione-xtool';
export const FILE = DIR + '/index.html';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json');
const man = J('assets/css/ingly.manifest.json');
const DM = J('data/macchine.json');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = dominio(cfg.seo);
const url = dom + '/' + DIR + '/';
const AGG = '2026-12-26';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waTxt = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, ho letto la guida sulla manutenzione xTool. Ho un problema con la mia macchina: …');
const prenota = String((cfg.demo && cfg.demo.bookingUrl) || 'https://support.xtool.com/demo-room/host-instruction?id=2528');
const macchina = id => DM.catalogo.find(m => m.id === id && m.stato === 'pubblicato');
const viaM = id => { const m = macchina(id); return m ? 'macchine/' + segmentoMacchina(m) + '/' : ''; };

/* Fonti ufficiali xTool Support Center (lette il 26/12/2026). */
export const FONTI = [
  ['https://support.xtool.com/article/2849', 'xTool P3 Maintenance Guide'],
  ['https://support.xtool.com/article/2903', 'How to Clean Focus Lens, Window Lens, and Laser Mirror of xTool P3'],
  ['https://support.xtool.com/article/2567', 'Troubleshoot Incomplete or Failed Cuts for xTool P3'],
  ['https://support.xtool.com/article/2568', 'Troubleshoot No Laser Output for xTool P3'],
  ['https://support.xtool.com/article/1696', 'How to Clean the Laser Mirrors of P2S'],
  ['https://support.xtool.com/article/1479', 'xTool P2/P2S Q&A for xTool Partners'],
  ['https://support.xtool.com/article/1789', 'P2S Troubleshooting: «Water tank temperature too high»'],
  ['https://support.xtool.com/article/829', 'xTool P2/P2S Won’t Cut Through the Material'],
  ['https://www.xtool.com/blogs/xtool-academy/laser-maintenance-in-winter', 'Laser Machine Maintenance in the Winter'],
  ['https://support.xtool.com/article/3342', 'Cleaning and Maintenance of Laser Module for xTool M2'],
  ['https://support.xtool.com/article/3324', 'xTool M2 FAQ'],
  ['https://support.xtool.com/article/3388', 'Troubleshoot «Laser Head Overheat Alarm» for xTool M2 (5002/5047/5048)'],
  ['https://support.xtool.com/article/2881', 'xTool M2 3W Infrared Module User Guide'],
  ['https://support.xtool.com/article/3441', 'xTool M2 Laser Module Cannot Emit Laser Beam'],
  ['https://support.xtool.com/article/1856', 'xTool S1 FAQs'],
  ['https://support.xtool.com/article/1037', 'S1 Safety First'],
  ['https://support.xtool.com/article/1065', 'Replace the Lens Protector for xTool S1'],
  ['https://support.xtool.com/article/1190', 'xTool S1 Won’t Cut Through the Material / Laser Power Attenuation'],
  ['https://support.xtool.com/article/2304', 'Cleaning and Maintenance for xTool F2 Ultra'],
  ['https://support.xtool.com/article/1961', 'xTool F2 Ultra User Guide'],
  ['https://support.xtool.com/article/2856', 'Routine Care and Cleaning Tips for xTool F2 Ultra UV'],
  ['https://support.xtool.com/article/2870', 'FAQs on xTool F2 Ultra UV'],
  ['https://support.xtool.com/article/1390', 'Troubleshoot Not Cutting Through Material for xTool F1 Ultra'],
  ['https://support.xtool.com/article/3932', 'Routine Maintenance for xTool X1'],
  ['https://support.xtool.com/article/2146', 'Routine Care for xTool MetalFab CNC Cutter'],
  ['https://support.xtool.com/article/924', 'Laser Fails to Cut Through Materials'],
];
const LETTERE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const F = u => { const i = FONTI.findIndex(([x]) => x.endsWith(u)); if (i < 0) throw new Error('fonte mancante ' + u); return LETTERE[i]; };
const rif = (...u) => `<p class="go-rif">Fonti ufficiali xTool: ${u.map(F).map(l => `<a href="${DIR}/#fonte-${l}">${l}</a>`).join(', ')}</p>`;

/* per macchina: cosa pulire, ogni quanto, con cosa — solo valori dichiarati da xTool */
export const MACCHINE_GUIDA = [
  { id: 'p3', t: 'xTool P3 (CO₂ 80 W)', punti: [
    'Lenti (focale e finestra) e specchi: controllo e pulizia ogni giorno; ogni 4 ore se lavori ad alta potenza in modo continuo.',
    'Specchio combinatore (beam combiner): ispezione ogni 6 mesi, ogni 3 mesi se lavori più di 4 ore al giorno; dopo l’ispezione va ricalibrato il percorso ottico.',
    'Come: prima soffia via la polvere, poi spruzza il detergente (alcol isopropilico ad alta concentrazione) e passa un panno ottico in una sola direzione, senza lasciare aloni. Appoggia le lenti su un panno pulito, mai sul piano.',
    'Ossidazione leggera: di solito non toglie potenza, si pulisce e si riusa; ottiche molto ossidate o danneggiate vanno sostituite.',
    'L’alcol isopropilico è infiammabile: lontano da calore e fiamme.' ], quando: [['Ogni giorno', 'lenti e specchi'], ['Ogni 4 ore', 'se lavori ad alta potenza continua'], ['Ogni 6 mesi', 'specchio combinatore (3 mesi oltre 4 h al giorno)']], f: ['2849', '2903'] },
  { id: 'm2', t: 'xTool M2 (diodo 10/20/40 W, IR, CMYK)', punti: [
    'Lente di protezione e ugello: puliscili quando te lo chiede xTool Studio; l’autodiagnosi del dispositivo indica quali parti pulire.',
    'Intervalli dichiarati: lente di protezione del modulo blu dopo oltre 42 ore di lavoro cumulative; modulo di messa a fuoco, ventola di aspirazione e altre parti dopo circa 30 ore.',
    'Come: spegni e scollega, smonta il modulo e l’ugello, pulisci lente e ugello con alcol su panno senza pelucchi o cotton fioc, in una sola direzione.',
    'Modulo IR 3 W: per la lente xTool indica alcol isopropilico anidro.',
    'Lente di protezione incrinata: va sostituita; se è danneggiata la lente interna, contatta l’assistenza xTool.' ], quando: [['Quando lo chiede xTool Studio', 'lente e ugello'], ['Oltre 42 ore', 'lente di protezione del modulo blu'], ['Circa 30 ore', 'messa a fuoco e ventole']], f: ['3342', '3324', '2881'] },
  { id: 'f2-ultra', t: 'xTool F2 Ultra (MOPA + diodo)', punti: [
    'Quando: se l’incisione diventa poco profonda o il materiale non si taglia come prima.',
    'Come: scollega la macchina, poi pulisci la lente con un panno senza pelucchi inumidito di alcol, delicatamente, senza graffiarla.',
    'Non sciacquare e non immergere in acqua il modulo ventola.' ], quando: [['Incisione poco profonda', 'pulisci la lente'], ['Taglio peggiorato', 'pulisci la lente']], f: ['2304', '1961'] },
  { id: 'f2-ultra-uv', t: 'xTool F2 Ultra UV', punti: [
    'Pulizia con etanolo assoluto, a macchina scollegata.',
    'Specchi galvo: toccali solo se visibilmente sporchi, mai a mani nude.',
    'Una volta al mese accendi la macchina per circa 30 minuti, per asciugare l’umidità interna.' ], quando: [['Ogni mese', '30 minuti accesa contro l’umidità'], ['Se sporchi', 'specchi galvo, mai a mani nude']], f: ['2856', '2870'] },
  { id: 'x1', t: 'xTool X1', punti: [
    'xTool pubblica una procedura di manutenzione ordinaria dedicata alla X1, diversa a seconda delle sorgenti installate: seguila passo passo.' ], quando: [['Procedura ufficiale', 'secondo le sorgenti installate']], f: ['3932'] },
  { id: 'metalfab', t: 'xTool MetalFab', punti: [
    'Per la parte di taglio CNC xTool pubblica una guida di manutenzione ordinaria dedicata.' ], quando: [['Procedura ufficiale', 'parte di taglio CNC']], f: ['2146'] },
];

/* Macchine in uscita di produzione (P2S, S1: indicazione del titolare 2026-12-26):
   non si consigliano, ma chi le ha già deve trovare come mantenerle. */
export const GIA_IN_USO = [
  { id: 'p2s', t: 'xTool P2S (CO₂ 55 W)', punti: [
    'Specchi: pulizia ogni 2–4 ore di lavoro, con etanolo anidro o alcol isopropilico, cotton fioc senza pelucchi o carta per lenti; prima togli la polvere, poi passa in una sola direzione. Dopo il rimontaggio prova il percorso ottico.',
    'Raffreddamento ad acqua: mai accendere la macchina senza liquido. Se la stanza resta sopra 0 °C, xTool indica acqua purificata o distillata; temperatura ambiente consigliata 10–30 °C.',
    'Inverno: se l’acqua nel tubo gela, il tubo laser si rompe. Svuota o proteggi il circuito quando fa freddo.',
    'Allarme «Temperatura dell’acqua troppo alta»: cause indicate da xTool sono miscela di antigelo sbagliata, ambiente troppo caldo, ventola del raffreddamento guasta o sensore di temperatura; tieni la stanza tra 10 e 30 °C e pulisci radiatore e ventole quando sono sporchi.' ], quando: [['Ogni 2–4 ore', 'specchi'], ['Sempre', 'mai accesa senza liquido'], ['Inverno', 'l’acqua non deve gelare']], f: ['1696', '1479', '1789', 'laser-maintenance-in-winter'] },
  { id: 's1', t: 'xTool S1 (diodo, macchina chiusa)', punti: [
    'Lente: l’intervallo dipende dal modulo. Le FAQ xTool indicano circa 2 ore per il 10 W, 1 ora per il 20 W, 30 minuti per il 40 W. Lo Smart Air Assist aiuta, ma non toglie i controlli.',
    'Pulisci regolarmente trucioli e residui nell’area di lavoro: possono prendere fuoco.',
    'La lente di protezione è un consumabile: si cambia solo se è danneggiata o ha bruciature e opacità che la pulizia non toglie.' ], quando: [['30 min – 2 ore', 'lente, secondo il modulo'], ['Regolarmente', 'residui nell’area di lavoro']], f: ['1856', '1037', '1065'] },
];

/* problemi comuni */
export const PROBLEMI = [
  { id: 'non-taglia', t: 'La macchina non taglia fino in fondo', punti: [
    'Parametri: scegli il materiale giusto in xTool Studio e parti dai valori consigliati; per materiali non ufficiali fai una griglia di prova (Material Test Array). Se non basta: più potenza, meno velocità o più passate.',
    'Fuoco: lo spessore impostato deve essere quello vero.',
    'Ottica: lente sporca = potenza persa. Puliscila; se è bruciata, sostituiscila.',
    'Materiale: deve essere piano; un pezzo imbarcato esce dal fuoco e il taglio resta incompleto. Pannello a lamelle e assistenza aria aiutano.',
    'Limiti del diodo: un laser a diodo blu non taglia materiali trasparenti né il metallo.' ], f: ['924', '2567', '829', '1190', '1390'] },
  { id: 'surriscaldamento', t: 'Allarme di surriscaldamento del modulo (M2: errori 5002, 5047, 5048)', punti: [
    'Ugello e lente di protezione sporchi sono le cause più comuni.',
    'Lascia raffreddare il modulo almeno 15–30 minuti prima di pulirlo.',
    'La polvere sulla ventola riduce lo smaltimento del calore: pulisci pale e copertura con pennello o aria compressa, e rimonta solo quando è asciutta.' ], f: ['3388', '3342'] },
  { id: 'niente-laser', t: 'Il laser non emette', punti: [
    'xTool ha procedure di diagnosi dedicate per ogni macchina: per la P3 e per il modulo della M2 trovi i passaggi negli articoli ufficiali qui sotto. Se dopo i controlli il problema resta, serve l’assistenza.' ], f: ['2568', '3441'] },
];

export const FAQ = [
  ['Ogni quanto va pulita la lente di un laser xTool?', 'Dipende dalla macchina: sulla P3 xTool indica un controllo ogni giorno (ogni 4 ore ad alta potenza continua); sulla M2 quando lo chiede xTool Studio o dopo oltre 42 ore cumulative per la lente di protezione del modulo blu; sulla F2 Ultra quando l’incisione diventa poco profonda; per la X1 c’è una procedura ufficiale dedicata.'],
  ['Con cosa si pulisce la lente di un laser xTool?', 'Con alcol: isopropilico ad alta concentrazione per le ottiche della P3, isopropilico anidro per il modulo IR della M2, etanolo assoluto per la F2 Ultra UV. Sempre con panno o cotton fioc senza pelucchi, in una sola direzione, dopo aver tolto la polvere.'],
  ['Perché il mio laser xTool non taglia più?', 'Le cause più comuni sono parametri non adatti al materiale, fuoco sbagliato, lente sporca o bruciata e materiale non piano. Un diodo blu, inoltre, non taglia materiali trasparenti né metallo.'],
  ['Cosa fare se il modulo laser si surriscalda?', 'Fermati, lascialo raffreddare 15–30 minuti, poi pulisci ugello, lente di protezione e ventola: secondo xTool sono le cause più comuni del surriscaldamento.'],
  ['Fate manutenzione e riparazione xTool in Sicilia?', 'Sì: INGLY DESIGN a Palermo è xTool Squad Pro Hub e offre manutenzione, diagnosi e riparazione delle macchine xTool, dal vivo e online in tutta Italia. Garanzia, xToolCare e ricambi originali restano sui canali ufficiali xTool.'],
];

const schema = () => ({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'TechArticle', '@id': url + '#guida', headline: 'Manutenzione xTool e problemi comuni: guida con le fonti ufficiali', inLanguage: 'it-IT', datePublished: AGG, dateModified: AGG,
    mainEntityOfPage: url, author: { '@type': 'Person', name: 'Giuseppe Inglima', jobTitle: 'Host xTool Squad Pro Hub' },
    publisher: { '@type': 'Organization', name: 'INGLY DESIGN', url: dom + '/' }, about: [{ '@type': 'Brand', name: 'xTool' }],
    citation: FONTI.map(([u]) => u) },
  { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
    { '@type': 'ListItem', position: 2, name: 'Assistenza xTool', item: dom + '/assistenza-xtool-palermo/' },
    { '@type': 'ListItem', position: 3, name: 'Manutenzione xTool', item: url } ] },
] });

const consigliata = id => { const m = macchina(id); return m && !m.fuoriProduzione; };
const fonteLink = u => { const x = FONTI.find(([v]) => v.endsWith(u)); return `<a href="${esc(x[0])}" target="_blank" rel="noopener noreferrer">${esc(x[1])} ↗</a>`; };
const fontiDi = l => `<p class="go-rif gm-fonti"><span>Fonte ufficiale xTool:</span> ${l.map(fonteLink).join(' · ')}</p>`;
const MDATI = id => DM.catalogo.find(m => m.id === id) || { id };
export const scheda = m => `<li id="${m.id}" class="gm-card" data-card="${m.id}"><div class="gm-testa">${imgMacchina(MDATI(m.id), m.t.split(' (')[0], 'gu-foto', '96px')}<div><h3>${esc(m.t)}</h3>${viaM(m.id) && consigliata(m.id) ? `<a class="gm-link" href="${viaM(m.id)}">Scheda della macchina →</a>` : ''}</div></div>${m.quando && m.quando.length ? `<ul class="gm-quando">${m.quando.map(([q, c]) => `<li><b>${esc(q)}</b><span>${esc(c)}</span></li>`).join('')}</ul>` : ''}<p class="gm-sotto">Da controllare <span>— spunta mentre lavori</span></p><ul class="gm-check">${m.punti.map((p, i) => `<li><label><input type="checkbox" name="${m.id}-${i}"><span>${esc(p)}</span></label></li>`).join('')}</ul>${fontiDi(m.f)}</li>`;
const diagnosi = (p, i) => `<details class="gm-diag" id="${p.id}"${i === 0 ? ' open' : ''}><summary><span class="gm-n">${i + 1}</span>${esc(p.t)}</summary><ol class="gm-passi">${p.punti.map(x => `<li>${esc(x)}</li>`).join('')}<li class="gm-ultimo">Ancora niente? <a href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a> con una foto o un video del problema.</li></ol>${fontiDi(p.f)}</details>`;

export function genera() {
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Manutenzione xTool e problemi comuni: pulizia lenti, non taglia, surriscaldamento | INGLY DESIGN</title>
<meta name="description" content="Manutenzione delle macchine xTool (X1, P3, M2, F2 Ultra, F2 Ultra UV): ogni quanto pulire lenti e specchi, con cosa, e cosa fare se non taglia o si surriscalda.">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="Manutenzione xTool e problemi comuni — guida INGLY DESIGN">
<meta property="og:description" content="Pulizia di lenti e specchi, raffreddamento, surriscaldamento e tagli incompleti: la manutenzione delle macchine xTool con le fonti ufficiali.">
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


 .go-griglia ul{margin:8px 0 0;padding-left:18px;color:var(--rs-muted);font-size:.96rem}
 .go-griglia ul li{margin:5px 0}
 .go-griglia>li{scroll-margin-top:16px}
${CSS_UI}
 .gm-scegli{margin:28px 0 0;padding:20px;border-radius:22px;border:1px solid var(--rs-line);background:linear-gradient(160deg,rgba(176,124,46,.10),rgba(176,124,46,.02))}
 .gm-scegli h2{margin:0 0 4px!important}
 .gm-chips{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;margin-top:14px}
 .gm-chips button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px;border-radius:14px;border:1px solid var(--rs-line);background:var(--rs-bg);font-size:13.5px;font-weight:600;text-align:center;line-height:1.2}
 .gm-chips button .gu-foto{padding:4px;border-radius:10px}
 .gm-chips button[aria-pressed="true"]{border-color:var(--rs-gold);box-shadow:0 0 0 2px var(--rs-gold)}
 .gm-chips button:focus-visible{outline:2px solid var(--rs-gold);outline-offset:2px}
 .gm-tutte{margin-top:12px;font-size:14px}
 .gm-tutte[hidden]{display:none}
 .gm-card{padding:18px!important}
 .gm-card[hidden]{display:none}
 .gm-testa{display:flex;gap:14px;align-items:center}
 .gm-testa .gu-foto{width:96px;flex:0 0 96px;padding:4px;border-radius:12px}
 .gm-testa h3{margin:0!important}
 .gm-link{font-size:14px;text-decoration:none;color:var(--rs-gold)!important;font-weight:600}
 .go .gm-quando{list-style:none;padding:0;margin:14px 0 0;display:flex;flex-wrap:wrap;gap:8px}
 .go .gm-quando li{margin:0;display:flex;flex-direction:column;padding:8px 12px;border-radius:12px;background:rgba(176,124,46,.10);font-size:13.5px;line-height:1.3;max-width:100%}
 .gm-quando b{color:var(--rs-gold)}
 .gm-quando span{color:var(--rs-muted)}
 .gm-sotto{margin:16px 0 6px!important;font-weight:700;font-size:14px!important;color:var(--rs-ink)!important}
 .gm-sotto span{font-weight:400;color:var(--rs-muted)}
 .go .gm-check{list-style:none;padding:0;margin:0}
 .go .gm-check li{margin:0;border-top:1px solid var(--rs-line)}
 .gm-check label{display:flex;gap:10px;padding:9px 0;cursor:pointer;font-size:.95rem;color:var(--rs-muted)}
 .gm-check input{flex:0 0 auto;width:18px;height:18px;margin-top:3px;accent-color:var(--rs-gold)}
 .gm-check input:checked+span{text-decoration:line-through;opacity:.6}
 .gm-fonti{border-top:1px solid var(--rs-line);padding-top:10px}
 .gm-fonti span{font-weight:600}
 .gm-fonti a{color:var(--rs-gold)!important}
 .gm-diag{border:1px solid var(--rs-line);border-radius:18px;padding:4px 18px;margin-top:12px;background:var(--rs-bg)}
 .gm-diag summary{cursor:pointer;font-weight:700;font-size:1.05rem;padding:12px 0;display:flex;gap:12px;align-items:center;list-style:none}
 .gm-diag summary::-webkit-details-marker{display:none}
 .gm-diag summary::after{content:"+";margin-left:auto;font-size:1.4rem;color:var(--rs-gold)}
 .gm-diag[open] summary::after{content:"−"}
 .gm-n{display:inline-grid;place-items:center;width:28px;height:28px;flex:0 0 28px;border-radius:50%;background:var(--rs-gold);color:var(--rs-on-gold);font-size:14px}
 .go .gm-passi{counter-reset:p;list-style:none;padding:0;margin:0 0 6px}
 .go .gm-passi li{counter-increment:p;position:relative;padding:8px 0 8px 38px;margin:0;color:var(--rs-muted);border-top:1px solid var(--rs-line)}
 .go .gm-passi li::before{content:counter(p);position:absolute;left:4px;top:8px;width:22px;height:22px;border-radius:6px;border:1px solid var(--rs-gold);color:var(--rs-gold);display:grid;place-items:center;font-size:12.5px;font-weight:700}
 .go .gm-passi li.gm-ultimo{color:var(--rs-ink);font-weight:600}
 .go .gm-passi li.gm-ultimo::before{content:"✓";background:var(--rs-gold);color:var(--rs-on-gold)}
 @media(max-width:640px){.gm-chips{grid-template-columns:repeat(3,1fr)}.gm-testa .gu-foto{width:76px;flex-basis:76px}}
${CSS_GUIDE}</style>
</head>
<body>
<header class="mx-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="wm-chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="wm-scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="macchine/">Tutte le macchine</a>
</header>
<main class="go page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:14px"><a href="./">Home</a> / <a href="assistenza-xtool-palermo/">Assistenza xTool</a> / Manutenzione xTool</nav>
 <p class="go-occhiello">Guide INGLY DESIGN · xTool Squad Pro Hub · dicembre 2026</p>
 <h1>Manutenzione xTool e problemi comuni</h1>
 <p class="go-lead">Ogni quanto pulire lenti e specchi, con cosa, come gestire il raffreddamento e cosa fare se la macchina non taglia o si surriscalda. Macchina per macchina, con le <b>fonti ufficiali del xTool Support Center</b> accanto a ogni indicazione.</p>
 <div class="go-cta">
  <a class="btn btn-primary" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Hai un problema? Scrivici su WhatsApp</a>
  <a class="btn btn-ghost" href="assistenza-xtool-palermo/">Assistenza xTool a Palermo</a>
 </div>

 <section class="go-breve" id="in-breve" aria-label="In breve">
  <p><b>In breve.</b> La maggior parte dei problemi di un laser xTool nasce da <b>ottiche sporche</b>: la lente sporca toglie potenza, fa surriscaldare il modulo e lascia tagli incompleti. Pulisci lenti e specchi con <b>alcol</b> e un panno senza pelucchi, <b>in una sola direzione</b>, dopo aver tolto la polvere e a macchina <b>scollegata</b>. Ogni macchina ha i suoi intervalli: li trovi qui sotto.</p>
 </section>

 <ul class="go-indice" aria-label="In questa guida">
  <li><a href="${DIR}/#macchine">La tua macchina</a></li><li><a href="${DIR}/#problemi">Problemi comuni</a></li><li><a href="${DIR}/#faq">Domande frequenti</a></li><li><a href="${DIR}/#assistenza">Assistenza</a></li><li><a href="${DIR}/#fonti">Fonti</a></li>
 </ul>

 <section class="gm-scegli" aria-labelledby="gm-scegli-t">
  <h2 id="gm-scegli-t">Qual è la tua macchina?</h2>
  <p class="go-piccolo" style="margin:0">Toccala: vedi solo la sua manutenzione. Senza scegliere, le trovi tutte qui sotto.</p>
  <div class="gm-chips">${[...MACCHINE_GUIDA, { id: 'o1-uv', t: 'xTool O1 Omni' }, ...GIA_IN_USO].map(m => `<button type="button" data-m="${m.id}" aria-pressed="false">${imgMacchina(MDATI(m.id), m.t.split(' (')[0], 'gu-foto', '110px')}${esc(m.t.split(' (')[0].replace(/^xTool /, ''))}</button>`).join('')}</div>
  <p class="gm-tutte" hidden><a href="${DIR}/#macchine" data-tutte>Mostra tutte le macchine</a></p>
 </section>

 <h2 id="macchine">Manutenzione macchina per macchina</h2>
 <ul class="go-griglia">
  ${MACCHINE_GUIDA.map(scheda).join('\n  ')}
  <li id="o1-omni" class="gm-card" data-card="o1-uv"><div class="gm-testa">${imgMacchina(MDATI('o1-uv'), 'xTool O1 Omni', 'gu-foto', '96px')}<div><h3>xTool O1 Omni (stampante UV)</h3></div></div><p style="margin-top:12px">Ha una manutenzione diversa da quella dei laser: testine, inchiostri, SmartCycle 2.0, pause e ferie. L’abbiamo raccolta in una guida interattiva dedicata.</p><p style="margin-top:12px"><a class="btn btn-primary" href="xtool-o1-omni/manutenzione/">Apri la guida manutenzione O1 Omni</a></p></li>
 </ul>

 <h3 id="gia-in-uso" style="margin-top:34px">Hai già una P2S o una S1?</h3>
 <p class="go-piccolo">Sono modelli in uscita di produzione: non li consigliamo per un nuovo acquisto (al loro posto guarda <a href="quale-xtool-scegliere/">X1, P3 e M2</a>), ma se ne hai una ecco come mantenerla.</p>
 <ul class="go-griglia">
  ${GIA_IN_USO.map(scheda).join('\n  ')}
 </ul>

 <h2 id="problemi">Problemi comuni e cosa controllare</h2>
 <p class="go-piccolo">Apri il problema e segui i controlli nell’ordine: dal più semplice al più tecnico.</p>
 ${PROBLEMI.map(diagnosi).join('\n ')}
 <div class="go-nota"><b>Prima di smontare:</b><p>spegni e scollega la macchina, lavora con le mani pulite o i guanti e segui sempre il manuale xTool del tuo modello. Se un pezzo è rotto o dopo i controlli il problema resta, fermati e chiedi assistenza: continuare a lavorare può danneggiare il modulo.</p></div>

 <h2 id="faq">Domande frequenti</h2>
 <div class="go-faq">
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>

 <h2 id="assistenza">Manutenzione e riparazione xTool con INGLY DESIGN</h2>
 <div class="go-box">
  <p style="margin:0 0 14px">INGLY DESIGN è <a href="xtool/">xTool Squad Pro Hub</a> a Palermo: diagnosi, manutenzione, pulizia e calibrazione delle ottiche, installazione e corsi, dal vivo in Sicilia e online in tutta Italia e in Europa. Garanzia, xToolCare e ricambi originali restano sui canali ufficiali xTool.</p>
  <div class="go-cta" style="margin:0">
   <a class="btn btn-primary" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a>
   <a class="btn btn-ghost" href="assistenza-xtool-palermo/">Assistenza xTool</a>
   <a class="btn btn-ghost" href="quale-xtool-scegliere/">Quale xTool scegliere</a>
   <a class="btn btn-ghost" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota una demo</a>
  </div>
 </div>

 <h2 id="fonti">Fonti ufficiali xTool</h2>
 <ol class="go-fonti" type="A">
  ${FONTI.map(([u, t], i) => `<li id="fonte-${LETTERE[i]}"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('\n  ')}
 </ol>
 <p class="go-piccolo">Guida editoriale indipendente di INGLY DESIGN, aggiornata al 26 dicembre 2026, basata sugli articoli ufficiali del xTool Support Center. Non sostituisce il manuale del tuo modello: in caso di differenze vale il manuale xTool.</p>

 ${altreGuide('manutenzione')}

 <section class="go-en" lang="en" aria-labelledby="go-en-tit">
  <h2 id="go-en-tit">xTool maintenance and common problems (English summary)</h2>
  <p>Most xTool laser problems start with dirty optics: a dirty lens reduces power, makes the module overheat and leaves incomplete cuts. Clean lenses and mirrors with alcohol and a lint-free cloth, in one direction, after removing dust and with the machine unplugged. xTool states its own intervals for each machine (for example daily checks on the P3, or when xTool Studio asks on the M2). INGLY DESIGN in Palermo, Italy, is an xTool Squad Pro Hub offering maintenance, diagnosis and repair across Italy and Europe.</p>
 </section>

 <p class="go-piede">INGLY DESIGN · host xTool Squad Pro Hub · Palermo, Sicilia · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="assistenza-xtool-palermo/">Assistenza xTool</a> · <a href="quale-xtool-scegliere/">Quale xTool scegliere</a> · <a href="xtool-o1-omni/manutenzione/">Manutenzione O1 Omni</a></p>
</main>
${barra(`<a class="btn btn-primary" href="${esc(waTxt)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a>`, `<a class="btn btn-ghost" href="assistenza-xtool-palermo/">Assistenza</a>`)}
<script>(function(){var b=[].slice.call(document.querySelectorAll('.gm-chips button'));var c=[].slice.call(document.querySelectorAll('[data-card]'));var t=document.querySelector('.gm-tutte');var box=document.getElementById('gia-in-uso');function mostra(id){b.forEach(function(x){x.setAttribute('aria-pressed',x.dataset.m===id?'true':'false')});c.forEach(function(x){x.hidden=!!id&&x.dataset.card!==id});if(box){var v=!id||['p2s','s1'].indexOf(id)>=0;box.hidden=!v;var n=box.nextElementSibling;if(n)n.hidden=!v}if(t)t.hidden=!id;if(id){var k=document.querySelector('[data-card="'+id+'"]');if(k)k.scrollIntoView({behavior:'smooth',block:'start'})}}b.forEach(function(x){x.addEventListener('click',function(){mostra(x.getAttribute('aria-pressed')==='true'?'':x.dataset.m)})});var a=document.querySelector('[data-tutte]');if(a)a.addEventListener('click',function(e){e.preventDefault();mostra('')})})();</script>
${SCRIPT_INDICE}
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/guida-manutenzione-xtool.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else if (/(^|[\/])guida-manutenzione-xtool.mjs$/.test(process.argv[1] || '')) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
