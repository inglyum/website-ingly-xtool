/* Forniture → «Aggiungi dal link»: lettura delle pagine, testi, estensione, pannello. */
import { JSDOM } from 'jsdom';
import { readFileSync } from 'fs';
import { execFileSync } from 'child_process';
import * as E from '../assets/js/admin/forn-estrai.js';
import * as F from '../assets/js/forniture.js';
let ok = 0, no = 0;
const t = (n, c) => { c ? ok++ : no++; console.log((c ? '  ✔ ' : '  ✘ ') + n); };
const D = JSON.parse(readFileSync('data/content.json', 'utf8')).FORNITURE;
const admin = readFileSync('admin.html', 'utf8');
const leggi = (html, url) => E.estrai(new JSDOM(html, { url }).window.document, url);

console.log('\n=== LETTURA DELLE PAGINE ===');
const am = leggi('<html lang="it"><h1><span id="productTitle"> Sottobicchieri in Ardesia 10 x 10 cm, 12 Pezzi </span></h1><div id="feature-bullets"><ul><li><span class="a-list-item">Ardesia naturale</span></li></ul></div><img id="landingImage" data-old-hires="https://m.media-amazon.com/images/I/abc._AC_SL1500_.jpg"><script>var d={"colorImages":{"initial":[{"hiRes":"https://m.media-amazon.com/images/I/abc._AC_SL1500_.jpg"},{"hiRes":"https://m.media-amazon.com/images/I/def._AC_SL1500_.jpg"}]}}</script>', 'https://www.amazon.it/Sotto/dp/B0ABCDEF12/ref=x?tag=altro-21');
t('Amazon: titolo, punti, due foto grandi, indirizzo pulito senza codici altrui', am.ok && am.titolo === 'Sottobicchieri in Ardesia 10 x 10 cm, 12 Pezzi' && am.punti[0] === 'Ardesia naturale' && am.immagini.join() === 'https://m.media-amazon.com/images/I/abc.jpg,https://m.media-amazon.com/images/I/def.jpg' && am.url === 'https://www.amazon.it/dp/B0ABCDEF12');
const te = leggi('<html lang="it"><head><title>30 pezzi portachiavi in legno rettangolare - Temu Italy</title><meta property="og:title" content="30 pezzi portachiavi in legno   rettangolare - Temu Italy"></head><body><img src="https://img.kwcdn.com/product/fancy/a.jpg?imageView2/2/w/800"><a href="/it/altro-g-77.html"><img src="https://img.kwcdn.com/product/fancy/consigliato.jpg"></a></body></html>', 'https://www.temu.com/it/goods.html?goods_id=606610122497639&_x_ads=1');
t('Temu: nome senza coda, foto grande, niente foto degli articoli consigliati', te.ok && te.titolo === '30 pezzi portachiavi in legno rettangolare' && te.immagini.join() === 'https://img.kwcdn.com/product/fancy/a.jpg' && te.url === 'https://www.temu.com/it/goods.html?goods_id=606610122497639');
const pr = leggi('<html lang="it"><head><title>Temu | Explore the Latest Clothing</title></head><body><div class="goodsDetailPage-a"><div class="productRow-b"><div class="mainImg-c"><div style="background-image:url(https://img.kwcdn.com/product/fancy/a.jpg?imageView2/2/w/400)"></div></div><div class="thumb-d"><div style="background-image:url(&quot;https://img.kwcdn.com/product/fancy/b.jpg?x=1&quot;)"></div></div><h3 aria-label="30 pezzi portachiavi in legno, Apri in una nuova scheda."><span class="text-e">30 pezzi portachiavi in legno</span></h3></div></div><div style="background-image:url(https://img.kwcdn.com/product/fancy/consigliato.jpg)"></div></body></html>', 'https://www.temu.com/it/kuiper/uk1.html?goods_id=606610122497639&_x_ads_channel=kol_affiliate');
t('Temu, pagina del link affiliato: nome e foto del prodotto senza accesso, niente consigliati', pr.ok && pr.titolo === '30 pezzi portachiavi in legno' && pr.immagini.map(x => x.slice(-5)).join() === 'a.jpg,b.jpg' && /goods_id=606610122497639$/.test(pr.url));
t('Temu, articolo esaurito riconosciuto', leggi('<title>Temu</title><div class="goodsDetailPage-a"><div class="productRow-b"><div class="title-c">Questo articolo è esaurito</div></div></div>', 'https://www.temu.com/kuiper/uk1.html?goods_id=1').finito === true);
const al = leggi('<html lang="it"><body><h1 data-pl="product-title">50 pezzi portachiavi in acrilico 5 cm</h1><div class="slider--img"><img src="https://ae01.alicdn.com/kf/S1.jpg_220x220q75.jpg_.avif"></div></body></html>', 'https://it.aliexpress.com/item/100500.html?spm=1');
t('AliExpress: titolo, foto grande, indirizzo pulito', al.ok && al.immagini[0] === 'https://ae01.alicdn.com/kf/S1.jpg' && al.url === 'https://it.aliexpress.com/item/100500.html');
t('controllo anti-robot riconosciuto', leggi('<title>Amazon.it</title><form action="/errors/validateCaptcha"></form>', 'https://www.amazon.it/dp/B0ABCDEF12').blocco === true);
t('articolo fuori produzione riconosciuto', leggi('<title>This item was discontinued - Temu</title>', 'https://www.temu.com/it/goods.html?goods_id=1').finito === true);
t('la home di un negozio non è un prodotto', !leggi('<title>Temu | Explore the Latest Clothing</title>', 'https://www.temu.com/it/').ok);
t('un sito qualsiasi non passa', !leggi('<title>x</title><h1>x</h1>', 'https://esempio.it/products/x').ok);
t('xTool: indirizzo dei dati solo per i prodotti del suo negozio', E.indirizzoShopify('https://www.xtool.com/products/abc-1?variant=2') === 'https://www.xtool.com/products/abc-1.json' && !E.indirizzoShopify('https://xtool.com.evil.it/products/a') && !E.indirizzoShopify('https://www.xtool.com/collections/a'));
const sh = E.daShopify({ product: { title: 'Basswood Plywood Sheets 3mm (6pcs)', body_html: '<ul><li><b>Flat</b> &amp; clean</li></ul><script>x</script>', product_type: 'Materials', options: [{ name: 'Title', values: ['x'] }], images: [{ src: 'https://cdn.shopify.com/a.png' }] } }, 'https://www.xtool.com/products/a');
t('xTool: testo pulito e foto', sh.ok && sh.punti[0] === 'Flat & clean' && sh.immagini.length === 1);

console.log('\n=== DATI NON FIDATI ===');
t('foto solo dai server dei negozi, in https', E.fotoAmmessa('https://img.kwcdn.com/a.jpg') && !E.fotoAmmessa('http://img.kwcdn.com/a.jpg') && !E.fotoAmmessa('https://kwcdn.com.evil.it/a.jpg') && !E.fotoAmmessa('javascript:alert(1)'));
const sp = E.controlla({ ok: true, negozio: 'temu', url: 'javascript:alert(1)', titolo: '<img src=x onerror=alert(1)>Ciao', immagini: ['https://evil.it/a.jpg', 7], punti: 'x', scheda: [['a']] });
t('indirizzo pericoloso, tag e foto estranee scartati', sp && !sp.ok && sp.url === '' && sp.titolo === 'Ciao' && !sp.immagini.length && !sp.punti.length);
t('negozio sconosciuto e valori strani rifiutati', E.controlla(null) === null && E.controlla([]) === null && E.controlla({ ok: true, negozio: '__proto__', url: 'https://a.it', titolo: 'x' }).ok === false);
const giro = E.daIndirizzo('#importa=' + encodeURIComponent(JSON.stringify(am)));
t('pulsante → pannello: i dati arrivano interi', giro && giro.ok && giro.titolo === am.titolo && E.daIndirizzo('#importa=%') === null && E.daIndirizzo('#/home') === null);

console.log('\n=== TESTI ===');
const a = E.componi(am, D);
t('nome nostro in due lingue, non il titolo del negozio', a.n.it === 'Sottobicchieri in ardesia, 12 pezzi' && a.n.en === 'Slate coasters, 12 pcs' && a.sicuro);
t('categoria, materiale e macchine esistono davvero', a.cat === 'tavola' && a.materiali[0] === 'ardesia' && a.macchine.every(F.macchinaValida) && D.categorie.some(c => c.id === a.cat));
t('misure e pezzi solo se scritti', /10 × 10 cm/.test(a.desc.it) && E.fatti('Portachiavi in legno').pezzi === 0 && E.fatti('Portachiavi in legno').misura.it === '' && E.fatti('Magneti 10,5 mm').misura.it === '10,5 mm');
t('Temu e AliExpress ricordano le spese di importazione', /importazione/.test(E.componi(te, D).desc.it) && !/importazione/.test(a.desc.it));
t('più formati di confezione: li scrive tutti', E.componi({ titolo: 'Dofiki 24/48 sottobicchieri in ardesia', negozio: 'temu', lingua: 'it' }, D).n.it === 'Sottobicchieri in ardesia, 24 o 48 pezzi' && E.componi({ titolo: '23/49/99 pz Portachiavi in Legno', negozio: 'temu', lingua: 'it' }, D).n.en === 'Wooden keychain blanks, 23, 49 or 99 pcs');
const ig = E.componi({ titolo: 'Oggetto misterioso', negozio: 'temu', lingua: 'it', punti: [], scheda: [] }, D);
t('tipo sconosciuto: niente descrizione inventata, resta da completare', !ig.sicuro && ig.desc.it === '' && !ig.macchine.length);
t('un prodotto in inglese non riconosciuto resta da tradurre', E.componi({ titolo: '3D Thick Heat Transfer Vinyl Roll', negozio: 'xtool', lingua: 'en', punti: [], scheda: [] }, D).sicuro === false);
t('similpelle: avviso PVC', /PVC/.test(E.componi({ titolo: 'Portachiavi in similpelle 30 pezzi', negozio: 'temu', lingua: 'it' }, D).consiglio.it));
t('risposta AI letta e ripulita, o scartata', E.rispostaAI('```{"nome_it":"<b>A</b>","nome_en":"B"}```').n.it === 'A' && E.rispostaAI('niente') === null && E.rispostaAI('{"nome_en":"B"}') === null);

console.log('\n=== SITO ===');
const art = x => ({ id: 'x', n: { it: 'X', en: 'X' }, cat: 'tavola', negozio: 'xtool', url: 'https://www.xtool.com/products/a', stato: 'attivo', ...x }), A = { ...D, attivo: true };
t('le foto viste nel negozio non escono sul sito', !/kwcdn|<img/.test(F.scheda(art({ rif: ['https://img.kwcdn.com/a.jpg'] }), A)));
t('video: YouTube, TikTok e file nostri; altro no', /nocookie\.com\/embed\/dQw4w9WgXcQ/.test(F.videoDi({ video: 'https://youtu.be/dQw4w9WgXcQ' }).src) && F.videoDi({ video: 'https://www.tiktok.com/@a/video/12' }).alto && F.videoDi({ video: 'assets/videos/a.mp4' }).tipo === 'file' && !F.videoDi({ video: 'https://evil.it/a.mp4' }) && !F.videoDi({ video: 'javascript:1' }));
t('il video sta chiuso finché il cliente non lo apre', /<details class="forn-video"><summary>Guarda il video/.test(F.scheda(art({ video: 'https://youtu.be/dQw4w9WgXcQ' }), A)) && !/forn-video/.test(F.scheda(art({ video: 'https://youtu.be/dQw4w9WgXcQ' }), A, { compatta: true })));
t('un video non valido blocca la pubblicazione', F.problemi({ ...A, articoli: [art({ video: 'https://evil.it/a.mp4' })] }).some(p => p.grave && /video/.test(p.testo)));
t('con foto del venditore l\'avviso lo dice', /foto del venditore/.test(F.avviso({ ...A, articoli: [art({ affiliato: true, img: 'img/a.webp', fotoNegozio: ['img/a.webp'] })] })));
/* accendere la sezione e dare il permesso alle foto sono scelte del titolare dal pannello: qui si controlla solo che siano esplicite */
t('sezione e permesso foto sono scelte esplicite (vero/falso)', typeof D.attivo === 'boolean' && D.negozi.every(n => n.fotoOk === undefined || typeof n.fotoOk === 'boolean'));

t('ogni articolo Temu ha le foto del negozio per il pannello, solo da server ammessi', D.articoli.filter(x => x.negozio === 'temu' && !x.daCompletare && x.stato === 'attivo').every(x => (x.rif || []).every(E.fotoAmmessa)) && D.articoli.filter(x => (x.rif || []).length).length >= 1);
t('foto in blocco: chiede il permesso, non tocca chi ha già foto vere', /async function fornFotoTutte/.test(admin) && /titolo:'Permesso per le foto',si:'Ho il permesso'/.test(admin) && /every\(p=>fornDisegno\(a,p\)\)/.test(admin));

console.log('\n=== ESTENSIONE E PANNELLO ===');
const m = JSON.parse(readFileSync('tools/estensione-lettore/manifest.json', 'utf8')), sf = readFileSync('tools/estensione-lettore/sfondo.js', 'utf8');
t('permessi minimi: solo i negozi, le loro foto e il pannello', m.permissions.join() === 'scripting' && !m.host_permissions.some(h => /<all|^\*|\/\/\*\//.test(h)) && m.content_scripts[0].matches.every(x => /inglydesign\.it\/admin/.test(x)));
t('pannello ed estensione hanno la stessa versione', admin.includes("const FORN_LETTORE='" + m.version + "'"));
t('link corto Amazon: accettato solo con il lettore', F.riconosci('https://amzn.eu/d/abc', D, { lettore: true }).ok && !F.riconosci('https://amzn.eu/d/abc', D).ok && !F.link({ negozio: 'amazon', url: 'https://amzn.eu/d/abc' }, D));
t('risponde solo al pannello', /inglydesign\\\.it\\\/admin/.test(sf) && /fotoAmmessa\(url\)/.test(sf) && /ammesso\(url\)/.test(sf));
let z = ''; try { z = execFileSync('node', ['scripts/estensione-forniture.mjs', '--verifica']).toString(); } catch (e) { z = ''; }
t('lo zip da scaricare è aggiornato', /aggiornata/.test(z));
t('la lettura è autonoma: funziona copiata come testo', (() => { const d = new JSDOM('<h1 id="productTitle">Penna</h1>', { url: 'https://www.amazon.it/dp/B0ABCDEF12' }).window; return new Function('document', 'location', 'return (' + E.estrai.toString() + ')()')(d.document, d.location).titolo === 'Penna'; })());
t('nessun commento // nella parte che diventa pulsante', !/(^|[^:'"\\])\/\/ /m.test(E.estrai.toString()));
t('pannello: link, coda, riquadri, lettore e pulsante', ['id="fornAggiungi"', 'id="fornCoda"', 'id="fornRiquadri"', 'id="fornLettore"', 'id="fornPulsante"', 'download/ingly-lettore-forniture.zip'].every(k => admin.includes(k)));
t('pannello: scrive solo nei campi vuoti e chiede il permesso per le foto', /if\(!a\[k\]\[L\]/.test(admin) && /neg\.fotoOk===true/.test(admin) && /Permesso per le foto/.test(admin));

console.log(`\n=========== FORNITURE DAL LINK: ${ok} passati, ${no} falliti ===========`);
process.exit(no ? 1 : 0);
