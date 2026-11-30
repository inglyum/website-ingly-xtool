/* llms.txt — la scheda per i motori di ricerca AI (ChatGPT, Perplexity,
   Gemini, Claude, Copilot). È un riassunto in Markdown, alla radice del sito,
   di chi siamo, cosa facciamo e dove trovarlo: i motori AI lo leggono per
   rispondere a domande come «chi fa assistenza xTool a Palermo?».
   Generato DAI DATI del sito (config, macchine, corsi, recensioni, categorie)
   a ogni build: niente da aggiornare a mano. `--verifica` controlla che il
   file pubblicato sia allineato ai dati. */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { dominio, conBarra, normalizzaLink } from '../assets/js/indirizzo-vero.js';

const J = f => JSON.parse(readFileSync(f, 'utf8'));
const cfg = J('data/config.json');
const mac = J('data/macchine.json');
const cor = J('data/corsi.json');
const collezioni = (J('data/collezioni.json').collezioni || []).filter(c => c.stato === 'pubblicata');
/* solo pagine che esistono davvero: quelle nella sitemap */
const mappa = existsSync('sitemap.xml') ? readFileSync('sitemap.xml', 'utf8') : '';
const REC = existsSync('data/recensioni-xtool.json') ? J('data/recensioni-xtool.json') : {};
const s = cfg.seo || {};
const dom = dominio(s);
const it = v => (v && typeof v === 'object') ? (v.it || v.en || '') : String(v || '');
const tel = '+39 329 690 4627';
const profilo = (s.profili || []).find(u => /support\.xtool\.com/.test(u)) || 'https://support.xtool.com/demo-room/host-instruction?id=2528&name=Giuseppe+Inglima';

const inLab = (mac.catalogo || []).filter(m => m.inOfficina && m.stato !== 'archiviato');
const corsi = (cor.corsi || []).filter(c => c.stato === 'pubblicato');
const coll = collezioni.filter(c => mappa.includes('<loc>' + conBarra(dom + '/collezioni/' + c.slug) + '</loc>'));
const P = REC.profilo || {};
const totale = Math.max(Number(P.totale) || 0, (REC.recensioni || []).length);
const GIORNI = { Monday: 'lun', Tuesday: 'mar', Wednesday: 'mer', Thursday: 'gio', Friday: 'ven', Saturday: 'sab', Sunday: 'dom' };
const orari = (s.orari || []).map(o => (o.giorni || []).map(g => GIORNI[g]).filter(Boolean)).length
  ? (() => { const o = s.orari; const g = o[0].giorni.map(x => GIORNI[x]); return `${g[0]}–${g[g.length - 1]} ${o.map(x => x.apre + '–' + x.chiude).join(' e ')}, su appuntamento`; })()
  : 'su appuntamento';

export function genera() {
  return `# INGLY DESIGN

> Laboratorio di incisione e taglio laser, stampa UV e stampa 3D a Palermo (Sicilia, Italia), fondato da Giuseppe Inglima. È xTool Squad Pro Hub, il livello più completo della rete ufficiale xTool Squad: demo gratuite delle macchine xTool, corsi, test sui materiali, installazione, manutenzione e assistenza. Dal vivo a Palermo, online in tutta Italia e in Europa.

## In breve
- Nome: INGLY DESIGN
- Sede: Palermo, Sicilia, Italia (laboratorio visitabile su appuntamento)
- Orari: ${orari}
- Telefono e WhatsApp: ${tel}
- Email: ${cfg.email || 'inglydesign@gmail.com'}
- Sito: ${dom}/
- Zone servite: Palermo, Catania, Messina, tutta la Sicilia, Calabria, tutta Italia ed Europa (online e con spedizione)
- Profilo host ufficiale xTool Squad (Pro Hub ★★, ${totale} recensioni, media ${(Number(P.media) || 5).toFixed(1)} su 5): ${profilo}
${s.googleBusiness ? `- Scheda Google (Maps e recensioni): ${s.googleBusiness}\n` : ''}- Produzione dei pezzi personalizzati: in genere 7 giorni lavorativi dall'approvazione della bozza

## xTool: demo, corsi e assistenza
Pro Hub è il livello più completo di xTool Squad, il programma ufficiale di xTool con cui gli host locali offrono demo, test sui materiali, formazione, installazione e assistenza. Macchine xTool su cui INGLY DESIGN offre demo gratuita (a Palermo o online), corso e assistenza:
${inLab.map(m => `- [${it(m.n)}](${dom}/macchine/${m.id}): ${it(m.ruolo)}`).join('\n')}

Servizi xTool: demo gratuita prima dell'acquisto, consigli sulla scelta del modello, test sui materiali, corsi pratici, installazione e messa in servizio, manutenzione e riparazione. Garanzia, xToolCare e ricambi originali restano sui canali ufficiali xTool.
- [Mondo xTool: macchine, demo, corsi, assistenza, recensioni](${dom}/xtool/)
- [Assistenza xTool a Palermo, in Italia e in Europa](${dom}/assistenza-xtool-palermo/)
- [Prenota una demo gratuita](${dom}/demo)
- [Tutte le macchine xTool e confronti](${dom}/macchine)

## Corsi xTool
${corsi.map(c => `- [${it(c.n)}](${dom}/academy/${c.id}): ${it(c.sommario)}`).join('\n')}
- [Tutti i corsi](${dom}/academy)

## Creazioni personalizzate
Incisione e taglio laser su legno, plexiglass, metallo, pelle, vetro e tessuto; stampa UV a colori su oggetti; stampa 3D su misura e litofanie. Regali personalizzati, targhe, insegne, gadget e lavorazioni per aziende. Si parte anche da un disegno o da una foto: prima si approva la bozza.
- [Catalogo completo](${dom}/shop)
${coll.map(c => `- [${it(c.n)}](${dom}/collezioni/${c.slug})`).join('\n')}
- [Personalizza il tuo pezzo](${dom}/personalizza)
- [Stampa 3D su misura](${dom}/stampa-3d)
- [Lavorazioni per aziende](${dom}/business): [ristoranti](${dom}/business/ristoranti), [hotel](${dom}/business/hotel), [uffici e studi](${dom}/business/uffici-studi), [eventi aziendali](${dom}/business/eventi-aziendali)
- [Materiali che lavoriamo](${dom}/materiali) e [tecnologie](${dom}/tecnologie)
- [Portfolio dei lavori](${dom}/portfolio)
- [Richiedi un preventivo](${dom}/quote)

## Strumenti gratuiti
- [Generator Studio: generatori SVG per il laser e strumenti professionali](${dom}/generatori.html)
- [Litofania 3D dalla tua foto](${dom}/litofania.html)
- [Print & Cut](${dom}/print-cut.html) e [prova di incisione](${dom}/prova-incisione.html)

## Domande frequenti
- Fate demo delle macchine xTool? Sì, gratuite, a Palermo o online: si prenotano dal profilo host xTool o su WhatsApp.
- Fate assistenza xTool fuori dalla Sicilia? Sì: online in tutta Italia e in Europa; dal vivo a Palermo.
- Posso partire da un disegno o da una foto? Sì: prepariamo noi il file e mandiamo la bozza da approvare.
- Spedite? Sì, in tutta Italia.
- [Tutte le domande frequenti](${dom}/faq) · [Chi siamo](${dom}/about)

## In English
INGLY DESIGN is a laser engraving and cutting, UV printing and 3D printing studio in Palermo, Sicily (Italy), and an official xTool Squad Pro Hub: free xTool machine demos, training courses, material tests, setup, maintenance and support, in person in Palermo and online across Italy and Europe. Contact: WhatsApp ${tel}.

## Contatti
Telefono e WhatsApp ${tel} · ${cfg.email || 'inglydesign@gmail.com'} · ${dom}/quote
`;
}

const out = normalizzaLink(genera(), dom);
if (process.argv.includes('--verifica')) {
  const ora = existsSync('llms.txt') ? readFileSync('llms.txt', 'utf8') : '';
  if (ora !== out) { console.error('✖ llms.txt non allineato ai dati: esegui node scripts/llms-txt.mjs'); process.exit(1); }
  console.log('✔ llms.txt allineato');
} else {
  writeFileSync('llms.txt', out);
  console.log('✔ llms.txt');
}
