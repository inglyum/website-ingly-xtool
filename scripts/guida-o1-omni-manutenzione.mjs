/* GUIDA «xTool O1 Omni: manutenzione e SmartCycle 2.0» — inglydesign.it/xtool-o1-omni/manutenzione/
   (richiesta del titolare, 2026-12-26: l'articolo INGLY DESIGN sulla manutenzione
   della O1 Omni diventa una pagina del sito, da leggere con il watermark
   inglydesign.it, collegata alla guida O1 Omni e al Mondo xTool, per portare
   chi cerca «manutenzione xTool O1 Omni», «SmartCycle 2.0», «Sleep / Vacation Mode»,
   «ugelli ostruiti» — anche da ChatGPT, Perplexity, Gemini, Claude — al sito e
   ai contatti).

   La guida si legge e non si scarica: pagine con watermark (img/guida-o1-omni-manutenzione/).
   Sotto, lo stesso testo in HTML vero (per motori di ricerca e assistenti AI),
   con le stesse fonti ufficiali xTool e le stesse cautele dell'articolo.

   Uso: node scripts/guida-o1-omni-manutenzione.mjs            (genera)
        node scripts/guida-o1-omni-manutenzione.mjs --verifica (controlla che sia aggiornata) */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { dominio, normalizzaLink } from '../assets/js/indirizzo-vero.js';
import { CSS_GUIDE, altreGuide } from './guide-ui.mjs';

export const DIR = 'xtool-o1-omni/manutenzione';
export const FILE = DIR + '/index.html';
export const PAGINE = Array.from({ length: 10 }, (_, i) => `img/guida-o1-omni-manutenzione/pagina-${i + 1}.webp`);
const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json');
const man = J('assets/css/ingly.manifest.json');
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dom = dominio(cfg.seo);
const url = dom + '/xtool-o1-omni/manutenzione/';
const AGG = '2026-12-26';
const tel = String((cfg.datiLegali && cfg.datiLegali.telefono) || '+39 329 690 4627');
const wa = String(cfg.whatsapp || 'https://wa.me/393296904627').split('?')[0];
const waMan = wa + '?text=' + encodeURIComponent('Ciao INGLY DESIGN, ho letto la guida sulla manutenzione della xTool O1 Omni. Vorrei un consiglio / una demo su: …');
const prenota = String((cfg.demo && cfg.demo.bookingUrl) || 'https://support.xtool.com/demo-room/host-instruction?id=2528');

/* ---------- contenuti (dall'articolo INGLY DESIGN, dicembre 2026) ---------- */
export const CAPITOLI = [
 {
  "id": "capitolo-1",
  "kicker": "Le fondamenta",
  "h2": "Perché la cura della stampante fa la differenza",
  "lead": "L’obiettivo non è pulire il più possibile, ma proteggere il circuito, controllare la qualità e intervenire al momento giusto.",
  "voci": [
   [
    "Sedimentazione del bianco",
    "Il bianco contiene pigmenti che tendono a depositarsi quando rimangono fermi. La dispersione irregolare può ridurre l’opacità e ostacolare il flusso. Il movimento dell’inchiostro aiuta a mantenere una distribuzione più uniforme."
   ],
   [
    "Viscosità e temperatura",
    "La risposta dell’inchiostro cambia al variare della temperatura. Un flusso poco stabile può produrre bordi imperfetti o aree meno uniformi. La temperatura del circuito non coincide con quella dell’ambiente."
   ],
   [
    "Tempo di inattività",
    "La zona degli ugelli deve essere protetta anche quando non si stampa. La corretta gestione delle pause e dei liquidi di manutenzione limita il rischio di depositi e ripartenze difficili."
   ]
  ],
  "nota": [
   "Il principio INGLY DESIGN",
   "Controllo prima della produzione; manutenzione ragionata; campione prima di ogni lotto importante."
  ],
  "rif": "A, D, F"
 },
 {
  "id": "capitolo-2",
  "kicker": "Tecnologia",
  "h2": "SmartCycle 2.0: come funziona",
  "lead": "Un sistema coordinato di protezione, circolazione e controllo dell’inchiostro, progettato per ridurre le attività ripetitive.",
  "voci": [
   [
    "Circolazione e agitazione",
    "Il bianco viene mantenuto in movimento per ridurre il deposito dei pigmenti. Il sistema opera nel circuito previsto dal costruttore."
   ],
   [
    "Riscaldamento ceramico",
    "xTool dichiara valori interni intorno a 30 °C per l’inchiostro UV e 25 °C per quello tessile DT. Non sono temperature ambiente."
   ],
   [
    "Protezione con liquido umettante",
    "Il damper dedicato permette di gestire il passaggio tra inchiostro e liquido di conservazione durante l’inattività."
   ],
   [
    "Sensori e diagnostica",
    "Temperatura, umidità, stato delle testine e livelli dei consumabili sono informazioni da controllare nel software; gli avvisi aiutano a pianificare gli interventi."
   ],
   [
    "Pulizie comandate",
    "I cicli standard e intensivi sono selezionabili in funzione della situazione. Il controllo ugelli e il campione rimangono indispensabili."
   ]
  ],
  "nota": [
   "Non è manutenzione zero",
   "Automazione e pulizia manuale sono complementari. Segui sempre gli avvisi del firmware e le procedure ufficiali."
  ],
  "rif": "A, B, C"
 },
 {
  "id": "capitolo-3",
  "kicker": "Operatività",
  "h2": "La prima stampa della giornata",
  "lead": "Un percorso decisionale per evitare pulizie inutili e limitare gli scarti prima di avviare le commesse.",
  "voci": [
   [
    "1. Controllo iniziale",
    "Verifica stato macchina in Device Health, livelli, piano, fissaggio e ambiente. Esegui il Nozzle check prima di stampare."
   ],
   [
    "2. Standard cleaning",
    "Usa il ciclo ordinario secondo necessità e indicazioni software. È più breve del ciclo intensivo e impiega meno liquido umettante. Ripeti il controllo ugelli dopo il ciclo."
   ],
   [
    "3. Deep cleaning",
    "Se il difetto richiede un intervento più approfondito, segui la procedura di diagnosi xTool. Non insistere con cicli a ripetizione se non migliora."
   ],
   [
    "4. Verifica del prodotto",
    "Stampa lo stesso campione su un supporto idoneo. Confronta uniformità dei colori, opacità del bianco, dettaglio, registro e adesione."
   ]
  ],
  "nota": [
   "Due testine?",
   "Gestisci i percorsi UV e DT secondo la configurazione; nella Dual UV scegli le funzioni previste per il modello."
  ],
  "rif": "C, G"
 },
 {
  "id": "capitolo-4",
  "kicker": "Protezione",
  "h2": "Weekend, ferie e periodi di fermo",
  "lead": "Il valore di una stampante utilizzata a intermittenza dipende anche da come viene conservata tra una sessione e l’altra.",
  "voci": [
   [
    "Prima della pausa",
    "Completa il lavoro, verifica gli avvisi e i liquidi disponibili. Per inattività prolungata, attiva la modalità di protezione/umettante indicata nel software (Sleep e Vacation Mode secondo il flusso previsto)."
   ],
   [
    "Durante l’inattività",
    "Lascia la macchina alimentata come prevede xTool, affinché possano funzionare i sistemi di manutenzione automatica. Tieni il laboratorio nell’intervallo ambientale raccomandato."
   ],
   [
    "Al rientro",
    "Riattiva la testina con Wake Up. Attendi che il processo si concluda, verifica gli ugelli e realizza una prova prima di riprendere la produzione."
   ],
   [
    "In caso di errore",
    "Se una testina è ostruita durante un intervento legato a Sleep/Wake Up, segui la sequenza specifica in G. Non considerare un lungo fermo o una riattivazione una garanzia di stampa perfetta."
   ]
  ],
  "nota": [
   "14 giorni",
   "La scheda prodotto dichiara una protezione per almeno 14 giorni nelle condizioni previste. Non è una promessa di assenza di problemi in ogni ambiente."
  ],
  "rif": "A, B, C, D, G"
 },
 {
  "id": "capitolo-5",
  "kicker": "Ambiente",
  "h2": "Condizioni del laboratorio e sicurezza",
  "lead": "Il corretto ambiente di lavoro sostiene la qualità di stampa e protegge le persone. Non confondere i valori del circuito con quelli della stanza.",
  "voci": [
   [
    "Posizione e ventilazione",
    "Usa un piano stabile, piano di appoggio libero e spazio di apertura adeguato. Evita polvere, sole diretto, fonti di calore e sbalzi di temperatura. Ventila durante la stampa."
   ],
   [
    "Protezione personale",
    "Usa i guanti in nitrile per le operazioni con inchiostri e liquidi; rispetta le altre protezioni e le schede di sicurezza. Non toccare gli ugelli a mani nude o con utensili appuntiti."
   ],
   [
    "Alimentazione e supervisione",
    "La macchina deve rimanere alimentata durante le pause previste dal costruttore, ma non lasciarla incustodita mentre sta stampando. In presenza di fumo, rischio elettrico o altro pericolo, interrompi e segui le istruzioni di emergenza."
   ],
   [
    "Liquidi e materiali",
    "Conserva i prodotti nelle condizioni prescritte; non miscelare strumenti UV e DT. Per residui e consumabili segui le indicazioni di sicurezza e smaltimento applicabili."
   ]
  ],
  "nota": [
   "Intervalli raccomandati da xTool",
   "20–30 °C di temperatura ambiente e 50–80% di umidità relativa. Verifica il manuale aggiornato per la tua versione."
  ],
  "rif": "D, E, F, H"
 },
 {
  "id": "capitolo-6",
  "kicker": "Consumabili",
  "h2": "Inchiostri e sistema a cartucce",
  "lead": "La compatibilità non riguarda solo il colore: conta l’intero percorso, dai consumabili alle testine e ai profili di stampa.",
  "voci": [
   [
    "Sistema chiuso",
    "La O1 Omni è progettata per usare le cartucce e i prodotti di manutenzione xTool. Il produttore non supporta inchiostri di terze parti. Un risparmio per cartuccia non dimostra un minor costo di utilizzo."
   ],
   [
    "UV e DT non sono intercambiabili",
    "Nel modello ibrido, la testina UV e quella tessile richiedono consumabili e procedure diversi. Le edizioni Single UV e Dual UV dispongono di configurazioni proprie."
   ],
   [
    "Bianchi diversi",
    "Nel rispetto delle configurazioni supportate, il bianco rigido è destinato a supporti rigidi; il bianco flessibile è pensato per materiali che si piegano e applicazioni compatibili."
   ],
   [
    "Controlli sui consumabili",
    "Verifica avvisi su liquido umettante, scarto, filtro, tampone e raschiatore. Osserva eventuali deformazioni o residui induriti; sostituisci secondo guida e stato."
   ]
  ],
  "nota": [
   "Costo reale",
   "Tieni un registro dei materiali, delle pulizie, dei pezzi scartati e del tempo di fermo: serve per misurare il costo reale di ogni lotto."
  ],
  "rif": "A, D, H, M"
 },
 {
  "id": "capitolo-7",
  "kicker": "Pianificazione",
  "h2": "Calendario di manutenzione",
  "lead": "Organizza la cura in base a scadenze, consumo effettivo e qualità. Le frequenze vanno sempre confrontate con Device Health.",
  "voci": [
   [
    "Routine per produzione quotidiana",
    "Prima di ogni sessione: testa gli ugelli e verifica livelli e superficie. Dopo il lotto: ispeziona il piano e registra le anomalie."
   ],
   [
    "Routine per uso occasionale",
    "Al rientro dopo una pausa, esegui il controllo di qualità. Prima di allontanarti controlla lo stato delle testine e proteggi la macchina con le modalità previste."
   ],
   [
    "Manutenzione stagionale",
    "Pianifica con anticipo i consumabili e l’eventuale supporto. Per pause oltre l’intervallo previsto, chiedi indicazioni aggiornate all’assistenza xTool."
   ]
  ],
  "nota": [
   "Lampada UV: due indicazioni xTool",
   "Il manuale software suggerisce generalmente una pulizia giornaliera; il tutorial specifico parla di manutenzione settimanale. Controlla ogni giorno e segui gli avvisi più aggiornati e lo stato della superficie."
  ],
  "rif": "C, D, H–M"
 },
 {
  "id": "capitolo-8",
  "kicker": "Diagnostica",
  "h2": "Dal difetto alla prossima azione",
  "lead": "Prima di cambiare profilo o calibrazione, identifica il problema. I campioni illustrati sono schemi concettuali, non test stampati dalla macchina.",
  "voci": [
   [
    "Linee mancanti / banding",
    "Isola il difetto con il test ugelli. Se il controllo non è conforme, applica il flusso di pulizia indicato da xTool."
   ],
   [
    "Bianco poco coprente",
    "Valuta la condizione del circuito e il tipo di bianco previsto. Confronta campioni omogenei su materiale scuro e prova con le impostazioni corrette."
   ],
   [
    "Posizionamento impreciso",
    "Controlla ottica, CIS, contrasto di scansione, supporto e fissaggio. Effettua ricalibrazioni soltanto nelle condizioni previste, con assistenza se necessaria."
   ],
   [
    "Cattiva adesione o gocce",
    "Per adesione, verifica materiale, preparazione e superficie lampada. Se noti gocciolamento persistente o fuoriuscite, interrompi il lavoro e consulta il supporto."
   ]
  ],
  "nota": [
   "Apri una segnalazione",
   "Allega foto del campione, esito del Nozzle check, modello, firmware, materiale, parametri e interventi già eseguiti."
  ],
  "rif": "C, D, G, I, J"
 }
];
export const CALENDARIO = [
 ['Ogni sessione', 'Controllo ugelli, livelli, piano'],
 ['Ogni giorno', 'Controllo della lampada UV'],
 ['Ogni settimana', 'Ottica/CIS, tampone e raschiatore'],
 ['Ogni mese', 'Guide di movimento'],
 ['Su avviso', 'Filtri e consumabili']
];
export const FAQ = [
 [
  "Posso spegnerla ogni sera?",
  "No, non come normale routine: è progettata per rimanere alimentata durante la protezione automatica. Segui le indicazioni di sicurezza se devi interrompere l’alimentazione."
 ],
 [
  "Devo fare una pulizia intensiva ogni volta?",
  "No. Il controllo ugelli aiuta a decidere se intervenire; i cicli più intensi richiedono più tempo e liquido. Rimani dentro la procedura ufficiale."
 ],
 [
  "Posso lasciarla ferma due settimane?",
  "La protezione per almeno 14 giorni è una prestazione dichiarata da xTool, in condizioni previste. Usa la modalità appropriata, controlla il contesto e verifica gli ugelli al rientro."
 ],
 [
  "Posso usare inchiostro generico?",
  "xTool non lo supporta. Non utilizzare un prodotto non previsto per la testina e il sistema di manutenzione."
 ],
 [
  "Il riscaldamento interno sostituisce un ambiente stabile?",
  "No. I valori interni sono diversi dalle condizioni ambientali raccomandate: verifica entrambe."
 ],
 [
  "È idonea per una stanza senza ventilazione?",
  "No. Il produttore richiede un’area ventilata e il rispetto delle precauzioni relative a inchiostri, filtrazione e sicurezza."
 ]
];
export const FAQ_NOTA = [
 "Una precisazione importante",
 "Queste sono indicazioni editoriali basate su documentazione tecnica; non costituiscono una prova fisica svolta da INGLY DESIGN."
];
export const CHECKLIST = [
 "Avvisi e livelli controllati",
 "Nozzle check conforme",
 "Condizioni ambientali verificate",
 "Piano e fissaggio controllati",
 "Campione conforme",
 "Protezione in pausa"
];
export const FONTI = [
 [
  "https://www.xtool.com/blogs/xtool-academy/xtool-o1-ink-and-maintenance",
  "Tecnologia SmartCycle e inchiostri"
 ],
 [
  "https://www.xtool.com/pages/the-worlds-first-4-in-1-xtool-o1-omni-printer",
  "Pagina ufficiale O1 Omni"
 ],
 [
  "https://support.xtool.com/article/3081",
  "xTool Studio e Device Health"
 ],
 [
  "https://support.xtool.com/article/3701",
  "FAQ ufficiali della O1 Omni"
 ],
 [
  "https://support.xtool.com/article/3084",
  "Manuale utente"
 ],
 [
  "https://support.xtool.com/article/3478",
  "Sicurezza e condizioni ambientali"
 ],
 [
  "https://support.xtool.com/article/3542",
  "Diagnosi di una testina ostruita"
 ],
 [
  "https://support.xtool.com/article/3555",
  "Kit di manutenzione UV"
 ],
 [
  "https://support.xtool.com/article/3539",
  "Pulizia dell’ottica e del CIS"
 ],
 [
  "https://support.xtool.com/article/3540",
  "Pulizia della lampada UV"
 ],
 [
  "https://support.xtool.com/academy/lesson/3541?courseId=335",
  "Tampone, raschiatore e spugna"
 ],
 [
  "https://support.xtool.com/academy/lesson/3713?courseId=335",
  "Pulizia e lubrificazione delle guide"
 ],
 [
  "https://support.xtool.com/article/3669",
  "Sostituzione tampone e raschiatore"
 ]
];
const LETTERE = 'ABCDEFGHIJKLM';

/* Link cliccabili sulle pagine da sfogliare (richiesta del titolare, 2026-12-26:
   «la guida deve essere interattiva, cliccandoci vedi i link di riferimento»).
   Posizioni ricavate dalle annotazioni del PDF da cui nascono le immagini:
   [pagina, x%, y%, larghezza%, altezza%, destinazione]; «#fonti» = elenco delle fonti (pagina 10). */
export const LINK_PAGINE = [[1, 32.72, 9.52, 10.95, 1.42, "https://inglydesign.it/"], [2, 25.8, 12.46, 4.66, 1.33, "#fonti"], [3, 25.8, 14.41, 4.91, 1.33, "#fonti"], [4, 25.8, 14.41, 3.15, 1.33, "#fonti"], [5, 25.8, 4.18, 8.68, 1.33, "#fonti"], [5, 25.8, 82.22, 6.42, 1.33, "#fonti"], [6, 25.8, 71.54, 7.17, 1.33, "#fonti"], [7, 25.8, 83.29, 7.05, 1.33, "#fonti"], [8, 25.8, 85.24, 7.93, 1.33, "#fonti"], [9, 25.8, 72.07, 10.45, 1.33, "#fonti"], [10, 10.7, 27.05, 23.91, 4.09, "https://support.xtool.com/demo-room/host-instruction?id=2528&name=Giuseppe+Inglima"], [10, 10.7, 32.39, 10.45, 1.42, "https://inglydesign.it/"], [10, 10.7, 45.91, 27.44, 1.42, "https://www.xtool.com/blogs/xtool-academy/xtool-o1-ink-and-maintenance"], [10, 10.7, 48.41, 19.13, 1.42, "https://www.xtool.com/pages/the-worlds-first-4-in-1-xtool-o1-omni-printer"], [10, 10.7, 50.9, 22.65, 1.42, "https://support.xtool.com/article/3081"], [10, 10.7, 53.39, 20.64, 1.42, "https://support.xtool.com/article/3701"], [10, 10.7, 55.88, 12.21, 1.42, "https://support.xtool.com/article/3084"], [10, 10.7, 58.37, 26.43, 1.42, "https://support.xtool.com/article/3478"], [10, 10.7, 60.86, 24.42, 1.42, "https://support.xtool.com/article/3542"], [10, 10.7, 63.35, 18.63, 1.42, "https://support.xtool.com/article/3555"], [10, 10.7, 65.85, 20.77, 1.42, "https://support.xtool.com/article/3539"], [10, 10.7, 68.34, 19.51, 1.42, "https://support.xtool.com/article/3540"], [10, 10.7, 70.83, 25.05, 1.42, "https://support.xtool.com/academy/lesson/3541?courseId=335"], [10, 10.7, 73.32, 26.93, 1.42, "https://support.xtool.com/academy/lesson/3713?courseId=335"], [10, 10.7, 75.81, 28.07, 1.42, "https://support.xtool.com/article/3669"], [10, 35.11, 89.87, 10.32, 1.42, "https://inglydesign.it/"]];
const PAG_FONTI = PAGINE.length;
function etichettaLink(u) {
  if (u === '#fonti') return 'Riferimenti: apri le fonti ufficiali xTool (pagina ' + PAG_FONTI + ')';
  const f = FONTI.find(([x]) => x === u);
  if (f) return 'Fonte ufficiale xTool: ' + f[1];
  if (/demo-room/.test(u)) return 'Prenota una demo xTool con INGLY DESIGN';
  return 'inglydesign.it — Home';
}
function hotspot([, x, y, w, h, u]) {
  const pos = `left:${(x - 0.6).toFixed(2)}%;top:${(y - 0.4).toFixed(2)}%;width:${(w + 1.2).toFixed(2)}%;height:${(h + 0.8).toFixed(2)}%`;
  const lab = esc(etichettaLink(u));
  return u === '#fonti'
    ? `<a class="go-hot" href="xtool-o1-omni/manutenzione/#fonti" data-pagina="${PAG_FONTI}" style="${pos}" aria-label="${lab}" title="${lab}"></a>`
    : `<a class="go-hot" href="${esc(u)}" target="_blank" rel="noopener noreferrer" style="${pos}" aria-label="${lab}" title="${lab}"></a>`;
}

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle', '@id': url + '#articolo', headline: 'xTool O1 Omni: manutenzione e SmartCycle 2.0',
      description: 'Guida INGLY DESIGN alla manutenzione della xTool O1 Omni: SmartCycle 2.0, prima stampa della giornata, Sleep e Vacation Mode, ambiente, inchiostri, calendario e diagnosi dei difetti.',
      inLanguage: 'it-IT', datePublished: AGG, dateModified: AGG, url, mainEntityOfPage: url,
      image: PAGINE.slice(0, 3).map(p => dom + '/' + p),
      author: { '@type': 'Person', name: 'Giuseppe Inglima', jobTitle: 'Host ufficiale xTool Squad', worksFor: { '@type': 'Organization', name: 'INGLY DESIGN', url: dom + '/' } },
      publisher: { '@type': 'Organization', name: 'INGLY DESIGN', url: dom + '/', logo: { '@type': 'ImageObject', url: dom + '/favicon/icon-512.png' } },
      about: [{ '@type': 'Thing', name: 'xTool O1 Omni' }, { '@type': 'Thing', name: 'Stampa UV' }, { '@type': 'Thing', name: 'Manutenzione stampante UV' }],
      isPartOf: { '@type': 'WebPage', '@id': dom + '/xtool-o1-omni/', name: 'Guida xTool O1 Omni' },
      citation: FONTI.map(([u]) => u),
      isAccessibleForFree: true
    },
    {
      '@type': 'HowTo', '@id': url + '#prima-stampa', name: 'La prima stampa della giornata con la xTool O1 Omni',
      step: CAPITOLI.find(c => c.id === 'capitolo-3').voci.map(([n, t], i) => ({ '@type': 'HowToStep', position: i + 1, name: n.replace(/^\d+\.\s*/, ''), text: t }))
    },
    { '@type': 'FAQPage', '@id': url + '#faq', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    {
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: dom + '/' },
        { '@type': 'ListItem', position: 2, name: 'Mondo xTool', item: dom + '/xtool/' },
        { '@type': 'ListItem', position: 3, name: 'Guida xTool O1 Omni', item: dom + '/xtool-o1-omni/' },
        { '@type': 'ListItem', position: 4, name: 'Manutenzione e SmartCycle 2.0', item: url }
      ]
    }
  ]
};

const rif = r => String(r).split(/,\s*/).map(x => x.trim()).filter(Boolean).map(x => {
  const m = x.match(/^([A-M])–([A-M])$/);
  return m ? `<a href="xtool-o1-omni/manutenzione/#fonte-${m[1]}">${m[1]}</a>–<a href="xtool-o1-omni/manutenzione/#fonte-${m[2]}">${m[2]}</a>` : `<a href="xtool-o1-omni/manutenzione/#fonte-${esc(x)}">${esc(x)}</a>`;
}).join(', ');

export function genera() {
  return `<!DOCTYPE html>
<html lang="it" data-mode="light">
<head>
<base href="../../">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>xTool O1 Omni: manutenzione, SmartCycle 2.0, Sleep e Vacation Mode | INGLY DESIGN</title>
<meta name="description" content="Manutenzione della xTool O1 Omni: SmartCycle 2.0, prima stampa, pulizie, weekend e ferie, ambiente, inchiostri, calendario e difetti. Guida con fonti xTool.">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta property="og:type" content="article"><meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="xTool O1 Omni: manutenzione e SmartCycle 2.0 — guida INGLY DESIGN">
<meta property="og:description" content="Il metodo pratico per proteggere le testine, gestire le pause e mantenere una produzione UV e DT più prevedibile. Con le fonti ufficiali xTool.">
<meta property="og:image" content="${esc(dom)}/${PAGINE[0]}">
<meta property="og:locale" content="it_IT">
<meta property="article:modified_time" content="${AGG}">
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
 .go-sfoglia{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 2px 14px;margin:14px 0 8px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}
 .go-sfoglia figure{flex:0 0 min(440px,82%);margin:0;scroll-snap-align:start}
 .go-sfoglia img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);-webkit-user-select:none;user-select:none;-webkit-user-drag:none;-webkit-touch-callout:none}
 .go-sfoglia figcaption{text-align:center;color:var(--rs-muted);font-size:13.5px;margin-top:8px}
 .go-pag{position:relative;cursor:zoom-in}
 .go-hot{position:absolute;display:block;border-radius:5px;background:rgba(8,125,232,.12);box-shadow:0 0 0 2px rgba(8,125,232,.55);transition:background .2s ease}
 .go-hot:hover,.go-hot:focus-visible{background:rgba(8,125,232,.3);outline:none;box-shadow:0 0 0 3px #087de8}
 .go-apri{position:absolute;right:10px;top:10px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(17,26,43,.82);color:#fff;font-size:19px;cursor:pointer;display:grid;place-items:center}
 .go-apri:focus-visible{outline:3px solid var(--rs-gold)}
 .go-aiuto{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;color:var(--rs-muted);margin:4px 0 0}
 .go-aiuto i{display:inline-block;width:22px;height:12px;border-radius:3px;background:rgba(8,125,232,.15);box-shadow:0 0 0 2px rgba(8,125,232,.55);vertical-align:-1px;margin-right:6px}
 dialog.go-let{border:0;padding:0;background:transparent;max-width:100vw;max-height:100vh;width:100vw;height:100vh;color:#fff}
 dialog.go-let::backdrop{background:rgba(10,13,24,.92)}
 .go-let-in{height:100%;display:grid;grid-template-rows:auto 1fr;justify-items:center;padding:10px 10px 14px;box-sizing:border-box}
 .go-let-barra{width:min(100%,900px);display:flex;align-items:center;justify-content:space-between;gap:10px}
 .go-let-barra button{min-width:44px;height:44px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;font-size:18px;cursor:pointer;padding:0 14px}
 .go-let-barra button:focus-visible{outline:3px solid var(--rs-gold)}
 .go-let-n{font-size:15px}
 .go-let-pag{position:relative;align-self:center;height:min(calc(100vh - 80px),calc((100vw - 20px)*1.414));aspect-ratio:1000/1414;max-width:100%}
 .go-let-pag img{width:100%;height:100%;display:block;border-radius:8px;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}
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
 .gu-foto{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:contain;border-radius:14px;background:#fff;padding:6%;box-sizing:border-box}
${CSS_GUIDE}</style>
</head>
<body>
<header class="mx-testa">
 <a href="./" aria-label="INGLY DESIGN — torna alla Home"><img class="wm-chiaro" src="assets/images/ingly-wordmark-dark.svg" alt="INGLY DESIGN" width="1597" height="602"><img class="wm-scuro" src="assets/images/ingly-wordmark-light.svg" alt="INGLY DESIGN" width="1597" height="602"></a>
 <a class="btn btn-ghost" href="xtool-o1-omni/">Guida O1 Omni</a>
</header>
<main class="go page active">
 <nav aria-label="Percorso" style="font-size:14px;margin-bottom:14px"><a href="./">Home</a> / <a href="xtool/">Mondo xTool</a> / <a href="xtool-o1-omni/">Guida xTool O1 Omni</a> / Manutenzione</nav>
 <p class="go-occhiello">Guide tecniche INGLY DESIGN · dicembre 2026</p>
 <h1>xTool O1 Omni: manutenzione e SmartCycle 2.0</h1>
 <p class="go-lead">Il metodo pratico per proteggere le testine, gestire le pause e mantenere una produzione UV e DT più prevedibile. Scritto da chi usa la O1 Omni ogni giorno, con le <b>fonti ufficiali xTool</b> accanto a ogni capitolo.</p>
 <div class="go-cta">
  <a class="btn btn-primary" href="xtool-o1-omni/manutenzione/#sfoglia">Sfoglia la guida (${PAGINE.length} pagine)</a>
  <a class="btn btn-ghost" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota una demo gratuita</a>
  <a class="btn btn-ghost" href="${esc(waMan)}" target="_blank" rel="noopener noreferrer">Chiedi un consiglio su WhatsApp</a>
 </div>

 <section class="go-breve" id="in-breve" aria-label="In breve">
  <p><b>In breve.</b> Sulla xTool O1 Omni la manutenzione non è «zero»: SmartCycle 2.0 agita il bianco, scalda l’inchiostro (circa 30 °C UV, 25 °C DT, valori interni dichiarati da xTool) e protegge gli ugelli con il liquido umettante, ma servono comunque:</p>
  <ul>
   <li><b>controllo ugelli</b> (Nozzle check) prima di ogni sessione, e pulizia standard solo se serve;</li>
   <li><b>Sleep / Vacation Mode</b> e macchina alimentata nelle pause, poi Wake Up e test al rientro;</li>
   <li><b>ambiente</b> a 20–30 °C e 50–80% di umidità relativa, stanza ventilata;</li>
   <li>solo <b>cartucce e liquidi xTool</b>: gli inchiostri di terze parti non sono supportati.</li>
  </ul>
 </section>

 <ul class="go-indice" aria-label="In questa guida">
  <li><a href="xtool-o1-omni/manutenzione/#sfoglia">Sfoglia la guida</a></li>
  ${CAPITOLI.map(c => `<li><a href="xtool-o1-omni/manutenzione/#${c.id}">${esc(c.kicker)}</a></li>`).join('')}
  <li><a href="xtool-o1-omni/manutenzione/#faq">Domande</a></li><li><a href="xtool-o1-omni/manutenzione/#checklist">Checklist</a></li><li><a href="xtool-o1-omni/manutenzione/#fonti">Fonti</a></li>
 </ul>

 <h2 id="sfoglia">Sfoglia la guida INGLY DESIGN (${PAGINE.length} pagine)</h2>
 <p>La guida completa si legge qui, pagina per pagina: scorri di lato e <b>tocca una pagina per aprirla a schermo intero</b>. È interattiva: i riquadri azzurri sono link alle fonti ufficiali xTool e ai riferimenti. Il contenuto è di INGLY DESIGN; per citarla, condividi il link di questa pagina.</p>
 <p class="go-aiuto"><span><i></i>link cliccabile</span><span>⤢ schermo intero · ← → per sfogliare · Esc per chiudere</span></p>
 <div class="go-sfoglia" role="region" aria-label="Pagine della guida manutenzione xTool O1 Omni" tabindex="0">
  ${PAGINE.map((p, i) => `<figure><div class="go-pag"><img src="${esc(p)}" alt="Guida manutenzione xTool O1 Omni INGLY DESIGN, pagina ${i + 1} di ${PAGINE.length}" width="1000" height="1414" loading="${i ? 'lazy' : 'eager'}" decoding="async" draggable="false">${LINK_PAGINE.filter(l => l[0] === i + 1).map(hotspot).join('')}<button type="button" class="go-apri" data-apri="${i}" aria-label="Apri la pagina ${i + 1} a schermo intero">⤢</button></div><figcaption>Pagina ${i + 1} di ${PAGINE.length}${LINK_PAGINE.some(l => l[0] === i + 1) ? ' · ' + LINK_PAGINE.filter(l => l[0] === i + 1).length + (LINK_PAGINE.filter(l => l[0] === i + 1).length === 1 ? ' link' : ' link') : ''}</figcaption></figure>`).join('\n  ')}
 </div>
 <dialog class="go-let" id="goLettore" aria-label="Guida manutenzione xTool O1 Omni a schermo intero">
  <div class="go-let-in">
   <div class="go-let-barra"><button type="button" data-let="giu" aria-label="Pagina precedente">←</button><span class="go-let-n" aria-live="polite"></span><button type="button" data-let="su" aria-label="Pagina successiva">→</button><button type="button" data-let="chiudi" aria-label="Chiudi">✕</button></div>
   <div class="go-let-pag"><img class="go-let-img" alt="" draggable="false"></div>
  </div>
 </dialog>

 ${CAPITOLI.map(c => `<p class="go-kicker">${esc(c.kicker)}</p>
 <h2 id="${c.id}">${esc(c.h2)}</h2>
 <p class="go-lead">${esc(c.lead)}</p>
 <ul class="go-griglia">
  ${c.voci.map(([n, t]) => `<li><h3>${esc(n)}</h3><p>${esc(t)}</p></li>`).join('\n  ')}
 </ul>${c.id === 'capitolo-7' ? `
 <div style="overflow-x:auto"><table class="go-tab"><thead><tr><th scope="col">Quando</th><th scope="col">Cosa controllare</th></tr></thead><tbody>
  ${CALENDARIO.map(([q, w]) => `<tr><th scope="row">${esc(q)}</th><td>${esc(w)}</td></tr>`).join('\n  ')}
 </tbody></table></div>` : ''}
 <div class="go-nota"><b>${esc(c.nota[0])}</b><p>${esc(c.nota[1])}</p></div>
 <p class="go-rif">Riferimenti ufficiali xTool: ${rif(c.rif)}.</p>`).join('\n\n ')}

 <h2 id="faq">Domande frequenti sulla manutenzione della O1 Omni</h2>
 <div class="go-faq">
  ${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n  ')}
 </div>
 <div class="go-nota"><b>${esc(FAQ_NOTA[0])}</b><p>${esc(FAQ_NOTA[1])}</p></div>

 <h2 id="checklist">Checklist per il laboratorio</h2>
 <ul class="go-check">
  ${CHECKLIST.map(x => `<li>${esc(x)}</li>`).join('\n  ')}
 </ul>

 <h2>Scopri la Omni dal vivo</h2>
 <div class="go-box">
  <p style="margin:0 0 14px">Come host ufficiale <a href="xtool/">xTool Squad Pro Hub</a> ti mostriamo la O1 Omni in funzione, ti facciamo vedere manutenzione, pulizie e controllo ugelli e ti seguiamo con corso e assistenza, dal vivo o online.</p>
  <div class="go-cta" style="margin:0">
   <a class="btn btn-primary" href="${esc(prenota)}" target="_blank" rel="noopener noreferrer">Prenota la demo sul sito ufficiale xTool</a>
   <a class="btn btn-ghost" href="${esc(waMan)}" target="_blank" rel="noopener noreferrer">Scrivici su WhatsApp</a>
   <a class="btn btn-ghost" href="xtool-o1-omni/">Le 3 versioni della O1 Omni</a>
   <a class="btn btn-ghost" href="assistenza-xtool-palermo/">Assistenza xTool</a>
   <a class="btn btn-ghost" href="manutenzione-xtool/">Manutenzione delle altre xTool</a>
  </div>
 </div>

 <h2 id="fonti">Fonti tecniche e tutorial ufficiali</h2>
 <ol class="go-fonti" type="A">
  ${FONTI.map(([u, t], i) => `<li id="fonte-${LETTERE[i]}"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('\n  ')}
 </ol>
 <p class="go-piccolo">Guida editoriale indipendente, aggiornata al 26 dicembre 2026. Testi e infografiche originali INGLY DESIGN. Dati dichiarati dal produttore, non prove fisiche indipendenti. Non sostituisce il manuale xTool.</p>

 ${altreGuide('o1-manutenzione')}

 <section class="go-en" lang="en" aria-labelledby="go-en-tit">
  <h2 id="go-en-tit">xTool O1 Omni maintenance and SmartCycle 2.0 (English summary)</h2>
  <p>SmartCycle 2.0 on the xTool O1 Omni circulates the white ink, heats the ink (about 30 °C UV and 25 °C DT, internal values stated by xTool) and protects the nozzles with moisturizing fluid, but it is not zero maintenance. Run a nozzle check before each session and a standard cleaning only when needed; keep the printer powered during breaks with Sleep or Vacation Mode, then Wake Up and test again; keep the room at 20–30 °C and 50–80% relative humidity, ventilated; use only xTool cartridges and fluids. Includes a maintenance calendar, defect diagnosis and links to the official xTool tutorials. Free demos in Palermo, Italy, or online.</p>
 </section>

 <p class="go-piede">INGLY DESIGN · host xTool Squad Pro Hub · <a href="tel:${esc(tel.replace(/\s+/g, ''))}">${esc(tel)}</a> · <a href="xtool/">Mondo xTool</a> · <a href="xtool-o1-omni/">Guida xTool O1 Omni</a> · <a href="macchine/xtool-o1-omni">xTool O1 Omni</a> · <a href="tecnologie/uv">Stampa UV</a> · <a href="demo">Demo gratuita</a> · <a href="assistenza-xtool-palermo/">Assistenza</a></p>
</main>
<script>
/* lettore della guida: schermo intero, frecce, scorrimento col dito, link attivi */
(function(){
 var d=document.getElementById('goLettore');var figs=[].slice.call(document.querySelectorAll('.go-sfoglia figure'));
 if(!d||!figs.length)return;
 var img=d.querySelector('.go-let-img'),box=d.querySelector('.go-let-pag'),cnt=d.querySelector('.go-let-n'),i=0;
 var puo=typeof d.showModal==='function';
 function mostra(n){i=Math.max(0,Math.min(figs.length-1,n));var f=figs[i],s=f.querySelector('img');
  img.src=s.currentSrc||s.src;img.alt=s.alt;
  [].slice.call(box.querySelectorAll('.go-hot')).forEach(function(x){x.remove()});
  [].slice.call(f.querySelectorAll('.go-hot')).forEach(function(h){box.appendChild(h.cloneNode(true))});
  cnt.textContent='Pagina '+(i+1)+' di '+figs.length;}
 function apri(n){if(!puo){figs[n].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});return}mostra(n);if(!d.open)d.showModal();}
 document.addEventListener('click',function(e){
  var h=e.target.closest('.go-hot[data-pagina]');
  if(h){e.preventDefault();var n=+h.getAttribute('data-pagina')-1;if(d.open)mostra(n);else figs[n].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});return}
  if(e.target.closest('a'))return;
  var b=e.target.closest('[data-apri]');if(b){apri(+b.getAttribute('data-apri'));return}
  var f=e.target.closest('.go-sfoglia figure');if(f){apri(figs.indexOf(f));return}
  var c=e.target.closest('[data-let]');if(c){var a=c.getAttribute('data-let');if(a==='chiudi')d.close();else mostra(i+(a==='su'?1:-1));return}
  if(e.target===d)d.close();
 });
 d.addEventListener('keydown',function(e){if(e.key==='ArrowRight')mostra(i+1);else if(e.key==='ArrowLeft')mostra(i-1);});
 var x0=null;box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
 box.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50)mostra(i+(dx<0?1:-1));x0=null});
})();
</script>
</body>
</html>
`;
}

const html = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  if (!existsSync(FILE) || readFileSync(FILE, 'utf8') !== html) { console.error('✖ ' + FILE + ' non aggiornata: node scripts/guida-o1-omni-manutenzione.mjs'); process.exit(1); }
  console.log('✔ ' + FILE + ' aggiornata');
} else if (/(^|[\/])guida-o1-omni-manutenzione.mjs$/.test(process.argv[1] || '')) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, html);
  console.log('✔ ' + FILE);
}
