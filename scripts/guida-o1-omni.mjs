/* GUIDA «xTool O1 Omni: le 3 versioni a confronto» — inglydesign.it/xtool-o1-omni/
   (richiesta del titolare, 2026-12-25: la guida PDF INGLY DESIGN sulla O1 Omni
   diventa una pagina del sito, con la O1 Omni in primo piano nel Mondo xTool,
   e porta chi cerca «xTool O1 Omni», «Omni O1», «differenze», «Single UV vs
   Dual UV», «Fabric» — anche da ChatGPT, Perplexity, Gemini, Claude — alla
   nostra pagina, con la guida da sfogliare e il kit di file di prova UV gratis).
   Aggiornamento del titolare (stesso giorno): la guida NON si scarica, si legge
   soltanto, pagina per pagina, con il watermark inglydesign.it (img/guida-o1-omni/).

   Contenuto: il testo della guida PDF INGLY DESIGN,
   con le stesse fonti e le stesse cautele: niente prezzi, niente promesse,
   specifiche «come dichiarate» con la fonte accanto. Risposte brevi e
   tabelle in HTML vero (leggibili da motori di ricerca e assistenti AI).
   Dati strutturati: articolo tecnico, FAQ, procedura del kit di test,
   file scaricabili, percorso.

   Uso: node scripts/guida-o1-omni.mjs            (genera)
        node scripts/guida-o1-omni.mjs --verifica (controlla che sia aggiornata) */
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'fs';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { CSS as CSS_UI, CSS_QUIZ, CSS_GUIDE, barra, altreGuide, SCRIPT_INDICE } from './guide-ui.mjs';

export const FILE = 'xtool-o1-omni/index.html';
export const PAGINE = Array.from({ length: 8 }, (_, i) => `img/guida-o1-omni/pagina-${i + 1}.webp`);
export const ZIP = 'download/ingly-uv-test-kit-stampante-uv.zip';
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json');
const man = J('assets/css/ingly.manifest.json');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = dominio(cfg.seo);
const url = dom + '/xtool-o1-omni/';
const AGG = '2026-12-25', MOD = '2026-12-26';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waOmni = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, ho letto la guida sulla xTool O1 Omni. Vorrei un consiglio sulla versione giusta / una demo. Cosa vorrei stampare: …');
const prenota = String((cfg.demo && cfg.demo.bookingUrl) || 'https://support.xtool.com/demo-room/host-instruction?id=2528');
const UFFICIALE = 'https://www.xtool.com/products/the-worlds-first-4-in-1-xtool-o1-omni-printer';
const MANUALE = 'https://support.xtool.com/article/3084';
const mb = f => existsSync(f) ? (statSync(f).size / 1048576).toFixed(1).replace('.', ',') + ' MB' : '';
const byte = f => existsSync(f) ? statSync(f).size : 0;

/* ---------- contenuti (dal PDF «Guida xTool O1 Omni», edizione 2026) ---------- */
export const VERSIONI = [
  { id: 'single-uv', n: 'Single UV', testine: '1 testina UV', per: 'Oggetti e superfici rigide.',
    scelta: 'Per gadget, insegne, portachiavi, cover e piccoli lotti. Nessuna stampa tessile, né inchiostri fluorescenti o bianco flessibile.' },
  { id: 'dual-uv', n: 'Dual-Head UV', testine: '2 testine UV', per: 'Effetti UV speciali e produttività.',
    scelta: 'Per produzione UV più rapida ed effetti premium: fluorescenza rossa e gialla, bianco flessibile per pelle e tela. Non stampa abbigliamento.' },
  { id: 'fabric', n: 'UV + DT Fabric', testine: '1 testina UV + 1 testina tessile (DT)', per: 'Oggetti e abbigliamento.',
    scelta: 'Per un catalogo misto di gadget e abbigliamento. Offre DTG e DTF, ma rinuncia agli inchiostri speciali della Dual-Head UV.' },
];

export const CONFRONTO = [
  ['Stampa UV diretta', 'Sì', 'Sì', 'Sì'],
  ['UV DTF (trasferimenti adesivi)', 'Sì', 'Sì', 'Sì'],
  ['Rilievo 3D e vernice (lucida/opaca)', 'Sì', 'Sì', 'Sì'],
  ['Inchiostri fluorescenti (rosso/giallo)', 'No', 'Sì', 'No'],
  ['Bianco flessibile (pelle, tela)', 'No', 'Sì', 'No'],
  ['DTG (stampa diretta su tessuto)', 'No', 'No', 'Sì'],
  ['DTF (trasferimento tessile)', 'No', 'No', 'Sì'],
  ['Testine', '1 UV', '2 UV', 'UV + DT'],
  ['Upgrade successivo a Fabric', 'No', 'No', '—'],
];

export const SPECIFICHE = [
  ['Risoluzione di stampa', '720 × 1440 dpi', 'manuale ufficiale xTool'],
  ['Area di stampa', '330 × 420 mm (A3+)', 'manuale ufficiale xTool'],
  ['Posizionamento Pixel-Scan', '± 0,2 mm', 'guida tecnica di riferimento'],
  ['Rilievo 3D massimo dichiarato', '7 mm', 'guida tecnica di riferimento'],
  ['Manutenzione automatica', 'Smart Cycle 2.0', 'guida tecnica di riferimento'],
  ['Protezione testine da ferma (Vacation Mode)', 'fino a 2 settimane', 'guida tecnica di riferimento'],
  ['Finiture', 'lucida e opaca, su tutte le versioni', 'guida tecnica di riferimento'],
  ['Software', 'xTool Studio', 'manuale ufficiale xTool'],
];

export const TECNOLOGIE = [
  ['UV', 'Stampa diretta', 'Inchiostro polimerizzato con luce UV su acrilico, legno, metallo, vetro e ceramica. Ideale per targhe, cover e portachiavi.', 'tutte e 3'],
  ['UV DTF', 'Trasferimento adesivo', 'Grafica stampata su film e trasferita su oggetti anche curvi, come borracce e tazze. Non richiede termopressa.', 'tutte e 3'],
  ['DTG', 'Stampa diretta su tessuto', 'Indicata soprattutto per il cotone: magliette, felpe e shopper. I capi scuri richiedono pretrattamento.', 'solo Fabric'],
  ['DTF', 'Trasferimento tessile', 'Grafica su film da trasferire con la termopressa. Adatta a molti tessuti misti, poliestere e nylon, previa verifica.', 'solo Fabric'],
];

export const MANUTENZIONE = [
  ['Inchiostro bianco', 'Agitazione e circolazione attiva aiutano a contrastare la sedimentazione del pigmento.'],
  ['Vacation Mode', 'Fluido dedicato per proteggere le testine durante l’inattività fino a due settimane, secondo le condizioni previste.'],
  ['Cartucce e temperatura', 'Sistema chiuso con cartucce dedicate; riscaldamento ceramico per stabilizzare la temperatura di lavoro.'],
  ['Accessori da prevedere', 'Laminatore per UV DTF e finiture foil compatibili; termopressa per DTF; pretrattamento per DTG su capi scuri.'],
];

/* kit di file di prova (zip): 7 test, quadrati 85 × 85 mm a 600 dpi, livelli separati */
export const TEST = [
  ['Controllo ugelli', 'Righe per canale C, M, Y, K, campiture chiare e prova di bianco e vernice: mostra subito gli ugelli che mancano. Da stampare per primo, ogni giorno o dopo una pausa.', 3],
  ['Controllo generale', 'Pieni e sovrastampe, scale di tinta, bianco, vernice, dettagli fini, crocini di registro e scala millimetrica: la foto della macchina in un foglio.', 3],
  ['Colore e tonalità', 'Scale dal 100% al 2%, sfumature continue per scoprire il banding, secondari, nero ricco e bilanciamento dei grigi (K contro CMY).', 1],
  ['Dettaglio', 'Spessori di linea, testo da 4 a 8 punti in positivo e negativo, scacchiere, punti e linee sottili: fin dove arriva la nitidezza.', 1],
  ['Inchiostro bianco', 'Coprenza del bianco su quattro fondi, colori sopra il bianco (underbase) e dettaglio in bianco.', 2],
  ['Vernice', 'Livelli di lucido, allineamento della vernice sul colore e dettaglio in vernice.', 3],
  ['Registro', 'Bersagli agli angoli e al centro e righelli X/Y: allineamento dei canali e verifica delle misure sul piano.', 3],
];

/* «Quale versione fa per te»: tre domande, risposta ricavata dalla tabella CONFRONTO */
export const QUIZ = {
  cosa: [['oggetti', 'Solo oggetti'], ['poi', 'Oggetti, e magliette più avanti'], ['misto', 'Oggetti e magliette'], ['capi', 'Soprattutto magliette']],
  effetti: [['no', 'No, stampa normale'], ['si', 'Sì, fluorescente o bianco flessibile']],
  quanto: [['poco', 'Pezzi singoli e piccoli lotti'], ['tanto', 'Produzione continua']],
};
export function consiglio(cosa, effetti = 'no', quanto = 'poco') {
  if (cosa !== 'oggetti') {
    const p = cosa === 'poi' ? 'È l’unica versione che stampa sui tessuti, e una versione UV non si può aggiornare a Fabric: conviene sceglierla subito.'
      : 'È l’unica versione che stampa sui tessuti, in DTG e in DTF, e stampa anche gli oggetti in UV.';
    return { id: 'fabric', perche: p + (effetti === 'si' ? ' Attenzione: inchiostri fluorescenti e bianco flessibile ci sono solo sulla Dual-Head UV, che però non stampa abbigliamento. Se per te contano più delle magliette, valuta quella.' : '') };
  }
  if (effetti === 'si') return { id: 'dual-uv', perche: 'È l’unica versione con inchiostri fluorescenti (rosso e giallo) e bianco flessibile per pelle e tela.' };
  if (quanto === 'tanto') return { id: 'dual-uv', perche: 'Con due testine UV è la versione pensata per la produttività sugli oggetti.' };
  return { id: 'single-uv', perche: 'Per gadget, targhe, portachiavi e cover in piccoli lotti basta una testina UV.' };
}

const PASSI_KIT = [
  ['Scarica e scompatta lo zip', 'Ogni test ha un file per livello: «1 - Colore», «2 - Bianco», «3 - Vernice». Sono quadrati di 85 × 85 mm a 600 dpi.'],
  ['Importa i livelli in xTool Studio', 'Metti i file dello stesso test uno sopra l’altro, allineati, e assegna a ciascuno il suo canale: colore, bianco, vernice.'],
  ['Stampa su un campione', 'Usa un ritaglio del materiale vero (plexiglass, legno, metallo, pelle…), dopo il ciclo di pulizia se la macchina è stata ferma.'],
  ['Compila e confronta', 'In basso su ogni foglio scrivi macchina, materiale e data: conservi i campioni e vedi subito se qualcosa cambia nel tempo.'],
];

export const FAQ = [
  ['Che differenza c’è tra le 3 versioni della xTool O1 Omni?', 'Cambiano le testine e gli inchiostri. La Single UV ha una testina UV per oggetti rigidi; la Dual-Head UV ne ha due e aggiunge inchiostri fluorescenti (rosso/giallo) e bianco flessibile; la UV + DT Fabric unisce una testina UV e una tessile e stampa anche magliette in DTG e DTF. La base è la stessa: 720 × 1440 dpi e piano A3+ da 330 × 420 mm.'],
  ['Meglio la O1 Omni Single UV o la Dual UV?', 'Se stampi gadget, targhe, portachiavi e cover in piccoli lotti, la Single UV basta. La Dual-Head UV conviene se produci di più o vuoi effetti premium: fluorescenza rossa e gialla e bianco flessibile per pelle e tela. Nessuna delle due stampa abbigliamento.'],
  ['La xTool O1 Omni stampa sulle magliette?', 'Solo la versione UV + DT Fabric: è l’unica che fa DTG (diretto su cotone) e DTF (trasferimento con termopressa). Single UV e Dual-Head UV non stampano abbigliamento.'],
  ['Posso comprare la versione UV e passare a Fabric più avanti?', 'No: secondo la guida non è previsto il passaggio successivo da UV a Fabric, e la doppia testina UV non equivale alla testina tessile. Se pensi di personalizzare magliette, scegli la Fabric fin dall’inizio.'],
  ['Omni O1, O1 Omni, xTool Omni: è la stessa macchina?', 'Sì. Il nome ufficiale è xTool O1 Omni; in rete la trovi anche come Omni O1, xTool Omni o O1 UV. È una stampante UV desktop (non un laser) con piano A3+, in tre versioni: Single UV, Dual-Head UV e UV + DT Fabric.'],
  ['Quanto costa la xTool O1 Omni in Italia?', 'Prezzi, promozioni e dotazioni cambiano spesso e variano tra le versioni: verifica sempre il listino ufficiale xTool. Noi non la vendiamo: ti aiutiamo a scegliere la versione giusta e te la facciamo provare con una demo gratuita.'],
  ['Cosa stampa la O1 Omni e su quali materiali?', 'In UV stampa direttamente su acrilico, legno, metallo, vetro e ceramica (targhe, cover, portachiavi); con l’UV DTF trasferisce la grafica anche su oggetti curvi come borracce e tazze. La versione Fabric stampa anche su cotone, misti, poliestere e nylon (previa verifica).'],
  ['Gli inchiostri fluorescenti brillano al buio?', 'No: la fluorescenza si vede sotto una luce UV (di Wood), non al buio.'],
  ['Quanto durano le stampe su tessuto DTG e DTF?', 'La fonte riporta 35–50 lavaggi per il DTG e almeno 50 per il DTF in condizioni appropriate: non è una garanzia universale, dipende da tessuto, pretrattamento e lavaggio.'],
  ['Serve la termopressa con la O1 Omni?', 'Per l’UV DTF no: il trasferimento è adesivo. Per il DTF tessile sì, serve una termopressa; per il DTG sui capi scuri serve il pretrattamento. Per l’UV DTF e le finiture foil è utile un laminatore.'],
  ['Qual è lo spessore massimo del rilievo 3D?', 'Il valore massimo dichiarato è 7 mm di rilievo, con finiture lucide e opache su tutte le versioni. Il risultato reale dipende da materiale, impostazioni e condizioni operative.'],
  ['Quanta manutenzione chiede una stampante UV come la O1 Omni?', 'Meno di una volta grazie a Smart Cycle 2.0, alla circolazione del bianco e al Vacation Mode (testine protette fino a due settimane), ma la manutenzione non sparisce: va fatto un controllo ugelli regolare. Per questo regaliamo il kit di file di prova.'],
  ['Dove scarico file di prova gratuiti per una stampante UV?', 'Qui: il kit INGLY UV Test Kit contiene 7 test (controllo ugelli, controllo generale, colore, dettaglio, bianco, vernice, registro) con livelli separati colore/bianco/vernice, a 600 dpi. Vanno bene per la O1 Omni e per altre stampanti UV che importano livelli separati.'],
  ['Dove posso vedere la xTool O1 Omni dal vivo in Italia?', 'Nel laboratorio INGLY DESIGN a Palermo, host ufficiale xTool Squad Pro Hub: la O1 Omni lavora ogni giorno da noi e la puoi provare con una demo gratuita, dal vivo o online da tutta Italia e dall’Europa.'],
];

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle', '@id': url + '#guida', url, inLanguage: 'it-IT',
      headline: 'xTool O1 Omni: le 3 versioni a confronto (Single UV, Dual-Head UV, UV + DT Fabric)',
      alternativeHeadline: 'Omni O1: differenze, specifiche, tecnologie UV, UV DTF, DTG e DTF e quale scegliere',
      description: 'Guida INGLY DESIGN alla stampante UV xTool O1 Omni: piattaforma comune, quattro tecnologie di stampa, confronto tra Single UV, Dual-Head UV e UV + DT Fabric, manutenzione, dime e domande frequenti. Con la guida sfogliabile online e il kit di file di prova UV gratuito.',
      image: [dom + '/img/guida-xtool-o1-omni.webp', dom + '/' + PAGINE[2], dom + '/img/xtool-o1-uv.webp', dom + '/img/kit-test-stampante-uv.webp'],
      datePublished: AGG, dateModified: MOD,
      author: { '@type': 'Person', '@id': dom + '/xtool/#giuseppe-inglima', name: 'Giuseppe Inglima', jobTitle: 'Host xTool Squad Pro Hub', url: dom + '/xtool/#host' },
      publisher: { '@type': 'Organization', name: 'INGLY DESIGN', url: dom + '/', logo: { '@type': 'ImageObject', url: dom + '/favicon/icon-512.png' } },
      about: { '@type': 'Thing', name: 'xTool O1 Omni', alternateName: ['Omni O1', 'xTool Omni', 'xTool O1 UV'], sameAs: UFFICIALE },
      mentions: VERSIONI.map(v => ({ '@type': 'Thing', name: 'xTool O1 Omni ' + v.n })),
      keywords: 'xTool O1 Omni, Omni O1, xTool Omni, O1 Omni Single UV, O1 Omni Dual UV, O1 Omni Fabric, stampante UV, UV DTF, DTG, DTF, file di prova stampante UV, controllo ugelli',
      isBasedOn: [MANUALE, 'Samcraft, «xTool O1 Omni: All Three Editions Compared» (revisione luglio 2026)'],
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#in-breve', '#confronto-titolo'] },
      associatedMedia: [
        { '@type': 'MediaObject', name: 'INGLY UV Test Kit: 7 file di prova per stampante UV (ZIP)', contentUrl: dom + '/' + ZIP, encodingFormat: 'application/zip', contentSize: byte(ZIP) + ' B', inLanguage: 'it-IT', isAccessibleForFree: true }
      ],
      isAccessibleForFree: true,
      mainEntityOfPage: url
    },
    {
      '@type': 'HowTo', '@id': url + '#kit', name: 'Come usare il kit di file di prova per stampante UV (xTool O1 Omni)',
      description: '7 test con livelli separati colore, bianco e vernice per controllare ugelli, colore, dettaglio, bianco, vernice e registro.',
      image: dom + '/img/kit-test-stampante-uv.webp', tool: [{ '@type': 'HowToTool', name: 'xTool Studio' }],
      supply: [{ '@type': 'HowToSupply', name: 'Un campione del materiale da stampare' }],
      step: PASSI_KIT.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: t }))
    },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
      { '@type': 'ListItem', position: 2, name: 'Mondo xTool', item: dom + '/xtool/' },
      { '@type': 'ListItem', position: 3, name: 'Guida xTool O1 Omni', item: url }] }
  ]
};

const si = v => v === 'Sì' ? '<td class="go-si">Sì</td>' : v === 'No' ? '<td class="go-no">No</td>' : `<td>${esc(v)}</td>`;
const scarica = (f, nome, nota) => `<a class="go-dl" href="${esc(f)}" download>
   <span class="go-dl-ico" aria-hidden="true">↓</span><span><b>${esc(nome)}</b><small>${esc(nota)} · ${esc(mb(f))} · gratis</small></span></a>`;

export function genera() {
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>xTool O1 Omni: differenze tra le 3 versioni, guida e file di prova UV | INGLY DESIGN</title>
<meta name="description" content="Omni O1 Single UV, Dual-Head UV o UV + DT Fabric? Confronto, specifiche, UV DTF, DTG e DTF, quale scegliere. Guida da sfogliare e file di prova UV gratis.">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="xTool O1 Omni: le 3 versioni a confronto — guida gratuita INGLY DESIGN">
<meta property="og:description" content="Single UV, Dual-Head UV o UV + DT Fabric: differenze, tecnologie e quale scegliere. Guida da sfogliare e kit di file di prova UV gratis.">
<meta property="og:image" content="${esc(dom)}/img/guida-xtool-o1-omni.webp">
<meta property="og:locale" content="it_IT">
<meta property="article:modified_time" content="${MOD}">
<meta name="twitter:card" content="summary_large_image">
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
 .go{max-width:1120px;margin:0 auto;padding:28px 16px 80px;line-height:1.65;font-size:16.5px}
 .go h1{margin:8px 0 14px;font-size:clamp(2rem,1.3rem + 3vw,3.4rem)!important;line-height:1.08}
 .go h2{font-size:clamp(1.4rem,1rem + 1.3vw,2rem)!important;margin:56px 0 14px;scroll-margin-top:16px}
 .go h3{margin:0 0 4px;font-size:1.12rem}
 .go a{color:inherit;text-underline-offset:3px}
 .go-occhiello{font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--rs-gold)}
 .go-hero{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.9fr);gap:28px;align-items:center}
 .go-hero figure{margin:0;background:#fff;border-radius:22px;padding:14px;border:1px solid var(--rs-line)}
 .go-hero figure img{width:100%;height:auto;display:block}
 .go-hero figcaption{font-size:12.5px;color:var(--rs-muted);margin-top:6px;text-align:center}
 .go-lead{font-size:18px;color:var(--rs-muted);max-width:62ch}
 .go-breve{margin:22px 0 0;padding:18px 20px;border-radius:18px;border:1px solid var(--rs-line);border-left:5px solid var(--rs-gold)}
 .go-breve p{margin:0}
 .go-breve ul{margin:8px 0 0;padding-left:20px}
 .go-cta{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0 4px}
 .go-indice{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:26px 0 0}
 .go-indice a{display:inline-block;padding:6px 12px;border:1px solid var(--rs-line);border-radius:999px;font-size:14px;text-decoration:none}
 .go-scarica{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:14px;margin-top:14px}
 .go-dl{display:flex;gap:14px;align-items:center;padding:16px 18px;border-radius:18px;border:1px solid var(--rs-line);text-decoration:none;background:linear-gradient(180deg,rgba(176,124,46,.08),transparent)}
 .go-dl:hover{border-color:var(--rs-gold)}
 .go-sfoglia{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 2px 14px;margin:14px 0 8px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
 .go-sfoglia figure{flex:0 0 min(440px,82%);margin:0;scroll-snap-align:start}
 .go-sfoglia img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);-webkit-user-select:none;user-select:none;-webkit-user-drag:none;-webkit-touch-callout:none}
 .go-sfoglia figcaption{text-align:center;color:var(--rs-muted);font-size:13.5px;margin-top:8px}
 .go-dl-ico{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--rs-gold);color:var(--rs-on-gold);font-size:22px;font-weight:700}
 .go-dl b{display:block;line-height:1.3}
 .go-dl small{display:block;color:var(--rs-muted);font-size:13.5px;margin-top:2px}
 .go-griglia{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:14px}
 .go-griglia>li,.go-box{padding:18px 18px 20px;border:1px solid var(--rs-line);border-radius:18px}
 .go-griglia b{display:block;margin-bottom:4px}
 .go-griglia span,.go-griglia p{color:var(--rs-muted);font-size:.96rem;margin:0}
 .go-num{font-size:1.5rem;font-weight:700;color:var(--rs-gold);display:block;line-height:1.2}
 .go-tag{display:inline-block;font-size:12px;border:1px solid var(--rs-line);border-radius:999px;padding:1px 9px;margin-top:8px;color:var(--rs-muted)}
 .go-ver{border-top:5px solid var(--c,var(--rs-gold))!important}
 .go-ver:nth-child(1){--c:#2f7fd8}.go-ver:nth-child(2){--c:#e0a81b}.go-ver:nth-child(3){--c:#38b89a}
 .go-tab{width:100%;border-collapse:collapse;font-size:15.5px;margin-top:8px}
 .go-tab caption{text-align:left;color:var(--rs-muted);font-size:14px;padding-bottom:8px}
 .go-tab th,.go-tab td{padding:11px 12px;border-bottom:1px solid var(--rs-line);text-align:left;vertical-align:top}
 .go-tab thead th{font-size:13.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--rs-muted)}
 .go-tab tbody th{font-weight:600}
 .go-si{color:#1f8a5b;font-weight:700}.go-no{color:var(--rs-muted)}
 .go-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
 .go-attenzione{margin-top:16px;padding:16px 18px;border-radius:16px;border:1px solid #e0a81b;background:rgba(224,168,27,.09)}
 .go-attenzione p{margin:4px 0 0}
 .go-kit{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start}
 .go-kit img{width:100%;height:auto;border-radius:16px;border:1px solid var(--rs-line)}
 .go-test{counter-reset:t;list-style:none;padding:0;margin:0;display:grid;gap:10px}
 .go-test li{counter-increment:t;padding:12px 14px 12px 52px;position:relative;border:1px solid var(--rs-line);border-radius:14px}
 .go-test li::before{content:counter(t);position:absolute;left:14px;top:12px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--rs-gold);color:var(--rs-on-gold);font-weight:700;font-size:13px}
 .go-test small{color:var(--rs-muted)}
 .go-passi{counter-reset:p;list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}
 .go-passi li{counter-increment:p;padding:16px 16px 16px 58px;position:relative;border:1px solid var(--rs-line);border-radius:16px}
 .go-passi li::before{content:counter(p);position:absolute;left:16px;top:16px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--rs-gold);color:var(--rs-on-gold);font-weight:700;font-size:14px}
 .go-passi span{color:var(--rs-muted)}
 .go-faq details{border-bottom:1px solid var(--rs-line);padding:14px 0}
 .go-faq summary{cursor:pointer;font-weight:600}
 .go-faq p{color:var(--rs-muted);margin:8px 0 0}
 .go-en{margin-top:56px;padding:20px 22px;border-radius:18px;border:1px dashed var(--rs-line)}
 .go-en h2{margin-top:0}
 .go-fonti{font-size:14px;color:var(--rs-muted)}
 .go-piede{margin-top:56px;padding-top:20px;border-top:1px solid var(--rs-line);font-size:14px;color:var(--rs-muted)}
 :root[data-mode="dark"] :is(.go-griglia>li,.go-box,.go-dl,.go-test li,.go-passi li,.go-breve){border:1px solid transparent;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.02)) padding-box,var(--au-edge,linear-gradient(#ffffff22,#ffffff22)) border-box}
 :root[data-mode="dark"] .go-si{color:#5fd39c}
 @media(max-width:820px){.go-hero,.go-kit{grid-template-columns:1fr}.go-hero figure{max-width:440px}}
 @media(max-width:640px){.go-tab{font-size:14px}.go-tab th,.go-tab td{padding:9px 8px}}
${CSS_UI}${CSS_QUIZ}
 .go h2{scroll-margin-top:70px}
 .go p+.go-griglia,.go p+.go-dl,.go .go-griglia+p,.go-spec+p{margin-top:14px}
 .go-esito{padding:16px 18px;border-radius:16px;border:1px solid var(--rs-line);border-left:5px solid var(--rs-gold);background:var(--rs-bg)}
 .go-esito-n{margin:2px 0 4px;font-size:1.5rem;font-weight:700;line-height:1.2}
 .go-ver.on{outline:2px solid var(--c);outline-offset:2px}
 .go-spec{margin:14px 0 0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
 .go-spec>div{padding:14px 16px;border:1px solid var(--rs-line);border-radius:16px;display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:2px}
 .go-spec dt{font-size:.92rem;color:var(--rs-ink)}
 .go-spec dd{margin:0;display:contents}
 .go-spec dd b{order:3;font-size:1.2rem;line-height:1.25;color:var(--rs-gold)}
 .go-spec dd small{order:0;font-size:12px!important;line-height:1.35;color:var(--rs-muted)}
 .go-spec dt{order:2}
 .go-faq details>ol{margin-top:12px}
 @media(max-width:980px){.go-spec{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:640px){
  .go-scorre{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:12px -16px 0;padding:2px 16px 10px;scrollbar-width:none}
  .go-scorre::-webkit-scrollbar{display:none}
  .go-scorre>li{flex:0 0 78%;scroll-snap-align:center;box-sizing:border-box}
  .go-spec>div{padding:12px}
  .go-spec dd b{font-size:1.05rem}
 }
${CSS_GUIDE}</style>
</head>
<body>
<header class="mx-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="wm-chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="wm-scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="xtool/">Mondo xTool</a>
</header>
<main class="go page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:14px"><a href="./">Home</a> / <a href="xtool/">Mondo xTool</a> / Guida xTool O1 Omni</nav>
 <div class="go-hero">
  <div>
   <p class="go-occhiello">Guide xTool INGLY DESIGN · edizione 2026</p>
   <h1>xTool O1 Omni: le 3 versioni a confronto e quale scegliere</h1>
   <p class="go-lead">Single UV, Dual-Head UV o UV + DT Fabric? Rispondi a tre domande e lo sai subito. La guida è scritta da chi usa la O1 Omni ogni giorno.</p>
   <div class="go-cta">
    <a class="btn btn-primary" href="xtool-o1-omni/#trova">Trova la tua versione</a>
    <a class="btn btn-ghost" href="xtool-o1-omni/#sfoglia">Sfoglia la guida</a>
    <a class="btn btn-ghost" href="xtool-o1-omni/#kit-test">File di prova UV</a>
   </div>
  </div>
  <figure><img src="img/xtool-o1-uv.webp" alt="Stampante UV xTool O1 Omni nel laboratorio INGLY DESIGN" width="832" height="644" fetchpriority="high"><figcaption>xTool O1 Omni · foto del produttore xTool</figcaption></figure>
 </div>

 <section class="gs-quiz" id="trova" aria-labelledby="go-quiz-t">
  <h2 id="go-quiz-t">Quale O1 Omni fa per te?</h2>
  <p class="go-fonti" style="margin:0">Scegli una risposta per riga: il consiglio compare subito qui sotto.</p>
  <form id="go-form">
   ${[['cosa', 'Cosa vuoi stampare?'], ['effetti', 'Ti servono effetti speciali?'], ['quanto', 'Quanto produci?']].map(([k, q], i) => `<fieldset><legend><span>${i + 1}</span>${q}</legend><div class="gs-opz">${QUIZ[k].map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}"><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`).join('\n   ')}
  </form>
  <div class="gs-esito" id="go-esito" hidden aria-live="polite">
   <div class="go-esito"><p class="go-occhiello" style="margin:0">Per te consigliamo</p><p class="go-esito-n" id="go-esito-n"></p><p id="go-esito-p" style="margin:0"></p></div>
   <div class="go-cta"><a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Provala: demo gratuita</a><a class="btn btn-ghost" id="go-wa" href="${esc(waOmni)}" target="_blank" rel="noopener noreferrer">Chiedi conferma su WhatsApp</a></div>
  </div>
 </section>

 <section class="go-breve" id="in-breve" aria-label="In breve">
  <p><b>In breve.</b> La xTool O1 Omni (detta anche Omni O1) è una stampante UV desktop con piano A3+ da 330 × 420 mm e risoluzione 720 × 1440 dpi, in tre versioni:</p>
  <ul>
   <li><b>Single UV</b> — 1 testina UV: oggetti e superfici rigide.</li>
   <li><b>Dual-Head UV</b> — 2 testine UV: più produttività, inchiostri fluorescenti (rosso/giallo) e bianco flessibile.</li>
   <li><b>UV + DT Fabric</b> — testina UV + testina tessile: oggetti e abbigliamento, l’unica con DTG e DTF.</li>
  </ul>
  <p style="margin-top:8px">Non è previsto l’upgrade da UV a Fabric: se pensi alle magliette, scegli la Fabric subito.</p>
 </section>

 <ul class="go-indice" aria-label="In questa guida">
  <li><a href="xtool-o1-omni/#trova">Trova la tua</a></li><li><a href="xtool-o1-omni/#quale-scegliere">Le 3 versioni</a></li><li><a href="xtool-o1-omni/#confronto">Confronto</a></li><li><a href="xtool-o1-omni/#tecnologie">4 tecnologie</a></li><li><a href="xtool-o1-omni/#specifiche">Specifiche</a></li>
  <li><a href="xtool-o1-omni/#sfoglia">Sfoglia</a></li><li><a href="xtool-o1-omni/#kit-test">File di prova</a></li><li><a href="xtool-o1-omni/#manutenzione">Manutenzione</a></li><li><a href="xtool-o1-omni/#dime">Dime</a></li><li><a href="xtool-o1-omni/#faq">Domande</a></li>
 </ul>

 <h2 id="quale-scegliere">Quale modello scegliere?</h2>
 <p>Parti dai prodotti che vuoi vendere oggi e da quelli che prevedi di introdurre nel tuo catalogo.</p>
 <ul class="go-griglia">
  ${VERSIONI.map(v => `<li class="go-ver" id="${v.id}" data-ver="${v.id}"><h3>O1 Omni ${esc(v.n)}</h3><b>${esc(v.per)}</b><p>${esc(v.scelta)}</p><span class="go-tag">${esc(v.testine)}</span></li>`).join('\n  ')}
 </ul>
 <p>Se prevedi di personalizzare magliette con questa macchina, orientati sulla Fabric. Se il tessile è escluso, valuta i volumi e la necessità di effetti speciali. Hai dubbi? <a href="${esc(waOmni)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a> cosa vuoi stampare: ti diciamo quale versione fa per te.</p>

 <h2 id="confronto"><span id="confronto-titolo">Single UV vs Dual-Head UV vs UV + DT Fabric: il confronto</span></h2>
 <p>Verifica le funzionalità prima di acquistare: non è previsto il passaggio successivo da UV a Fabric.</p>
 <div class="go-scroll"><table class="go-tab">
  <caption>xTool O1 Omni: cosa fa ogni versione</caption>
  <thead><tr><th scope="col">Funzione</th>${VERSIONI.map(v => `<th scope="col">${esc(v.n)}</th>`).join('')}</tr></thead>
  <tbody>
   ${CONFRONTO.map(([k, ...v]) => `<tr><th scope="row">${esc(k)}</th>${v.map(si).join('')}</tr>`).join('\n   ')}
  </tbody>
 </table></div>
 <div class="go-attenzione"><b>Attenzione alla scelta iniziale</b><p>La doppia testina UV non equivale alla testina tessile. Non acquistare una versione UV contando su un futuro upgrade.</p></div>

 <h2 id="tecnologie">Quattro metodi di stampa: UV, UV DTF, DTG e DTF</h2>
 <p>UV e UV DTF per gli oggetti; DTG e DTF per l’abbigliamento. Solo la versione Fabric li comprende tutti e quattro.</p>
 <ul class="go-griglia go-scorre">
  ${TECNOLOGIE.map(([s, n, d, v]) => `<li><span class="go-num">${esc(s)}</span><b>${esc(n)}</b><p>${esc(d)}</p><span class="go-tag">${esc(v)}</span></li>`).join('\n  ')}
 </ul>

 <h2 id="specifiche">La piattaforma comune: specifiche della O1 Omni</h2>
 <p>Le tre versioni condividono la stessa base UV. Cambiano le testine e gli inchiostri disponibili.</p>
 <dl class="go-spec">
  ${SPECIFICHE.map(([k, v, f]) => `<div><dt>${esc(k)}</dt><dd><b>${esc(v)}</b><small>${f === 'manuale ufficiale xTool' ? `<a href="${MANUALE}" target="_blank" rel="noopener noreferrer">${esc(f)}</a>` : esc(f)}</small></dd></div>`).join('\n  ')}
 </dl>
 <p class="go-fonti">Le prestazioni effettive dipendono da materiale, impostazioni e condizioni operative.</p>

 <h2 id="sfoglia">Sfoglia la guida INGLY DESIGN (8 pagine)</h2>
 <p>La guida completa si legge qui, pagina per pagina: scorri di lato le pagine. Il contenuto è di INGLY DESIGN; per citarla, condividi il link di questa pagina.</p>
 <div class="go-sfoglia" role="region" aria-label="Pagine della guida xTool O1 Omni" tabindex="0">
  ${PAGINE.map((p, i) => `<figure><img src="${esc(p)}" alt="Guida xTool O1 Omni INGLY DESIGN, pagina ${i + 1} di ${PAGINE.length}" width="1000" height="1415" loading="${i ? 'lazy' : 'eager'}" decoding="async" draggable="false"><figcaption>Pagina ${i + 1} di ${PAGINE.length}</figcaption></figure>`).join('\n  ')}
 </div>

 <span id="scarica"></span>
 <h2 id="kit-test">File di prova per stampante UV (gratis)</h2>
 <div class="go-kit">
  <div>
   <p>Il <b>INGLY UV Test Kit</b> raccoglie i 7 test che usiamo in laboratorio prima della produzione. Ogni test è un quadrato di 85 × 85 mm a 600 dpi, con livelli separati per <b>colore</b>, <b>bianco</b> e <b>vernice</b>. Senza registrazione e senza email.</p>
   ${scarica(ZIP, 'Scarica INGLY UV Test Kit (ZIP)', '7 test · 600 dpi')}
  </div>
  <figure style="margin:0"><img src="img/kit-test-stampante-uv.webp" alt="I 7 file di prova del kit INGLY UV Test Kit: controllo ugelli, controllo generale, colore e tonalità, dettaglio, inchiostro bianco, vernice, registro" width="1260" height="636" loading="lazy" decoding="async"></figure>
 </div>
 <div class="go-faq">
  <details><summary>Cosa controlla ogni test</summary>
   <ol class="go-test">
    ${TEST.map(([n, d, l]) => `<li><b>${esc(n)}</b><br><small>${esc(d)} · ${l === 1 ? '1 livello' : l + ' livelli'}</small></li>`).join('\n    ')}
   </ol></details>
  <details><summary>Come si usa, in 4 passi</summary>
   <ol class="go-passi">
    ${PASSI_KIT.map(([n, d]) => `<li><b>${esc(n)}</b><br><span>${esc(d)}</span></li>`).join('\n    ')}
   </ol></details>
 </div>

 <h2 id="manutenzione">Manutenzione e accessori</h2>
 <p>Una stampante UV richiede cura regolare: l’automazione riduce il lavoro, ma non elimina la manutenzione.</p>
 <p><a class="btn btn-ghost" href="xtool-o1-omni/manutenzione/">Guida alla manutenzione O1 Omni</a></p>
 <ul class="go-griglia go-scorre">
  ${MANUTENZIONE.map(([n, d]) => `<li><b>${esc(n)}</b><p>${esc(d)}</p></li>`).join('\n  ')}
 </ul>

 <h2 id="dime">Precisione e dime per la produzione</h2>
 <div class="go-box">
  <p style="margin:0 0 10px">Una buona dima rende ripetibile il posizionamento e riduce gli errori nei lotti: misura i supporti, prepara la dima, verifica altezza e allineamento, esegui una stampa di prova e salva il layout per i lotti successivi.</p>
  <p style="margin:0 0 14px"><b>Controllo qualità:</b> verifica ugelli, bianco, adesione, dettaglio e registro su un campione, e controlla la compatibilità del materiale prima della produzione.</p>
  <a class="btn btn-ghost" href="shop?cat=accessori-xtool&amp;mx=omni-o1">Dime e accessori per la O1 Omni</a>
 </div>

 <h2>Provala prima di scegliere</h2>
 <div class="go-box">
  <p style="margin:0 0 14px">La O1 Omni lavora ogni giorno nel nostro laboratorio di Palermo. Come host ufficiale <a href="xtool/">xTool Squad Pro Hub</a> te la facciamo vedere in funzione, confrontiamo le versioni sui tuoi oggetti e ti seguiamo con corso e assistenza — dal vivo o online, da tutta Italia e dall’Europa.</p>
  <div class="go-cta" style="margin:0">
   <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota la demo sul sito ufficiale xTool</a>
   <a class="btn btn-ghost" href="${esc(waOmni)}" target="_blank" rel="noopener noreferrer">Chiedi un consiglio su WhatsApp</a>
   <a class="btn btn-ghost" href="macchine/xtool-o1-omni">Scheda della O1 Omni</a>
  </div>
 </div>

 <h2 id="faq">Domande frequenti sulla xTool O1 Omni</h2>
 <div class="go-faq">
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>

 ${altreGuide('o1')}

 <section class="go-en" lang="en" aria-labelledby="go-en-tit">
  <h2 id="go-en-tit">xTool O1 Omni editions compared (English summary)</h2>
  <p>The xTool O1 Omni is a desktop UV printer (A3+ bed, 330 × 420 mm, 720 × 1440 dpi) sold in three editions. <b>Single UV</b>: one UV printhead, rigid objects. <b>Dual-Head UV</b>: two UV printheads, faster UV production, fluorescent red/yellow and flexible white inks, no apparel. <b>UV + DT Fabric</b>: one UV and one textile printhead, the only edition with all four modes — UV, UV DTF, DTG and DTF. UV editions cannot be upgraded to Fabric later. The full INGLY DESIGN guide (Italian, 8 pages) can be read on this page. Free download: the <a href="${esc(ZIP)}" download>INGLY UV Test Kit</a> — 7 UV printer test files (nozzle check, general check, colour, detail, white ink, varnish, registration) with separate colour/white/varnish layers at 600 dpi. Free demos in Palermo, Italy, or online.</p>
 </section>

 <p class="go-fonti" style="margin-top:28px">Fonti: <a href="${MANUALE}" target="_blank" rel="noopener noreferrer">manuale ufficiale xTool O1 Omni</a>; Samcraft, «xTool O1 Omni: All Three Editions Compared», revisione indicata luglio 2026. Rielaborazione italiana e grafica originale INGLY DESIGN; le specifiche della guida di riferimento non sono verificate indipendentemente. Pagina del prodotto: <a href="${UFFICIALE}" target="_blank" rel="noopener noreferrer">xtool.com</a>. Aggiornata il 26 dicembre 2026.</p>

 <p class="go-piede">INGLY DESIGN · host xTool Squad Pro Hub · Palermo, Sicilia · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="xtool/">Mondo xTool</a> · <a href="macchine/xtool-o1-omni">xTool O1 Omni</a> · <a href="tecnologie/uv">Stampa UV</a> · <a href="prova-cover.html">Prova la tua cover UV</a> · <a href="demo">Demo gratuita</a> · <a href="assistenza-xtool-palermo/">Assistenza</a></p>
</main>
${barra(`<a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Demo gratuita</a>`, `<a class="btn btn-ghost" href="${esc(waOmni)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`)}
<script>(function(){var C=${JSON.stringify(Object.fromEntries(QUIZ.cosa.flatMap(([c]) => QUIZ.effetti.flatMap(([e]) => QUIZ.quanto.map(([q]) => [c + '|' + e + '|' + q, consiglio(c, e, q)])))))};var N=${JSON.stringify(Object.fromEntries(VERSIONI.map(v => [v.id, 'O1 Omni ' + v.n])))};var f=document.getElementById('go-form');if(!f)return;var g=function(i){return document.getElementById(i)};f.addEventListener('change',function(){var v=['cosa','effetti','quanto'].map(function(k){var x=f.querySelector('input[name='+k+']:checked');return x?x.value:''});if(!v[0])return;var r=C[v[0]+'|'+(v[1]||'no')+'|'+(v[2]||'poco')];g('go-esito-n').textContent=N[r.id];g('go-esito-p').textContent=r.perche;[].forEach.call(document.querySelectorAll('[data-ver]'),function(x){x.classList.toggle('on',x.dataset.ver===r.id)});var w=g('go-wa');w.href=w.href.split('?')[0]+'?text='+encodeURIComponent('Ciao INGLY DESIGN, dalla guida mi è stata consigliata la '+N[r.id]+'. Vorrei un consiglio.');var e=g('go-esito'),era=e.hidden;e.hidden=false;if(era&&e.getBoundingClientRect().top>innerHeight-120)e.scrollIntoView({behavior:'smooth',block:'nearest'})})})();</script>
${SCRIPT_INDICE}
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/guida-o1-omni.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else if (/(^|[\/])guida-o1-omni.mjs$/.test(process.argv[1] || '')) {
  mkdirSync('xtool-o1-omni', { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
