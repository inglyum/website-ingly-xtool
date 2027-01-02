/* Forniture: materiali e accessori consigliati, venduti dai negozi con link
   di affiliazione (Amazon.it, xTool). Richiesta del titolare, novembre 2026:
   «rivenderli come affiliato senza spedirli noi». Le regole verificate qui
   tengono l'account affiliato in regola e i clienti informati. */
import { readFileSync, existsSync } from 'node:fs';
import * as F from '../assets/js/forniture.js';
let ok = 0, ko = 0; const t = (n, c, x = '') => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n + (c || !x ? '' : ' → ' + x)); };
const content = JSON.parse(readFileSync('data/content.json', 'utf8'));
const D0 = F.dati(content);
/* le prove sulla selezione la guardano accesa; l'interruttore ha la sua sezione */
const D = { ...D0, attivo: true };
/* il titolare accende, spegne, aggiunge e toglie articoli dal pannello: i test
   seguono lo stato pubblicato, non ne impongono uno */
const Off = { ...D0, attivo: false }, cOff = { ...content, FORNITURE: { ...content.FORNITURE, attivo: false } }, accesa = content.FORNITURE.attivo === true;
const art = id => D.articoli.find(a => a.id === id);

console.log('\n=== LINK SICURI ===');
const neg = [{ id: 'amazon', nome: 'Amazon.it', domini: ['amazon.it'], parametro: 'tag', codice: 'inglydesign-21', ricerca: 'https://www.amazon.it/s?k={q}' },
  { id: 'xtool', nome: 'xTool', domini: ['xtool.com'], parametro: '', ricerca: '', affiliato: true }];
const X = { attivo: true, negozi: neg, categorie: [{ id: 'c' }], articoli: [] };
t('dalla ricerca nasce il link al negozio con il codice affiliato', F.link({ negozio: 'amazon', ricerca: 'compensato 3mm' }, X) === 'https://www.amazon.it/s?k=compensato+3mm&tag=inglydesign-21');
t('il link diretto riceve il codice', F.link({ negozio: 'amazon', url: 'https://www.amazon.it/dp/B0TEST' }, X) === 'https://www.amazon.it/dp/B0TEST?tag=inglydesign-21');
t('un codice già presente nel link non viene sovrascritto', /tag=altro-21$/.test(F.link({ negozio: 'amazon', url: 'https://www.amazon.it/dp/B0?tag=altro-21' }, X)));
t('i link verso domini estranei non escono', F.link({ negozio: 'amazon', url: 'https://amazon.it.truffa.com/dp/1' }, X) === '' && F.link({ negozio: 'amazon', url: 'https://www.amazon.com.evil.io/' }, X) === '');
t('solo https, niente javascript: né credenziali nel link', F.link({ negozio: 'amazon', url: 'http://www.amazon.it/dp/1' }, X) === '' && F.link({ negozio: 'amazon', url: 'javascript:alert(1)' }, X) === '' && F.link({ negozio: 'amazon', url: 'https://u:p@www.amazon.it/' }, X) === '');
t('un codice affiliato con caratteri strani viene ignorato', F.link({ negozio: 'amazon', ricerca: 'x' }, { ...X, negozi: [{ ...neg[0], codice: 'a"><script>' }] }) === 'https://www.amazon.it/s?k=x');
t('un negozio spento non produce link', F.link({ negozio: 'amazon', ricerca: 'x' }, { ...X, negozi: [{ ...neg[0], attivo: false }] }) === '');
t('evento statistico pulito', F.evento({ negozio: 'amazon', id: 'Compensato 3mm!' }) === 'fornitura-amazon-compensato3mm');

console.log('\n=== AVVISO DI AFFILIAZIONE ===');
const A = { ...X, articoli: [{ id: 'a', n: { it: 'A' }, cat: 'c', negozio: 'amazon', ricerca: 'x', stato: 'attivo' }] };
t('con il codice Amazon c\'è la frase richiesta dall\'accordo', /In qualità di Affiliato Amazon/.test(F.avviso(A, 'it')) && /As an Amazon Associate/.test(F.avviso(A, 'en')));
const senza = { ...A, negozi: [{ ...neg[0], codice: '' }] };
t('senza codice non si dichiara un\'affiliazione che non c\'è', !/Affiliato|commissione/.test(F.avviso(senza, 'it')) && /venduti e spediti dal negozio/.test(F.avviso(senza, 'it')));
t('nessun articolo, nessun avviso', F.avviso(X, 'it') === '');
const sch = F.scheda(A.articoli[0], A, { L: 'it' });
t('ogni scheda dice dove si compra, in una nuova scheda, come link sponsorizzato', /Vedi su Amazon\.it/.test(sch) && /rel="sponsored nofollow noopener"/.test(sch) && /target="_blank"/.test(sch));
t('«Lo usiamo in laboratorio» solo se spuntato', !/Lo usiamo/.test(sch) && /Lo usiamo in laboratorio/.test(F.scheda({ ...A.articoli[0], provato: true }, A, { L: 'it' })));
t('i testi dei dati sono messi in sicurezza', !/<b>x/.test(F.scheda({ ...A.articoli[0], n: { it: '<b>x</b>' } }, A, { L: 'it' })));

console.log('\n=== INCOLLA IL LINK: AMAZON, ALIEXPRESS, TEMU ===');
const V = { attivo: true, negozi: D0.negozi.map(n => n.id === 'amazon' ? { ...n, codice: 'inglydesign-21' } : n), categorie: [{ id: 'c' }], articoli: [] };
t('di serie ci sono Amazon, AliExpress, Temu e xTool', ['amazon', 'aliexpress', 'temu', 'xtool'].every(id => D0.negozi.some(n => n.id === id)));
const am = F.riconosci('https://www.amazon.it/Compensato-Pioppo-3mm/dp/B0ABCDEF12/ref=sr_1_1?keywords=x&tag=altro-21', V);
t('Amazon: negozio riconosciuto, indirizzo ripulito, nome proposto', am.ok && am.negozio === 'amazon' && am.url === 'https://www.amazon.it/dp/B0ABCDEF12' && am.nome === 'Compensato Pioppo 3mm' && am.affiliato, JSON.stringify(am));
t('Amazon: link corto delle app rifiutato con spiegazione', !F.riconosci('https://amzn.eu/d/abc123', V).ok && /link corto/.test(F.riconosci('https://amzn.eu/d/abc123', V).messaggio));
const ali = F.riconosci('https://s.click.aliexpress.com/e/_abc123', V), aliN = F.riconosci('https://it.aliexpress.com/item/100500123.html?spm=a2g0o&algo=1', V);
t('AliExpress: link del programma = commissione, link normale = no', ali.ok && ali.affiliato && aliN.ok && !aliN.affiliato && aliN.url === 'https://it.aliexpress.com/item/100500123.html');
const awin = d => 'https://www.awin1.com/cread.php?awinmid=1&awinaffid=2&ued=' + encodeURIComponent(d);
t('Temu via Awin: riconosciuto dalla destinazione', F.riconosci(awin('https://www.temu.com/it/x.html'), V).negozio === 'temu' && F.riconosci(awin('https://www.temu.com/it/x.html'), V).affiliato);
t('Awin verso un sito estraneo, senza destinazione o a catena: non esce', !F.riconosci(awin('https://evil.io/'), V).ok && !F.riconosci('https://www.awin1.com/cread.php?awinmid=1', V).ok && !F.riconosci(awin(awin('https://www.temu.com/')), V).ok);
t('Temu normale: affiliato solo se il titolare lo dichiara', !F.affiliato({ negozio: 'temu', url: 'https://www.temu.com/it/x.html' }, V) && F.affiliato({ negozio: 'temu', url: 'https://www.temu.com/it/x.html', affiliato: true }, V));
const molti = F.riconosciTutti('https://www.amazon.it/dp/B0ABCDEF12\nhttps://www.amazon.it/x-y-z-k/dp/B0ABCDEF12?th=1\nhttps://sconosciuto.it/a', V);
t('più link insieme: i doppi e gli sconosciuti sono segnalati', molti.length === 3 && molti[0].ok && !molti[1].ok && /Già presente/.test(molti[1].messaggio) && !molti[2].ok);
const pk = D0.articoli.find(a => a.id === 'portachiavi-legno-tondi-100');
t('Temu, link breve temu.to: esce così com\'è e conta come affiliato se dichiarato', !pk || (F.link(pk, D0) === 'https://temu.to/k/efdn7x0g3ng' && F.affiliato(pk, D0)));
t('temu.to riconosciuto, imitazioni no', F.riconosci('https://temu.to/k/abc', V).negozio === 'temu' && !F.riconosci('https://temu.to.evil.io/k/abc', V).ok);
t('bozza vecchia: Temu riceve temu.to', F.completaNegozi([{ id: 'temu', domini: ['temu.com'] }]).find(n => n.id === 'temu').domini.includes('temu.to'));
const vecchi = F.completaNegozi([{ id: 'amazon' }, { id: 'temu', attivo: false }]);
t('bozza vecchia: i negozi nuovi si aggiungono, uno spento resta spento', vecchi.length === 3 && vecchi.find(n => n.id === 'temu').attivo === false && vecchi.some(n => n.id === 'aliexpress') && F.completaNegozi(vecchi).length === 3);
const base = { id: 'q', n: { it: 'Q', en: 'Q' }, cat: 'c', stato: 'attivo' };
t('avviso di affiliazione presente anche solo con AliExpress o Temu', /link di affiliazione/.test(F.avviso({ ...V, articoli: [{ ...base, negozio: 'aliexpress', url: 'https://s.click.aliexpress.com/e/_a' }] }, 'it')));
t('un articolo «da completare» non si può pubblicare attivo', F.problemi({ ...V, articoli: [{ ...base, negozio: 'amazon', url: am.url, daCompletare: true }] }).some(p => p.grave));
t('codice di un altro nel link: avviso', F.problemi({ ...V, articoli: [{ ...base, negozio: 'amazon', url: am.url + '?tag=altro-21' }] }).some(p => /codice di un altro/.test(p.testo)));
t('foto: solo file del sito, mai foto dei negozi', F.foto({ img: 'img/a.webp' }) === 'img/a.webp' && !F.foto({ img: 'https://m.media-amazon.com/a.jpg' }) && !F.foto({ img: 'img/../a.webp' }));
const k = F.conteggi({ ...V, articoli: [{ ...base, negozio: 'amazon', url: am.url }, { ...base, id: 'r', negozio: 'temu', url: 'https://www.temu.com/it/x.html' }, { ...base, id: 's', stato: 'bozza', negozio: 'temu' }] });
t('riepilogo: con commissione, senza, bozze', k.conCommissione === 1 && k.senzaCommissione === 1 && k.bozze === 1);

console.log('\n=== SELEZIONE PUBBLICATA ===');
t('almeno 15 articoli visibili in almeno 4 categorie', F.articoli(D).length >= 15 && F.categorieVive(D).length >= 4, F.articoli(D).length + '/' + F.categorieVive(D).length);
t('nessun problema grave nei dati', !F.problemi(D).some(p => p.grave), F.problemi(D).filter(p => p.grave).map(p => p.testo).join(' | '));
t('ogni articolo visibile ha il nome in italiano', F.articoli(D).every(a => a.n && a.n.it));

console.log('\n=== INTERRUTTORE DELL\'ADMIN ===');
t('l\'interruttore è un sì/no e decide da solo la visibilità', typeof content.FORNITURE.attivo === 'boolean' && F.visibile(content) === accesa && !F.visibile(cOff));
t('spenta: nessun articolo, nessun avviso, nessun link', F.articoli(Off).length === 0 && F.avviso(Off, 'it') === '' && F.articoli(Off, { generatore: 'orecchini' }).length === 0);
t('accesa: tutto torna', F.visibile({ FORNITURE: { attivo: true } }) && F.articoli(D).length >= 15);
const navIA = await import('../assets/js/nav-ia.js');
t('voce di menu solo con la sezione accesa', !navIA.secondarieVive(cOff).some(v => v.id === 'forniture') && navIA.secondarieVive({ FORNITURE: { attivo: true } }).some(v => v.id === 'forniture'));
const vociMenu = (id, c) => navIA.pannello(id, { ...c, MACCHINE: { catalogo: [] } }, { base: '' }).colonne.flatMap(x => x.voci).filter(v => /forniture\/?$/.test(v.href)).length;
t('menu in alto: Forniture in Lab e Mondo xTool solo con la sezione accesa', ['xtool', 'mondo'].every(id => vociMenu(id, { ...content, FORNITURE: D }) === 1 && vociMenu(id, cOff) === 0));
t('sitemap e pagina statica seguono l\'interruttore', /\/forniture\/?<\/loc>/.test(readFileSync('sitemap.xml', 'utf8')) === accesa && /<meta name="robots" content="noindex, follow">/.test(readFileSync('forniture/index.html', 'utf8')) === !accesa);
t('nel sito spenta resta un messaggio e il link al catalogo, non una pagina vuota', /Questa sezione al momento non è disponibile/.test(readFileSync('assets/js/forniture-ui.js', 'utf8')) && /\[data-forn-link\]/.test(readFileSync('assets/js/forniture-ui.js', 'utf8')));
t('il piè di pagina ha la voce, nascosta finché la sezione è spenta', /<a href="forniture" data-nav="forniture" data-forn-link hidden>/.test(readFileSync('index.html', 'utf8')));
t('Google non indicizza la pagina spenta neanche nel sito', /page==='forniture'\)\{const F=\(window\.INGLY\|\|\{\}\)\.FORNITURE;if\(!\(F&&F\.attivo===true\)\)set\('meta\[name="robots"\]','content','noindex, follow'\)/.test(readFileSync('assets/js/seo.js', 'utf8')));
t('le due sitemap (script e Admin) seguono l\'interruttore', /FORNITURE\.attivo === true\)\)/.test(readFileSync('assets/js/sitemap-sito.js', 'utf8')) && /SM\.vociSitemap\(/.test(readFileSync('admin.html', 'utf8')) && /SM\.vociSitemap\(/.test(readFileSync('scripts/generate-sitemap.mjs', 'utf8')));
t('nessun prezzo scritto a mano (cambia ogni giorno sui negozi)', D.articoli.every(a => a.price === undefined && a.prezzo === undefined));
const matLab = JSON.parse(readFileSync('data/materiali.json', 'utf8')).materiali.map(m => m.id);
t('i materiali citati esistono nel Lab', D.articoli.every(a => (a.materiali || []).every(m => matLab.includes(m))));
const gens = content.GENERATORI.map(g => g.id);
t('i generatori citati esistono nello Studio', D.articoli.every(a => (a.generatori || []).every(g => gens.includes(g))));
t('ogni generatore del laboratorio ha almeno un materiale consigliato', ['puzzle', 'sottobicchiere', 'segnalibro', 'orecchini', 'rosetta', 'portachiavi', 'cake-topper', 'scatola-incastri'].every(g => F.articoli({ ...D, articoli: D.articoli.map(a => ({ ...a, stato: 'attivo' })) }, { generatore: g }).length)); // anche se il titolare ne tiene qualcuno in bozza
t('sicurezza: pelle solo conciata al vegetale, acrilico trasparente solo CO2', /conciata al cromo/.test(JSON.stringify(D.articoli)) && /solo con laser CO2/.test(JSON.stringify(D.articoli)));

console.log('\n=== CIRCUITO MACCHINA ↔ PRODOTTO ===');
const LAB = await import('../assets/js/lab.js');
const catMx = JSON.parse(readFileSync('data/macchine.json', 'utf8')).catalogo;
t('le macchine consigliate sono in vendita e portano alla pagina giusta', F.MACCHINE.every(m => { const x = catMx.find(y => y.id === m.id); return x && x.stato === 'pubblicato' && !x.fuoriProduzione && LAB.segmentoMacchina(x) === m.slug && existsSync('macchine/' + m.slug + '/index.html') && existsSync(m.img); }));
t('ogni articolo indica solo macchine esistenti, senza doppioni', D.articoli.every(a => (a.macchine || []).every(F.macchinaValida) && new Set(a.macchine || []).size === (a.macchine || []).length));
/* i link li scrive il titolare dal pannello: un doppione si segnala, non ferma il sito */
t('due articoli con lo stesso link vengono segnalati, senza bloccare', (() => { const x = { ...D.articoli.find(a => a.url), id: 'doppio' }; const p = F.problemi({ ...D, articoli: [...D.articoli, x] }).filter(q => /^doppio: stesso link/.test(q.testo)); return p.length === 1 && !p[0].grave; })());
t('ogni immagine indicata esiste nel sito', D.articoli.filter(a => a.img).every(a => F.foto(a) && existsSync(a.img)));
const mxDi = id => (art(id) || {}).macchine || [];
t('acrilico trasparente mai con il diodo (M2, F2)', ['acrilico-colato-3mm', 'targhe-acrilico-esagonali-6'].every(id => !mxDi(id).some(m => ['m2', 'f2', 'f2-ultra'].includes(m))));
t('acciaio nudo mai con la sola CO₂', !mxDi('dischi-inox-25mm-50').some(m => ['p3', 'x1'].includes(m)));
t('similpelle: la scheda avvisa sempre del PVC', ['portachiavi-similpelle-tondi-rettangolari-50', 'portachiavi-cuore-multicolore', 'portachiavi-pu-rettangolari-30'].every(id => !art(id) || /PVC/.test(art(id).consiglio.it)));
t('«Link affiliato» scritto accanto a ogni pulsante con commissione, e solo lì', D.articoli.every(a => /Link affiliato:/.test(F.scheda(a, D, { L: 'it', compatta: true })) === F.affiliato(a, D)));
t('sublimazione: pressa, non laser', mxDi('portachiavi-sublimazione-tondi-100').every(m => m === 'wonderpress'));
t('le tavolette da 30 cm non vanno sulla F2 da 115 mm', !mxDi('tavolette-legno-corda-18').includes('f2'));
t('filtro per macchina e conteggi coerenti', F.macchineVive(D).every(m => m.conta === F.articoli(D, { macchina: m.id }).length) && F.macchineVive(D).length > 0 && F.macchineVive(Off).length === 0);
t('nella pagina di una macchina: articoli suoi e di categorie diverse', F.perMacchina(D, 'p3').length === 4 && new Set(F.perMacchina(D, 'p3').map(a => a.cat)).size > 1 && F.perMacchina(Off, 'p3').length === 0);
const pr70 = { ...D.articoli[0], macchine: ['p3', 'x1'] };
const sm = F.scheda(pr70, D, { L: 'it', base: '/x' });
t('la scheda porta alla macchina ideale e alle alternative', /Macchina ideale/.test(sm) && /href="\/x\/macchine\/xtool-p3\/">xTool P3/.test(sm) && /Va bene anche/.test(sm) && !/Macchina ideale/.test(F.scheda({ ...pr70, macchine: [] }, D, { L: 'it' })));
t('pagine statiche delle macchine: forniture solo a sezione accesa', F.MACCHINE.every(m => /Cosa lavorare con la xTool/.test(readFileSync('macchine/' + m.slug + '/index.html', 'utf8')) === (F.perMacchina(D0, m.id).length > 0)));

console.log('\n=== SITO ===');
const html = readFileSync('index.html', 'utf8');
t('la pagina /forniture esiste nel sito', /id="page-forniture"/.test(html) && /id="fornGrid"/.test(html) && /id="fornAvviso"/.test(html));
t('è una rotta vera e sta nel menu secondario', /id: 'forniture',\s+percorso: 'forniture',\s+menu: 'secondaria'/.test(readFileSync('assets/js/rotte.js', 'utf8')) && /id: 'forniture', rotta: 'forniture'/.test(readFileSync('assets/js/nav-ia.js', 'utf8')));
t('la pagina statica esiste sempre (nessun 404 quando si riaccende)', existsSync('forniture/index.html'));
const css2 = readFileSync('assets/css/restyle-2026.css', 'utf8');
t('effetti come il catalogo: comparsa a scorrimento e riga laser al passaggio (rispetta «meno movimento»)', /reveal: true/.test(readFileSync('assets/js/forniture-ui.js', 'utf8')) && /prefers-reduced-motion:no-preference\)\{\s*:root\[data-mode\]\[data-mode\] \.forn-tinta::after/.test(css2));
t('struttura: tre passi, conteggio per gruppo, chiusura con preventivo', /id="fornPassi"/.test(readFileSync('index.html', 'utf8')) && /id="fornChiusura"/.test(readFileSync('index.html', 'utf8')) && /\.forn-chiudi\{/.test(css2) && /forn-conta/.test(readFileSync('assets/js/forniture-ui.js', 'utf8')));
const main = readFileSync('assets/js/main.js', 'utf8');
t('disegnata all\'avvio e nelle schede dei materiali («Dove comprarlo»)', /\['forniture',\(\)=>FORNUI\.renderForniture\(L\)\]/.test(main) && (main.match(/FORNUI\.renderPerMateriale/g) || []).length === 2);
t('i clic verso i negozi si contano nelle statistiche', /el\.dataset\.forn\) evento\(el\.dataset\.forn\)/.test(readFileSync('assets/js/statistiche.js', 'utf8')));
t('il Generator Studio consiglia i materiali del generatore aperto', /import\('\.\/assets\/js\/forniture\.js'\)/.test(readFileSync('generatori.html', 'utf8')) && /id="genForn"/.test(readFileSync('generatori.html', 'utf8')));
const css = readFileSync('assets/css/restyle-2026.css', 'utf8');
t('schede nello stile del sito, con le venature incise via mask', /\.forn-card\{/.test(css) && /\.forn-tinta::before\{[^}]*mask:url\('\.\.\/patterns\/venature\.svg'\)/.test(css));

console.log('\n=== ADMIN ===');
const admin = readFileSync('admin.html', 'utf8');
t('voce «Forniture (affiliati)» nel menu', /\['forn','🧺','Forniture \(affiliati\)'\]/.test(admin) && /forn:renderForn/.test(admin));
t('codice affiliato e articoli modificabili', /data-forn-cod=/.test(admin) && /function editForn\(/.test(admin) && /id="fa_prova"/.test(admin));
t('un link sbagliato blocca la pubblicazione', /FORN_MOD\.problemi\(FORN_MOD\.dati\(\{FORNITURE:S\.C\.FORNITURE\}\)\)\.forEach\(x=>\(x\.grave\?err:warn\)/.test(admin));
t('se il sito pubblicato non ha forniture si parte dalla selezione di serie', /FORN_SEME/.test(admin));
t('incolla link, categorie e nuovi negozi dal pannello', /id="fornIncolla"/.test(admin) && /id="fornCatNew"/.test(admin) && /id="fornNegNew"/.test(admin) && /riconosciTutti\(/.test(admin));
t('macchina ideale e alternative si scelgono dal pannello', /id="fa_mx"/.test(admin) && /scelte\('fa_mxs'/.test(admin) && /v\.macchine=/.test(admin));
t('interruttore «Mostra la sezione Forniture sul sito»', /id="fornAttivo"/.test(admin) && /F\.attivo=sw\.checked/.test(admin));

const G = { id: 'g', n: { it: 'G' }, cat: 'c', negozio: 'amazon', ricerca: 'x', stato: 'attivo', img: 'img/a.webp', gallery: ['img/b.webp', 'img/a.webp', '../no.webp'], altFoto: { 'img/b.webp': { it: 'Retro "b"' } } };
const sG = F.scheda(G, A, { L: 'it' });
t('più foto: principale per prima, senza doppioni né percorsi strani', F.fotoTutte(G).join() === 'img/a.webp,img/b.webp' && (sG.match(/data-action="forn-foto"/g) || []).length === 2);
{
  const cssF = readFileSync('assets/css/restyle-2026.css', 'utf8');
  t('foto intere in un riquadro quadrato, niente tagli', /\.forn-foto\{[^}]*aspect-ratio:1\/1/.test(cssF) && /\.forn-foto img\{[^}]*object-fit:contain/.test(cssF));
  t('le altre foto sono miniature visibili, senza scorrimento', /class="forn-mini"/.test(sG) && !/\.forn-(foto|mini)[^{]*\{[^}]*overflow-x/.test(cssF) && !/scorri →|swipe/.test(sG));
  t('la foto grande si apre nello zoom', /data-action="forn-zoom"/.test(sG) && /'forn-zoom':/.test(readFileSync('assets/js/main.js', 'utf8')));
  t('versioni leggere solo se esistono', !/srcset="img/.test(sG) && /srcset="img\/a-400\.webp 400w, img\/a\.webp 1600w"/.test(F.scheda(G, A, { L: 'it', mv: { 'img/a.webp': [400] } })));
}
t('ogni foto ha la sua descrizione, messa in sicurezza', /alt="Retro &quot;b&quot;"/.test(sG) && /alt="G"/.test(sG));
t('scheda compatta: una foto sola', (F.scheda(G, A, { L: 'it', compatta: true }).match(/<img /g) || []).length === 1);
t('una foto fuori da img/ blocca la pubblicazione', F.problemi({ ...A, articoli: [G] }).some(x => x.grave && /foto/.test(x.testo)));
t('pannello: griglia con le foto, filtri, selezione multipla', /function fornCarta\(/.test(admin) && /imgPreviewSrc\(foto\[0\]\)/.test(admin) && /id="fornFCat"/.test(admin) && /id="fornFNeg"/.test(admin) && /data-fa-sel/.test(admin));
t('pannello: foto caricate, ritagliate, riordinate e tolte', ['fa_su', 'fa_lib', 'data-ffcrop', 'data-ffmv', 'data-ffx', 'data-ffmain'].every(k => admin.includes(k)));
t('pannello: l\'anteprima usa la stessa scheda e lo stesso CSS del sito', /FORN_MOD\.scheda\(/.test(admin) && /srcdoc=.*ingly\.min\.css/.test(admin));
t('le foto della gallery contano come usate nella Media Library', /\[a\.img,\.\.\.\(Array\.isArray\(a\.gallery\)/.test(admin));

console.log(`\n=========== FORNITURE: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
