/* Vendita diretta: il cliente paga su Shopify, spedisce un fornitore.
   Richiesta del titolare, dicembre 2026. Qui si garantisce che: oggi è
   spenta; accesa, il pulsante esce solo se tutto è in regola; costi e
   fornitori non finiscono mai nei file pubblici; un prodotto di un partner
   non viene spacciato per fatto da noi. */
import { readFileSync } from 'node:fs';
import * as V from '../assets/js/vendita-diretta.js';
import * as UI from '../assets/js/admin/vendita-ui.js';
import * as CM from '../assets/js/commerce.js';
import { perProdotto } from '../assets/js/faq-engine.js';
import { corpoProdotto } from '../assets/js/prerender-engine.js';
let ok = 0, ko = 0; const t = (n, c, x = '') => { c ? ok++ : ko++; console.log((c ? '  ✔ ' : '  ✘ ') + n + (c || !x ? '' : ' → ' + x)); };
const leggi = f => readFileSync(f, 'utf8');
const config = JSON.parse(leggi('data/config.json')), P = JSON.parse(leggi('data/products.json'));

console.log('\n=== OGGI ===');
t('di serie è spenta', config.checkout.shopify.attivo === false || V.problemi(config, P).every(x => !x.grave));
t('spenta: nessun prodotto acquistabile', config.checkout.shopify.attivo === true || P.every(p => !V.vendibile(config, p)));
t('nessun problema grave nei dati', !V.problemi(config, P).some(x => x.grave));

console.log('\n=== CONDIZIONI ===');
const piva = '12345678903';
t('P.IVA: cifra di controllo verificata', V.pivaValida(piva) && V.pivaValida('IT ' + piva) && !V.pivaValida('12345678901') && !V.pivaValida('00000000000') && !V.pivaValida(''));
t('dominio: solo Shopify o un nostro sottodominio', V.dominioValido('ingly.myshopify.com') && V.dominioValido('negozio.inglydesign.it') && !['inglydesign.it', 'www.inglydesign.it', 'evil.it', 'ingly.myshopify.com.evil.it', 'a.b.myshopify.com', 'x/y.myshopify.com'].some(V.dominioValido));
t('variante: da numero, link pubblico o link dell\'amministrazione', V.estraiVariante('44556677889900') === '44556677889900' && V.estraiVariante('https://x.myshopify.com/products/a?variant=44556677889900') === '44556677889900' && V.estraiVariante('https://admin.shopify.com/store/x/products/1234567/variants/44556677889900') === '44556677889900' && V.estraiVariante('https://admin.shopify.com/store/x/products/1234567') === '');
const p1 = { id: 1, n: { it: 'Lampada' }, price: 29.9, partner: { min: 10, max: 20 } }, p2 = { id: 2, n: { it: 'Targa' }, price: 15, personalizzabile: true };
const C = { datiLegali: { piva }, prezzi: { mostra: false }, checkout: { shopify: { attivo: true, dominio: 'ingly.myshopify.com', provaFatta: true } }, shopifyVarianti: { 1: '1111111111', 2: '2222222222' } };
const con = x => ({ ...C, ...x, checkout: { shopify: { ...C.checkout.shopify, ...(x.s || {}) } } });
t('tutto in regola: il pulsante esce', V.linkProdotto(C, p1, 2) === 'https://ingly.myshopify.com/cart/1111111111:2?ref=inglydesign', V.linkProdotto(C, p1, 2));
t('senza P.IVA, dominio o interruttore: niente', !V.linkProdotto(con({ datiLegali: { piva: '' } }), p1) && !V.linkProdotto(con({ s: { dominio: 'evil.it' } }), p1) && !V.linkProdotto(con({ s: { attivo: false } }), p1) && !V.linkProdotto(con({ s: { attivo: 'true' } }), p1));
t('nascosto, esaurito, senza prezzo, con più versioni: niente', [{ hidden: true }, { stock: 0 }, { price: null }, { opzioni: [{ n: { it: 'a' }, price: 1 }, { n: { it: 'b' }, price: 2 }] }].every(x => !V.linkProdotto(C, { ...p1, ...x })));

console.log('\n=== CARRELLO ===');
const r1 = CM.daProdotto(p1, { q: 2, mat: 'Vetro' }), r2 = CM.daProdotto(p2, { q: 1, mat: 'Legno', txt: 'Ada & Leo' });
const lc = V.linkCarrello(C, [r1, r2], [p1, p2]);
t('più prodotti in un solo pagamento', lc.includes('/cart/1111111111:2,2222222222:1?'), lc);
t('il testo da incidere arriva nell\'ordine', /Ada & Leo/.test(new URL(lc).searchParams.get('note')));
t('una riga non collegata o un coupon: niente pagamento a metà', !V.linkCarrello(C, [r1, CM.daDigitale({ id: 9, n: 'x', price: 3 })], [p1, p2]) && !V.linkCarrello(C, [r1], [p1], { coupon: { pct: .1 } }) && !V.linkCarrello(C, [], [p1]));
t('prezzo della riga diverso dal catalogo: niente', !V.linkCarrello(C, [{ ...r1, unitario: 1 }], [p1]));

console.log('\n=== PRODOTTI DI UN PARTNER: TRASPARENZA ===');
const statico = corpoProdotto({ ...p1, prod: 7 }, {}) + JSON.stringify(perProdotto({ ...p1, prod: 7 }, [['Dove producete?', 'Nel laboratorio di Palermo']], {}));
t('scheda e FAQ: niente produzione nostra, tempi veri del partner', /10–20 giorni/.test(statico) && /spedito direttamente da un nostro partner/.test(statico) && !/laboratorio|Tempo di produzione/.test(statico));
t('un prodotto nostro resta com\'era', /Tempo di produzione/.test(corpoProdotto({ ...p2, prod: 7 }, {})) && V.testoPartner(p2) === '' && !V.daPartner(p2));
const pj = leggi('assets/js/products.js'), html = leggi('index.html');
t('scheda dinamica: via «Made in Italy» e «Realizzato nel nostro laboratorio»', /\['ppMadeIt','ppProdBox'\]/.test(pj) && /daP\?'vdFid2':'ppTrust2'/.test(pj) && /id="ppMadeIt"/.test(html) && /id="ppProdBox"/.test(html));
t('marca INGLY non dichiarata a Google per i prodotti di un partner', /VD\.daPartner\(product\)\?undefined/.test(leggi('assets/js/seo.js')) && /VD\.daPartner\(p\) \? undefined/.test(leggi('assets/js/prerender-sito.js')));
t('pulsanti nascosti in partenza', /id="productContactShopify" hidden/.test(html) && /id="checkoutShopify" hidden/.test(html));

console.log('\n=== MARGINE ===');
const m = V.margine({ costo: '10', spedizione: '2' }, 30, { iva: 22, commPct: 3, commFissa: .3, resiPct: 5, dazio: 3, obiettivo: 25 });
t('30 € con 15,30 € di costi: restano 6,89 €', m.costi === 15.3 && m.euro === 6.89, JSON.stringify(m));
t('sotto il pareggio è perdita, al pareggio no', V.margine({ costo: 10, spedizione: 2 }, m.pareggio - .05).perdita && !V.margine({ costo: 10, spedizione: 2 }, m.pareggio).perdita);
t('il prezzo consigliato raggiunge davvero l\'obiettivo', V.margine({ costo: 10, spedizione: 2 }, m.consigliato).pct >= 25, m.consigliato);
t('virgola italiana accettata', V.margine({ costo: '6,40' }, 20).completo);

console.log('\n=== PRIMA DI PUBBLICARE ===');
const g = (c, p) => V.problemi(c, p).filter(x => x.grave).map(x => x.testo).join('|');
t('tutto in regola: nessun blocco', g(C, [p1, p2]) === '', g(C, [p1, p2]));
t('accesa senza P.IVA, dominio o prova: bloccata', /partita IVA/.test(g(con({ datiLegali: {} }), [p1, p2])) && /dominio/.test(g(con({ s: { dominio: '' } }), [p1, p2])) && /ordine di prova/.test(g(con({ s: { provaFatta: false } }), [p1, p2])));
t('giorni mancanti, doppioni, prodotti inesistenti: bloccati', /giorni di consegna/.test(g(C, [{ ...p1, partner: {} }, p2])) && /stessa variante/.test(g(con({ shopifyVarianti: { 1: '1111111111', 2: '1111111111' } }), [p1, p2])) && /non esiste/.test(g(C, [p1])));
t('un costo scritto nel prodotto blocca: è un dato privato', /privato/.test(g(C, [{ ...p1, costo: 3 }, p2])));
globalThis.localStorage = { d: { [UI.CHIAVE]: JSON.stringify({ voci: { 1: { costo: '28' } } }) }, getItem(k) { return this.d[k] || null; }, setItem(k, v) { this.d[k] = v; } };
t('accesa e in perdita: bloccata dal pannello', UI.controlli({ CONFIG: C, P: [p1, p2] }).some(x => x.grave && /perdi/.test(x.testo)));
t('copia importata: solo campi conosciuti e link https', JSON.stringify(UI.ripulisci({ voci: { 1: { costo: 3, url: 'javascript:alert(1)', x: 1 }, '__proto__x': {} } }).voci) === '{"1":{"costo":"3","spedizione":"","dazio":"","url":""}}');

console.log('\n=== PRIVACY DEI COSTI ===');
const ui = leggi('assets/js/admin/vendita-ui.js');
t('i costi vanno nel browser, mai nei dati pubblicati', /localStorage\.setItem\(CHIAVE/.test(ui) && !/\.(costo|fornitore)\s*=/.test(ui));
t('nessun costo o fornitore nei file pubblici', !/aliexpress\.com\/item|costoFornitore|urlFornitore/.test(JSON.stringify(P) + JSON.stringify(config)));
const admin = leggi('admin.html');
t('pannello e controllo di pubblicazione collegati', /\['vendita','💶','Vendita diretta'\]/.test(admin) && /vendita:renderVendita/.test(admin) && /VEND_MOD\.controlli\(S\)/.test(admin));

console.log(`\n=========== VENDITA DIRETTA: ${ok} passati, ${ko} falliti ===========`);
process.exit(ko ? 1 : 0);
