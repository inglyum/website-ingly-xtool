/* llms.txt — la scheda per i motori di ricerca AI (ChatGPT, Perplexity,
   Gemini, Claude, Copilot), generata dai dati del sito.
   Un solo generatore per la build (scripts/llms-txt.mjs) e per l'Admin, che a
   ogni «Pubblica» la riscrive insieme ai dati: così non resta mai indietro
   (2026-11-30). */
import { dominio, conBarra, normalizzaLink } from './indirizzo-vero.js';
import { segmentoMacchina } from './indirizzo-prodotto.js';

/**
 * @param {object} d
 * @param {object} d.cfg        config.json
 * @param {object} d.mac        macchine.json
 * @param {object} d.cor        corsi.json
 * @param {object} d.collezioniJson collezioni.json
 * @param {object} d.REC        recensioni-xtool.json (può mancare)
 * @param {string} d.sitemap    sitemap.xml già generata: si citano solo pagine vere
 */
export function generaLlms({ cfg, mac, cor, collezioniJson, REC = {}, sitemap = '' }) {
  const collezioni = ((collezioniJson && collezioniJson.collezioni) || []).filter(c => c.stato === 'pubblicata');
  const mappa = sitemap;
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

  const testo = `# INGLY DESIGN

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
${inLab.map(m => `- [${it(m.n)}](${dom}/macchine/${segmentoMacchina(m)}): ${it(m.ruolo)}`).join('\n')}

Servizi xTool: demo gratuita prima dell'acquisto, consigli sulla scelta del modello, test sui materiali, corsi pratici, installazione e messa in servizio, manutenzione e riparazione. Garanzia, xToolCare e ricambi originali restano sui canali ufficiali xTool.
- [Mondo xTool: macchine, demo, corsi, assistenza, recensioni](${dom}/xtool/)
- [Assistenza xTool a Palermo, in Italia e in Europa](${dom}/assistenza-xtool-palermo/)
- [Prenota una demo gratuita](${dom}/demo)
- [Tutte le macchine xTool e confronti](${dom}/macchine)
- [Quale xTool scegliere: guida e confronto di tutte le macchine xTool per lavoro (CO₂, diodo, fibra, MOPA, UV, stampa UV, plotter), tabella, confronti M2 o X1, X1 o P3, F2 o F2 Ultra, domande frequenti](${dom}/quale-xtool-scegliere/)
- [Manutenzione xTool e problemi comuni: ogni quanto pulire lenti e specchi di X1, P3, M2, F2 Ultra e F2 Ultra UV (e delle P2S e S1 già in uso), con cosa, raffreddamento ad acqua, surriscaldamento, tagli incompleti, laser che non emette, con 26 fonti ufficiali xTool Support Center](${dom}/manutenzione-xtool/)

## Guida xTool O1 Omni (Omni O1): le 3 versioni a confronto
La xTool O1 Omni è una stampante UV desktop (non un laser) con piano A3+ da 330 × 420 mm e risoluzione 720 × 1440 dpi, venduta in tre versioni. Single UV: 1 testina UV, oggetti e superfici rigide. Dual-Head UV: 2 testine UV, più produttività, inchiostri fluorescenti rosso/giallo e bianco flessibile per pelle e tela, niente abbigliamento. UV + DT Fabric: testina UV + testina tessile, l'unica con tutte e quattro le tecnologie (UV, UV DTF, DTG, DTF). Le versioni UV non si possono aggiornare a Fabric in seguito. Tutte: rilievo 3D fino a 7 mm dichiarati, vernice lucida e opaca, Smart Cycle 2.0, Vacation Mode fino a 2 settimane, xTool Studio. La O1 Omni è in laboratorio da INGLY DESIGN a Palermo: demo gratuite dal vivo o online.
- [Guida xTool O1 Omni: differenze tra Single UV, Dual-Head UV e UV + DT Fabric, quale scegliere](${dom}/xtool-o1-omni/)
- [Guida INGLY DESIGN sulla xTool O1 Omni, 8 pagine, da sfogliare online](${dom}/xtool-o1-omni/)
- [Guida INGLY DESIGN alla manutenzione della xTool O1 Omni e allo SmartCycle 2.0: prima stampa, Sleep e Vacation Mode, ambiente 20–30 °C e 50–80% di umidità, inchiostri solo xTool, calendario, difetti, con fonti ufficiali xTool](${dom}/xtool-o1-omni/manutenzione/)
- [INGLY UV Test Kit: 7 file di prova gratuiti per stampante UV (controllo ugelli, generale, colore, dettaglio, bianco, vernice, registro), livelli colore/bianco/vernice a 600 dpi, ZIP](${dom}/download/ingly-uv-test-kit-stampante-uv.zip)

## Corsi xTool
${corsi.map(c => `- [${it(c.n)}](${dom}/academy/${c.id}): ${it(c.sommario)}`).join('\n')}
- [Tutti i corsi](${dom}/academy)

## Creazioni personalizzate
Incisione e taglio laser su legno, plexiglass, metallo, pelle, vetro e tessuto; stampa UV a colori su oggetti; stampa 3D su misura e litofanie. Regali personalizzati, targhe, insegne, gadget e lavorazioni per aziende. Si parte anche da un disegno o da una foto: prima si approva la bozza.
- [Catalogo completo](${dom}/shop)
${coll.map(c => `- [${it(c.n)}](${dom}/collezioni/${c.slug})`).join('\n')}
- [Personalizza il tuo pezzo](${dom}/personalizza)
- [Cover personalizzate con la tua foto, stampa UV per iPhone e Samsung](${dom}/prova-cover.html): scegli il modello, carica la foto, vedi l'anteprima e chiedi il preventivo
- [Stampa 3D su misura](${dom}/stampa-3d)
- [Lavorazioni per aziende](${dom}/business): [ristoranti](${dom}/business/ristoranti), [hotel](${dom}/business/hotel), [uffici e studi](${dom}/business/uffici-studi), [eventi aziendali](${dom}/business/eventi-aziendali)
- [Materiali che lavoriamo](${dom}/materiali) e [tecnologie](${dom}/tecnologie)
- [Portfolio dei lavori](${dom}/portfolio)
- [Richiedi un preventivo](${dom}/quote)

## Strumenti gratuiti
- [Generator Studio: generatori SVG per il laser e strumenti professionali](${dom}/generatori.html)
- [Litofania 3D dalla tua foto](${dom}/litofania.html)
- [Print & Cut](${dom}/print-cut.html) e [prova di incisione](${dom}/prova-incisione.html)
- [Prova la tua cover: anteprima della cover stampata UV per iPhone e Samsung](${dom}/prova-cover.html)

## Domande frequenti
- Fate demo delle macchine xTool? Sì, gratuite, a Palermo o online: si prenotano dal profilo host xTool o su WhatsApp.
- Fate assistenza xTool fuori dalla Sicilia? Sì: online in tutta Italia e in Europa; dal vivo a Palermo.
- Posso partire da un disegno o da una foto? Sì: prepariamo noi il file e mandiamo la bozza da approvare.
- Spedite? Sì, in tutta Italia.
- [Tutte le domande frequenti](${dom}/faq) · [Chi siamo](${dom}/about)

## In English
INGLY DESIGN is a laser engraving and cutting, UV printing and 3D printing studio in Palermo, Sicily (Italy), and an official xTool Squad Pro Hub: free xTool machine demos, training courses, material tests, setup, maintenance and support, in person in Palermo and online across Italy and Europe. Contact: WhatsApp ${tel}.
xTool O1 Omni editions compared (Single UV, Dual-Head UV, UV + DT Fabric) with the full guide readable online and free UV printer test files: ${dom}/xtool-o1-omni/

## Contatti
Telefono e WhatsApp ${tel} · ${cfg.email || 'inglydesign@gmail.com'} · ${dom}/quote
`;
  return normalizzaLink(testo, dom);
}
