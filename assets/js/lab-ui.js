/* ============ LAB — DISEGNO DELLE PAGINE ============

   Materiali, Tecnologie e Macchine. Il contenuto arriva tutto da lab.js,
   che è puro e verificato: qui si fa solo HTML.

   Due regole che valgono per ogni riga di questo file:

   1. Le classi usate esistono già nel design system (.wrap, .phero, .rcard,
      .pgrid, .fitem, .vert-*). Una sezione nuova che si porta dietro il suo
      stile è una sezione che fra sei mesi non somiglia più al resto del sito.
   2. Tutto ciò che viene dai dati passa da esc(). I testi li scrive una
      persona nell'Admin: un apice storto non deve diventare codice. */

import * as LAB from './lab.js';
import { testoProva } from './pagine-seo.js';
import { observeAll } from './animations.js';
import { BASE } from './navigation.js';
/* Il carrello è quello del sito: una riga del Lab ci entra come le altre. */
import * as CART from './products.js';

/* Gli indirizzi nascono sempre sotto la base del sito. Scritti assoluti
   funzionavano solo perché il router intercetta il clic: tasto centrale,
   "apri in una nuova scheda" e "copia link" finivano su un 404 ovunque il
   sito non stia nella radice del dominio — cioè in ogni anteprima su
   GitHub Pages, che serve il repository in una sottocartella. */
const via = p => BASE.replace(/\/+$/, '') + p;

const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const $ = id => document.getElementById(id);
const D = () => window.INGLY || {};

/* Un'etichetta nella lingua attiva, senza dover importare utils ovunque. */
const t2 = (it, en, L) => (L === 'en' ? en : it);

/* ---------- mattoni comuni ---------- */

function chips(lista) {
  if (!lista || !lista.length) return '';
  return '<div class="lab-chips">' + lista.map(x => `<span class="lab-chip">${esc(x)}</span>`).join('') + '</div>';
}

function elenco(titolo, voci) {
  if (!voci || !voci.length) return '';
  return `<div class="lab-blocco">
    <h3 class="lab-h3">${esc(titolo)}</h3>
    <ul class="lab-lista">${voci.map(v => `<li>${esc(v)}</li>`).join('')}</ul>
  </div>`;
}

function faqHtml(faq, L) {
  if (!faq || !faq.length) return '';
  return `<h3 class="vert-tit">${t2('Domande frequenti', 'FAQ', L)}</h3>` +
    faq.map(f => `<details class="fitem reveal"><summary>${esc(LAB.lingua(f.d, L))}<span class="pl" aria-hidden="true">+</span></summary>
      <div class="fbody"><p>${esc(LAB.lingua(f.r, L))}</p></div></details>`).join('');
}

/* Media prodotti/materiali: esempi distinti, gestiti da data/materiali.json.
   Le immagini illustrative non vanno attribuite al portfolio reale. */
function fotoMateriale(m, L, grande = false) {
  const g = LAB.fotoGalleria(m);
  const file = String(m.img || (g && g.src) || '').trim();
  if(!/^(?:img|assets\/images)\/[\w/.-]+\.(?:webp|jpg|jpeg|png|svg)$/i.test(file)) return '';
  const alt = (L === 'en' ? m.altEN : m.altIT) || (g && g.alt && (g.alt[L] || g.alt.it));
  return `<figure class="lab-material-cover${grande ? ' lab-material-cover--large' : ''}">
    <img src="${esc(via('/' + file))}" alt="${esc(alt || LAB.lingua(m.n, L))}"
         loading="lazy" decoding="async" width="760" height="520">
    ${m.isDemo === true ? `<figcaption class="sample-label">${t2('Esempio illustrativo', 'Illustrative example', L)}</figcaption>` : ''}
  </figure>`;
}
function tesseraMateriale(m, L, n) {
  const g = String(m.grad || '#3a2f26,#6b543e').split(',');
  return `<a class="vert-card lab-card reveal" href="${via('/materiali/' + esc(m.id))}">
    ${fotoMateriale(m, L) || `<span class="lab-swatch" style="--a:${esc(g[0] || '#333')};--b:${esc(g[1] || g[0] || '#111')}" aria-hidden="true"></span>`}
    <b>${esc(LAB.lingua(m.n, L))}</b>
    <span class="vert-sub">${esc(LAB.lingua(m.sommario, L))}</span>
    <span class="vert-go">${(() => {
      const da = LAB.daPrezzo(m);
      if (LAB.inVendita(m) && da != null) return t2('da ', 'from ', L) + prezzoLab(da, L);
      return n ? n + ' ' + (n === 1 ? t2('creazione', 'creation', L) : t2('creazioni', 'creations', L)) : t2('Scopri', 'Explore', L);
    })()} <i class="arr">→</i></span>
  </a>`;
}

function tesseraTecnologia(t, L) {
  return `<a class="vert-card lab-card reveal" href="${via('/tecnologie/' + esc(t.id))}">
    <b>${esc(LAB.lingua(t.n, L))}</b>
    <span class="vert-sub">${esc(LAB.lingua(t.sommario, L))}</span>
    <span class="vert-go">${t2('Scopri', 'Explore', L)} <i class="arr">→</i></span>
  </a>`;
}

/* ---------- MATERIALI ---------- */

export function renderMateriali(L) {
  const box = $('labMatGrid');
  if (!box) return;
  const d = D();
  const lista = LAB.filtra(d, FILTRI);
  const n = LAB.conteggi(d);
  box.innerHTML = lista.length
    ? '<div class="vert-grid">' + lista.map(m => tesseraMateriale(m, L, n[m.id])).join('') + '</div>'
    : `<p class="lab-nulla">${t2('Nessun materiale con questi filtri. Togline uno per allargare la ricerca.',
        'No material matches these filters. Remove one to widen the search.', L)}</p>`;
  const conta = $('fmConta');
  if (conta) conta.textContent = `${lista.length} / ${LAB.materiali(d).length}`;
  renderTrovaSoluzione(L);
}

/* La scheda di un materiale: tutto ciò che la §7 chiede, nell'ordine in cui
   serve a chi deve decidere — cosa è, cosa ci si fa, con cosa si lavora,
   cosa comprare, cosa sapere prima. */
export function renderMateriale(id, L, cardProdotto) {
  const pagina = $('matPage'), hero = document.querySelector('#page-materiali .phero');
  if (!pagina) return;
  const d = D();
  const m = id ? LAB.materiale(d, id) : null;
  if (!m) { pagina.hidden = true; pagina.innerHTML = ''; if (hero) hero.hidden = false; return; }

  if (hero) hero.hidden = true;
  pagina.hidden = false;

  const tecs = LAB.tecnologieDi(d, m);
  const macs = LAB.macchineDi(d, m);
  const prods = LAB.prodottiDi(d, m, { max: 8 });
  const g = String(m.grad || '').split(',');

  pagina.innerHTML = `
    <nav class="vert-back"><a href="${via('/materiali')}" data-nav="materiali">← ${t2('Tutti i materiali', 'All materials', L)}</a></nav>
${fotoMateriale(m, L, true) || `<span class="lab-swatch lab-swatch--lg" style="--a:${esc(g[0] || '#333')};--b:${esc(g[1] || g[0] || '#111')}" aria-hidden="true"></span>`}
    <span class="eyebrow">${t2('Material Lab', 'Material Lab', L)}</span>
    <h1 class="h2" style="font-size:clamp(2.2rem,5vw,3.6rem)">${esc(LAB.lingua(m.n, L))}</h1>
    <p class="sub">${esc(LAB.lingua(m.sommario, L))}</p>
    <p class="vert-intro">${esc(LAB.lingua(m.descrizione, L))}</p>

    ${tecs.length ? `<h3 class="vert-tit">${t2('Come lo lavoriamo', 'How we work it', L)}</h3>
      <div class="b2b-cards">${tecs.map((t, i) => `
        <a class="rcard reveal lab-rel" href="${via('/tecnologie/' + esc(t.id))}" style="transition-delay:${i * .06}s">
          <h3 class="lab-h3">${esc(LAB.lingua(t.n, L))}</h3>
          <p class="lab-p">${esc(LAB.lingua(t.sommario, L))}</p>
          <span class="vert-go">${t2('La tecnologia', 'The technology', L)} <i class="arr">→</i></span>
        </a>`).join('')}</div>` : ''}

    <div class="lab-griglia">
      ${elenco(t2('Lavorazioni possibili', 'Possible operations', L), LAB.listaLingua(m.lavorazioni, L))}
      ${elenco(t2('Usi tipici', 'Typical uses', L), LAB.listaLingua(m.usi, L))}
      ${elenco(t2('Consigli', 'Advice', L), LAB.listaLingua(m.consigli, L))}
      ${elenco(t2('Da sapere prima', 'Know before you start', L), LAB.listaLingua(m.limiti, L))}
    </div>

    ${(m.spessori || []).length ? `<h3 class="vert-tit">${t2('Spessori', 'Thicknesses', L)}</h3>${chips(m.spessori)}` : ''}
    ${LAB.listaLingua(m.finiture, L).length ? `<h3 class="vert-tit">${t2('Finiture', 'Finishes', L)}</h3>${chips(LAB.listaLingua(m.finiture, L))}` : ''}

    ${macs.length ? `<h3 class="vert-tit">${t2('Su quali macchine', 'On which machines', L)}</h3>
      ${chips(macs.map(x => LAB.lingua(x.n, L)))}` : ''}

    ${prods.length ? `<h3 class="vert-tit">${t2('Creazioni in questo materiale', 'Creations in this material', L)}</h3>
      <div class="pgrid">${prods.map(p => cardProdotto(p)).join('')}</div>` : ''}

    ${bloccoVendita(m, L)}

    ${faqHtml(m.faq, L)}

    <div class="hero-ctas lab-ctas">
      <button class="btn btn-primary magnetic" data-action="go" data-arg="quote">
        ${t2('Richiedi un progetto in ' + LAB.lingua(m.n, 'it'), 'Request a project', L)} <span class="arr">→</span></button>
      <a class="btn btn-ghost magnetic" href="${via('/shop')}">${t2('Vedi il catalogo', 'Browse the catalogue', L)}</a>
    </div>`;

  legaVendita(m, L);
  observeAll();
}

/* ---------- TECNOLOGIE ---------- */

export function renderTecnologie(L) {
  const box = $('labTecGrid');
  if (!box) return;
  const lista = LAB.tecnologie(D());
  box.innerHTML = lista.length
    ? '<div class="vert-grid">' + lista.map(t => tesseraTecnologia(t, L)).join('') + '</div>'
    : '';
}

export function renderTecnologia(id, L, cardProdotto) {
  const pagina = $('tecPage'), hero = document.querySelector('#page-tecnologie .phero');
  if (!pagina) return;
  const d = D();
  const t = id ? LAB.tecnologia(d, id) : null;
  if (!t) { pagina.hidden = true; pagina.innerHTML = ''; if (hero) hero.hidden = false; return; }

  if (hero) hero.hidden = true;
  pagina.hidden = false;

  const mats = LAB.materialiDi(d, t);
  const macs = (t.macchine || []).map(x => LAB.macchina(d, x)).filter(Boolean);
  const prods = LAB.prodottiDiTecnologia(d, t, { max: 8 });

  pagina.innerHTML = `
    <nav class="vert-back"><a href="${via('/tecnologie')}" data-nav="tecnologie">← ${t2('Tutte le tecnologie', 'All technologies', L)}</a></nav>
    <span class="eyebrow">${t2('Technology Hub', 'Technology Hub', L)}</span>
    <h1 class="h2" style="font-size:clamp(2.2rem,5vw,3.6rem)">${esc(LAB.lingua(t.n, L))}</h1>
    <p class="sub">${esc(LAB.lingua(t.sommario, L))}</p>
    <p class="vert-intro">${esc(LAB.lingua(t.descrizione, L))}</p>

    ${(t.processo || []).length ? `<h3 class="vert-tit">${t2('Come si lavora', 'The process', L)}</h3>
      <div class="b2b-cards">${t.processo.map((p, i) => `
        <div class="rcard reveal" style="transition-delay:${i * .06}s">
          <span class="lab-n">${String(i + 1).padStart(2, '0')}</span>
          <h3 class="lab-h3">${esc(LAB.lingua(p.t, L))}</h3>
          <p class="lab-p">${esc(LAB.lingua(p.d, L))}</p>
        </div>`).join('')}</div>` : ''}

    ${mats.length ? `<h3 class="vert-tit">${t2('Materiali che lavora', 'Materials it works', L)}</h3>
      <div class="vert-grid">${mats.map(m => tesseraMateriale(m, L, LAB.prodottiDi(d, m, { max: 0 }).length)).join('')}</div>` : ''}

    ${LAB.listaLingua(t.applicazioni, L).length
      ? `<h3 class="vert-tit">${t2('Cosa possiamo creare', 'What we can make', L)}</h3>${chips(LAB.listaLingua(t.applicazioni, L))}` : ''}
    ${testoProva(t, L) ? `<a class="q-prova-link" href="${t.prova}">${esc(testoProva(t, L))}</a>` : ''}
    ${LAB.htmlGuida(t, L)}

    ${macs.length ? `<h3 class="vert-tit">${t2('Con quali macchine', 'On which machines', L)}</h3>
      ${chips(macs.map(x => LAB.lingua(x.n, L)))}` : ''}

    ${prods.length ? `<h3 class="vert-tit">${t2('Creazioni realizzate così', 'Creations made this way', L)}</h3>
      <div class="pgrid">${prods.map(p => cardProdotto(p)).join('')}</div>` : ''}

    ${faqHtml(t.faq, L)}

    <div class="hero-ctas lab-ctas">
      <button class="btn btn-primary magnetic" data-action="go" data-arg="quote">
        ${t2('Parliamo del tuo progetto', 'Talk about your project', L)} <span class="arr">→</span></button>
    </div>`;

  observeAll();
}

/* ---------- MACCHINE ---------- */

/* L'immagine di una macchina, o la via onesta quando non c'è.
   Non inventa niente: o la foto che abbiamo il diritto di mostrare, o il
   collegamento alla pagina ufficiale del produttore — linkare è sempre
   lecito, copiare no. */
function fotoMac(m, L, grande) {
  const f = LAB.fotoMacchina(D(), m.id === 'uv' ? 'o1-uv' : m.id);
  if (f.foto) {
    const alt = (f.alt && (f.alt[L] || f.alt.it)) || LAB.lingua(m.n, L);
    const photoSrc = /^https:\/\//.test(f.foto) ? f.foto : via('/' + f.foto);
    const fallback = via('/assets/images/xtool-lab-default.svg');
    return `<figure class="mac-foto${grande ? ' mac-foto--grande' : ''}">
      <img src="${esc(photoSrc)}" alt="${esc(alt)}" width="760" height="510"
        ${grande ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"
        onerror="this.onerror=null;this.src='${esc(fallback)}';this.alt='';var c=this.parentNode.querySelector('.mac-credito');if(c)c.remove()">
      ${f.tipoAsset === 'admin' ? '' : `<figcaption class="mac-credito">${t2('Foto ufficiale', 'Official photograph', L)}: xTool · ${t2('Fonte produttore', 'Manufacturer source', L)}</figcaption>`}
    </figure>`;
  }
  if (!grande) return '';

  /* Niente foto: si dice il motivo VERO, non un motivo generico.
     «Non abbiamo il permesso» e «il permesso c'è ma il file non è ancora
     stato scaricato» sono due cose diverse, e scrivere la prima quando
     vale la seconda è raccontare male il proprio lavoro. */
  const spiegazione =
    f.motivo === 'non-scaricata'
      ? t2('La fotografia ufficiale di questo modello non è ancora stata caricata sul sito.',
           'The official photograph of this model has not been uploaded to the site yet.', L)
      : f.motivo === 'licenza-negato'
      ? t2('Di questo modello non pubblichiamo la fotografia ufficiale.',
           'We do not publish the official photograph of this model.', L)
      : f.motivo === 'non-in-manifest'
      ? t2('Di questo modello non abbiamo ancora una fotografia.',
           'We do not have a photograph of this model yet.', L)
      : t2('La fotografia ufficiale è del produttore e la mostriamo solo con il suo consenso.',
           'The official photograph belongs to the manufacturer and we show it only with consent.', L);

  return `<p class="lab-nulla">${spiegazione}
    ${f.ufficiale ? ` <a href="${esc(f.ufficiale)}" target="_blank" rel="noopener">${t2('Vedila sul sito xTool', 'See it on the xTool site', L)} →</a>` : ''}</p>`;
}

/* Il riquadro fisso «La macchina giusta» nell'intestazione: una macchina
   archiviata dall'Admin sparisce anche da lì. */
function nascondiArchiviate(d){
  const arch=new Set(((d.MACCHINE&&d.MACCHINE.catalogo)||[]).filter(m=>m&&m.stato==='archiviato').map(m=>LAB.lingua(m.n,'it').trim().toLowerCase()));
  document.querySelectorAll('#inglyLabFacts .ingly-lab-fact').forEach(a=>{
    const n=(a.querySelector('h3')||{}).textContent||'';
    a.hidden=arch.has(n.trim().toLowerCase());
  });
}
/* ---------- NOVITÀ xTool ----------
   Una macchina con `novita` nel catalogo (Admin → Lab → Macchine): etichetta,
   testo e video. INGLY non vende macchine: è host xTool Squad. Niente prezzi,
   niente ordini o prenotazioni: si chiede un consiglio o una demo, e per
   l'acquisto si rimanda alla pagina ufficiale xTool. */
function waConsiglio(m, L) {
  const cfg = (D().CONFIG) || {};
  const base = String(cfg.whatsapp || '').split('?')[0];
  if (!/^https:\/\/wa\.me\//.test(base)) return '';
  const nome = LAB.lingua(m.n, L);
  return base + '?text=' + encodeURIComponent(L === 'en'
    ? `Hi INGLY DESIGN, I'd like some advice on the ${nome}: is it the right machine for my work?`
    : `Ciao INGLY DESIGN, vorrei un consiglio sulla ${nome}: è la macchina giusta per il mio lavoro?`);
}
const tCta = L => t2('Chiedi un consiglio a INGLY', 'Ask INGLY for advice', L);
function bloccoNovita(m, L, grande) {
  const nv = m && m.novita; if (!nv || !nv.stato) return '';
  const wa = waConsiglio(m, L);
  const ufficiale = (m.fonte && m.fonte.url) || '';
  return `<div class="ingly-novita${grande ? ' ingly-novita--grande' : ''}">
    <span class="ingly-novita__badge">${esc(LAB.lingua(nv.etichetta, L) || t2('Novità', 'New', L))}</span>
    ${nv.testo ? `<p class="ingly-novita__testo">${esc(LAB.lingua(nv.testo, L))}</p>` : ''}
    ${grande ? videoNovita(nv, L) : ''}
    <div class="ingly-novita__azioni">
      ${wa ? `<a class="btn btn-primary" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${tCta(L)} <span class="arr">→</span></a>` : ''}
      ${!grande ? `<a class="btn btn-ghost" href="${esc(via(LAB.viaMacchina(m)))}" data-nav="macchine">${t2('La scheda', 'Details', L)}</a>` : ''}
      ${grande && ufficiale ? `<a class="btn btn-ghost" href="${esc(ufficiale)}" target="_blank" rel="noopener noreferrer">${t2('Pagina ufficiale xTool', 'Official xTool page', L)} ↗</a>` : ''}
    </div>
  </div>`;
}
/* video ufficiali: muti, in loop, partono solo quando sono visibili
   (preload none: niente download finché non servono) */
function videoNovita(nv, L) {
  const v = (Array.isArray(nv.video) ? nv.video : []).filter(x => x && /^assets\/videos\/[\w-]+\.mp4$/.test(String(x.src || '')));
  if (!v.length) return '';
  return `<div class="ingly-novita__video">${v.map(x => `<figure>
      <video src="${esc(via('/' + x.src))}" ${x.poster ? `poster="${esc(via('/' + x.poster))}"` : ''} muted loop playsinline preload="none" data-auto-video aria-label="${esc(LAB.lingua(x.titolo, L))}"></video>
      <figcaption>${esc(LAB.lingua(x.titolo, L))} · ${t2('video ufficiale xTool', 'official xTool video', L)}</figcaption>
    </figure>`).join('')}</div>`;
}
function avviaVideo(root) {
  const vids = [...(root || document).querySelectorAll('video[data-auto-video]')];
  if (!vids.length) return;
  const ridotto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (ridotto || !('IntersectionObserver' in window)) { vids.forEach(v => { v.controls = true; }); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); }
    else v.pause();
  }), { threshold: 0.35 });
  vids.forEach(v => io.observe(v));
}

function sezioneNovita(d, L) {
  const nuove = LAB.catalogo(d).filter(m => m.novita && m.novita.stato);
  if (!nuove.length) return '';
  return `<section class="ingly-novita-sez" aria-labelledby="inglyNovitaTit">
    <h3 class="vert-tit" id="inglyNovitaTit">${t2('Novità xTool', 'New from xTool', L)}</h3>
    <div class="ingly-novita-grid">${nuove.map(m => `<article class="ingly-novita-card">
      ${fotoMac(m, L, false)}
      <h4>${esc(LAB.lingua(m.n, L))}</h4>
      <p class="lab-p">${esc(LAB.lingua(m.ruolo, L))}</p>
      ${bloccoNovita(m, L, false)}
    </article>`).join('')}</div>
  </section>`;
}

export function renderMacchine(L) {
  const box = $('labMacGrid');
  if (!box) return;
  const d = D();
  const lista = LAB.macchine(d);
  const combi = (d.MACCHINE && d.MACCHINE.combinazioni) || [];
  nascondiArchiviate(d);
  const vietati = (d.MACCHINE && d.MACCHINE.maiLavorare && d.MACCHINE.maiLavorare.materiali) || [];

  const photoIndex = new Map(((d.IMMAGINI_MACCHINE && d.IMMAGINI_MACCHINE.macchine) || [])
    .filter(p => p && p.immagineRemotaVerificata === true && (p.licenza||{}).stato === 'consentito')
    .map(p => [p.id, p]));
  const informative = LAB.catalogo(d).filter(m => !m.inOfficina).map(m => {
    const propria=LAB.fotoGalleria(m);
    const foto=propria?{origine:/^https:\/\//.test(propria.src)?propria.src:via('/'+propria.src),alt:propria.alt&&propria.alt.it?propria.alt:null}:(photoIndex.get(m.id)||{});
    return {...m, modello:LAB.lingua(m.n,L),
      origine: foto.origine || via('/assets/images/xtool-lab-default.svg'),
       fotoVerificata:Boolean(foto.origine),
      paginaUfficiale:(m.fonte&&m.fonte.url)||foto.paginaUfficiale||'',
      alt:foto.alt||{it:LAB.lingua(m.n,'it'),en:LAB.lingua(m.n,'en')}};
  });
  const m2=LAB.catalogo(d).find(x=>x.id==='m2'&&Array.isArray(x.variantiLaser));
  const m2Photo=photoIndex.get('m2');
  const m2Src=m2Photo&&/^https:\/\/cdn\.shopify\.com\//.test(m2Photo.origine||'')?m2Photo.origine:'';
  const famiglie=[...new Set(informative.flatMap(m=>m.famiglie||[]))].sort();
  const techOptions=famiglie.map(t=>'<option value="'+esc(t)+'">'+esc(t.toUpperCase())+'</option>').join('');
  const elencoMachine=(titolo,v)=>{const items=LAB.listaLingua(v,L);return items.length?
    '<p class="lab-n"><b>'+esc(titolo)+'</b></p><ul class="lab-lista">'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';};
  box.innerHTML = `
    <a class="ingly-assistenza-banner" href="${via('/assistenza-xtool-palermo/')}">
      <span><b>${t2('Assistenza xTool · xTool Squad Pro Hub · laboratorio a Palermo, clienti in tutta Italia e in Europa', 'xTool support · xTool Squad Pro Hub · workshop in Palermo, customers across Italy and Europe', L)}</b>
      <small>${t2('Demo prima dell\'acquisto, test sui materiali, formazione, installazione, manutenzione e riparazione.', 'Pre-sale demos, material tests, training, commissioning, maintenance and repair.', L)}</small></span>
      <span class="arr" aria-hidden="true">→</span></a>
    ${sezioneNovita(d, L)}
    <div class="machine-section-label">
      <span class="eyebrow">${t2('Laboratorio e soluzioni INGLY', 'INGLY workshop and solutions', L)}</span>
      <p class="lab-p">${t2('Le macchine indicate qui descrivono capacità e applicazioni; la possibilità di provarle va sempre confermata nella Demo Room.', 'Machines here illustrate capabilities and applications; demo availability must be confirmed via the Demo Room.', L)}</p>
    </div>
    ${m2?.variantiLaser?.length ? `
      <section class="ingly-m2-duo" aria-labelledby="inglyM2ChoicesHeading">
        <div class="ingly-m2-duo__intro">
          <div>
            <span class="eyebrow">xTool M2 · ${esc(m2.variantiLaser.map(v=>v.potenza.replace(/\s+/g,'')).join(' / '))}</span>
            <h3 id="inglyM2ChoicesHeading">${t2((m2.variantiLaser.length===3?'Tre':'Due')+' moduli laser, una scelta chiara.',(m2.variantiLaser.length===3?'Three':'Two')+' laser modules, one clear choice.',L)}</h3>
            <p>${t2('Confronta i moduli diodo della M2: in laboratorio a Palermo li puoi provare tutti con una demo gratuita.','Compare the M2 diode modules: you can try all of them at our Palermo workshop with a free demo.',L)}</p>
          </div>
          ${m2Src ? `<figure class="ingly-m2-duo__photo">
            <img src="${esc(m2Src)}" width="620" height="350" loading="lazy" decoding="async"
              alt="${esc(LAB.lingua(m2Photo.alt,L))}">
            <figcaption>${t2('Foto del produttore xTool · M2','xTool manufacturer photo · M2',L)}</figcaption>
          </figure>` : ''}
          <a class="ingly-m2-duo__link" href="${esc(via(LAB.viaMacchina(m2)))}">${t2('Scheda M2 completa','Full M2 guide',L)} ↗</a>
        </div>
        <div class="ingly-m2-duo__grid">
          ${m2.variantiLaser.map(v=>`
            <article class="ingly-m2-variant">
              <span class="ingly-m2-variant__tag">${t2('Laser diodo blu','Blue diode laser',L)}</span>
              <h4>${esc(v.label)}</h4>
              <div class="ingly-m2-variant__power">${esc(v.potenza)}</div>
              <dl>
                <div><dt>${t2('Area utile','Work area',L)}</dt><dd>${esc(v.area)}</dd></div>
                <div><dt>${t2('Alimentazione modulo','Module input',L)}</dt><dd>${esc(v.power)}</dd></div>
                <div><dt>${t2('Sorgente','Source',L)}</dt><dd>${esc(v.tecnologia)}</dd></div>
              </dl>
              <p>${esc(LAB.lingua(m2.compatibilityPolicy?.note,L))}</p>
              <a href="${esc(v.source)}" target="_blank" rel="noopener noreferrer">${t2('Dati ufficiali xTool','Official xTool data',L)} ↗</a>
            </article>`).join('')}
        </div>
      </section>` : ''}
    ${lista.length ? `<div class="b2b-cards">${lista.map((m, i) => `
      <div class="rcard reveal" style="transition-delay:${i * .06}s">
        ${fotoMac(m, L, false)}
        <span class="lab-n">${esc(m.sorgente || '')}</span>
        <h3 class="lab-h3">${esc(LAB.lingua(m.n, L))}</h3>
        <p class="lab-p">${esc(LAB.lingua(m.ruolo, L))}</p>
        ${m.piano ? `<p class="lab-spec">${esc(m.piano.x + ' × ' + m.piano.y + ' ' + (m.piano.unita || 'mm'))}${m.piano.z ? esc(' · h ' + m.piano.z + ' ' + (m.piano.unita || 'mm')) : ''}</p>` : ''}
        ${m.specificheUfficiali ? `
          <div class="ingly-official-specs" aria-label="${t2('Specifiche ufficiali xTool','Official xTool specifications',L)}">
            <div class="ingly-official-specs__head">
              <strong>${t2('Dati tecnici verificati','Verified technical data',L)}</strong>
              <span>${t2('Fonte: xTool','Source: xTool',L)}</span>
            </div>
            <dl class="ingly-official-specs__list">
              ${(m.specificheUfficiali.values||[]).map(v=>`<div><dt>${esc(t2(v.it,v.en,L))}</dt><dd>${esc(v.value)}</dd></div>`).join('')}
            </dl>
            <p class="ingly-official-specs__note">${esc(LAB.lingua(m.specificheUfficiali.note,L))}</p>
            <a class="ingly-official-specs__source" href="${esc(m.specificheUfficiali.source)}" target="_blank" rel="noopener noreferrer">${t2('Consulta il manuale xTool','Open xTool documentation',L)} ↗</a>
          </div>` : ''}
        ${(m.puo || []).length ? chips(m.puo) : ''}
      </div>`).join('')}</div>` : ''}

    ${informative.length ? `
      <div class="machine-section-label">
        <span class="eyebrow">${t2('Confronta altri modelli xTool', 'Explore other xTool models', L)}</span>
        <h3 class="vert-tit">${t2('Altre macchine, altre possibilità.', 'More machines, more possibilities.', L)}</h3>
        <p class="lab-p">${t2('Gli altri modelli in vendita oggi sul sito ufficiale xTool, che non abbiamo in laboratorio: cosa fanno e come si confrontano. Non sono disponibili per la demo. I modelli fuori produzione non sono in elenco.', 'The other models on sale today on the official xTool site, which we do not have in our workshop: what they do and how they compare. They are not available for demos. Discontinued models are not listed.', L)}</p>
      </div>
      <label class="lab-p">${t2('Filtra per tecnologia','Filter by technology',L)} <select data-machine-tech><option value="">${t2('Tutte','All',L)}</option>${techOptions}</select></label>
      <div class="machine-explore-grid">${informative.map(x => `
        <article class="machine-explore-card" data-machine-card="${esc(x.id)}" data-machine-famiglie="${esc((x.famiglie||[]).join(' '))}">
          <a href="${esc(x.paginaUfficiale || 'https://www.xtool.com/pages/xtool-laser')}" target="_blank" rel="noopener noreferrer">
            <div class="machine-explore-image"><img src="${esc(x.origine)}"
              alt="${esc((x.alt && (x.alt[L] || x.alt.it)) || x.modello)}"
              width="580" height="400" loading="lazy" decoding="async"
              onerror="this.onerror=null;this.src='${via('/assets/images/xtool-lab-default.svg')}';var l=this.closest('a')&&this.closest('a').querySelector('.machine-photo-label');if(l)l.textContent='${t2('Illustrazione · foto non disponibile', 'Illustration · photo unavailable', L)}'"></div>
            <span class="machine-photo-label">${x.fotoVerificata ? t2('Foto ufficiale xTool', 'Official xTool image', L) : t2('Illustrazione generica · non foto del modello', 'Generic illustration · not a photo of this model', L)}</span>
            <b>${esc(x.modello)}</b>
            <small>${esc(LAB.lingua(x.ruolo,L))}</small>
            <small>${x.daCompletare ? t2('Specifiche in verifica','Specifications under verification',L) : t2('Specifiche disponibili nella scheda','Specifications in the model page',L)}</small>
            ${elencoMachine(t2('Utilizzo','Applications',L),x.utilizzo)}
            ${elencoMachine(t2('✓ Utile per','✓ Good for',L),x.utilePer)}
            ${elencoMachine(t2('✕ Non utile per','✕ Not for',L),x.nonUtilePer)}
            ${x.paginaUfficiale ? '<small>'+t2('Scheda xTool ↗','xTool information ↗',L)+'</small>' : ''}
          </a>
          <a class="ingly-machine-detail-link" href="${esc(via(LAB.viaMacchina(x)))}">
            ${t2('Apri scheda completa','View full specifications',L)} ↗
          </a>
          <label class="lab-p"><input type="checkbox" data-machine-compare="${esc(x.id)}"> ${t2('Confronta','Compare',L)}</label>
        </article>`).join('')}</div>
        <div class="lab-blocco" data-machine-comparison aria-live="polite"></div>
        ${informative.some(x => x.confronto) ? `<div class="machine-compare-wrap" role="region" aria-label="${t2('Confronto rapido dei modelli','Quick model comparison',L)}" tabindex="0">
          <table class="machine-compare-table">
            <caption>${t2('Confronto rapido','Quick comparison',L)}</caption>
            <thead><tr><th scope="col">${t2('Modello','Model',L)}</th><th scope="col">${t2('Tecnologia','Technology',L)}</th><th scope="col">${t2('Ideale per','Best for',L)}</th></tr></thead>
            <tbody>${informative.filter(x => x.confronto).map(x => `<tr><th scope="row"><a href="${esc(via(LAB.viaMacchina(x)))}">${esc(x.modello)}</a></th><td>${esc(LAB.lingua(x.confronto.tecnologia, L))}</td><td>${esc(LAB.lingua(x.confronto.idealePer, L))}</td></tr>`).join('')}</tbody>
          </table>
          <p class="lab-nulla">${t2('Dati dal sito ufficiale xTool. Potenze, aree di lavoro e configurazioni cambiano: prima di acquistare controlla la scheda xTool del modello.', 'Data from the official xTool site. Power, work areas and configurations change: check the model page on xTool before buying.', L)}</p>
        </div>` : ''}` : ''}

    ${combi.length ? `<h3 class="vert-tit">${t2('Cosa si sblocca mettendole insieme', 'What combining them unlocks', L)}</h3>
      <div class="b2b-cards">${combi.map((c, i) => `
        <div class="rcard reveal" style="transition-delay:${i * .06}s">
          <h3 class="lab-h3">${esc(c.cosa || '')}</h3>
          <p class="lab-p">${esc(c.sblocca || '')}</p>
        </div>`).join('')}</div>` : ''}

    ${vietati.length ? `<h3 class="vert-tit">${t2('Quello che non lavoriamo, e perché', 'What we do not work, and why', L)}</h3>
      <div class="lab-blocco"><ul class="lab-lista lab-lista--no">${vietati.map(v =>
        `<li><b>${esc(v.m)}</b> — ${esc(v.perche)}</li>`).join('')}</ul></div>` : ''}`;
  const selected = new Set();
  const compareBox=box.querySelector('[data-machine-comparison]');
  const updateCompare=()=>{
    if(!compareBox)return;
    const models=informative.filter(m=>selected.has(m.id));
    compareBox.innerHTML=models.length?'<h4 class="lab-h3">'+t2('Confronto modelli','Model comparison',L)+'</h4>'+
      '<div class="machine-explore-grid">'+models.map(m=>'<div class="rcard"><h5>'+esc(LAB.lingua(m.n,L))+'</h5>'+
        '<p class="lab-p">'+esc(LAB.lingua(m.ruolo,L))+'</p>'+
        '<p class="lab-nulla">'+(m.daCompletare?t2('Specifiche in verifica','Specs being checked',L):
          esc(Object.entries(m.specs||{}).filter(([k,v])=>typeof v==='string'&&v).map(([k,v])=>k+': '+v).join(' · ')))+'</p></div>').join('')+'</div>':'';
  };
  box.onchange=e=>{
    const el=e.target;
    if(el.matches('[data-machine-tech]')){
      box.querySelectorAll('[data-machine-card]').forEach(card=>{
        card.style.display=el.value&&!card.dataset.machineFamiglie.split(' ').includes(el.value)?'none':'';
      });
    }else if(el.matches('[data-machine-compare]')){
      if(el.checked&&selected.size>=3){el.checked=false;return;}
      el.checked?selected.add(el.dataset.machineCompare):selected.delete(el.dataset.machineCompare);
      updateCompare();
    }
  };
}

/* ---------- TROVA LA SOLUZIONE (§21) ----------

   Chi arriva non sa come si chiama la tecnologia che gli serve: sa su cosa
   vuole stampare e che effetto vuole ottenere. Si parte da lì. */

export function renderTrovaSoluzione(L) {
  const box = $('labTrova');
  if (!box) return;
  const d = D();
  const mats = LAB.materiali(d);
  if (!mats.length) { box.innerHTML = ''; return; }

  const EFF = [
    ['incisione', 'Incidere', 'Engrave'],
    ['taglio', 'Tagliare una forma', 'Cut a shape'],
    ['colore', 'Stampare a colori', 'Print in colour'],
    ['permanente', 'Marchio permanente', 'Permanent mark'],
    ['volume', 'Un pezzo in volume', 'A 3D part']
  ];

  box.innerHTML = `
    <h3 class="vert-tit">${t2('Non sai da dove partire?', 'Not sure where to start?', L)}</h3>
    <p class="lab-p">${t2(
      'Scegli il materiale e che cosa vuoi ottenere: ti diciamo quale tecnologia serve, e perché.',
      'Pick the material and what you want to achieve: we tell you which technology it takes, and why.', L)}</p>
    <div class="lab-trova">
      <label class="lab-campo"><span>${t2('Su cosa', 'On what', L)}</span>
        <select id="trovaMat">
          <option value="">${t2('— qualsiasi —', '— any —', L)}</option>
          ${mats.map(m => `<option value="${esc(m.id)}">${esc(LAB.lingua(m.n, L))}</option>`).join('')}
        </select></label>
      <label class="lab-campo"><span>${t2('Cosa vuoi fare', 'What you want', L)}</span>
        <select id="trovaEff">
          <option value="">${t2('— qualsiasi —', '— any —', L)}</option>
          ${EFF.map(([v, it, en]) => `<option value="${v}">${esc(t2(it, en, L))}</option>`).join('')}
        </select></label>
    </div>
    <div id="trovaEsito" class="lab-esito" aria-live="polite"></div>`;

  const aggiorna = () => {
    const matId = $('trovaMat').value, eff = $('trovaEff').value;
    const esito = $('trovaEsito');
    if (!matId && !eff) { esito.innerHTML = ''; return; }
    const r = LAB.suggerisci(d, { materiale: matId, effetto: eff }, L);
    if (!r.length) {
      /* Nessuna risposta è una risposta: meglio dire che quella combinazione
         non si fa, che indicare una tecnologia che non la esegue. */
      esito.innerHTML = `<p class="lab-nulla">${t2(
        'Questa combinazione non la lavoriamo. Scrivici cosa ti serve: spesso si arriva allo stesso risultato cambiando materiale.',
        'We do not work this combination. Tell us what you need: the same result is often reachable with another material.', L)}</p>`;
      return;
    }
    esito.innerHTML = '<div class="vert-grid">' + r.slice(0, 3).map(s => `
      <a class="vert-card lab-card reveal" href="${via('/tecnologie/' + esc(s.tecnologia.id))}">
        <b>${esc(LAB.lingua(s.tecnologia.n, L))}</b>
        <span class="vert-sub">${esc(LAB.lingua(s.tecnologia.sommario, L))}</span>
        <span class="vert-go">${t2('Scopri', 'Explore', L)} <i class="arr">→</i></span>
      </a>`).join('') + '</div>';
    observeAll();
  };

  $('trovaMat').addEventListener('change', aggiorna);
  $('trovaEff').addEventListener('change', aggiorna);
}

/* La scheda aperta, qualunque sezione sia. Tenuto qui perché main.js deve
   poterne chiamare una sola. */
export function renderScheda(sezione, id, L, cardProdotto) {
  if (sezione === 'materiali') renderMateriale(id, L, cardProdotto);
  else if (sezione === 'tecnologie') renderTecnologia(id, L, cardProdotto);
}

/* ============ VENDITA, ACADEMY, MACCHINE, DEMO ============ */

/* Il prezzo si scrive come lo scrive il resto del sito: una cifra quando
   c'è, «su richiesta» quando non c'è. Non si mette uno zero al posto di un
   prezzo che nessuno ha ancora deciso. */
/* livello e formato con il loro nome («Base», «Online + officina»), non l'id */
const nomeCorso = (d, lista, id, L) => { const v = ((d && d.CORSI && d.CORSI[lista]) || []).find(x => x && x.id === id); return v ? LAB.lingua(v.n, L) : (id || ''); };
const prezzoLab = (n, L) => n == null
  ? t2('Prezzo su richiesta', 'Price on request', L)
  : '€' + Number(n).toFixed(2).replace('.', ',');

/* ---------- filtri del negozio materiali (§8) ---------- */

const FILTRI = { q: '', tecnologia: '', spessore: '', colore: '', disponibile: false };

export function renderFiltriMateriali(L) {
  const box = $('labMatFiltri');
  if (!box) return;
  const d = D();
  const tec = LAB.tecnologie(d);
  const sp = [...new Set(LAB.materiali(d).flatMap(m => LAB.varianti(m).map(v => v.spessore)))]
    .filter(x => x && x !== '—').sort();
  const col = [...new Set(LAB.materiali(d).flatMap(m => LAB.varianti(m).map(v => v.colore)))]
    .filter(Boolean).sort();

  box.innerHTML = `
    <div class="lab-filtri">
      <label class="lab-campo lab-campo--cerca">
        <span>${t2('Cerca', 'Search', L)}</span>
        <input type="search" id="fmQ" placeholder="${esc(t2('plexiglass trasparente, legno 3 mm…', 'clear acrylic, 3 mm wood…', L))}">
      </label>
      <label class="lab-campo"><span>${t2('Tecnologia', 'Technology', L)}</span>
        <select id="fmTec"><option value="">${t2('Tutte', 'All', L)}</option>
          ${tec.map(t => `<option value="${esc(t.id)}">${esc(LAB.lingua(t.n, L))}</option>`).join('')}</select></label>
      <label class="lab-campo"><span>${t2('Spessore', 'Thickness', L)}</span>
        <select id="fmSp"><option value="">${t2('Tutti', 'All', L)}</option>
          ${sp.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>
      <label class="lab-campo"><span>${t2('Colore', 'Colour', L)}</span>
        <select id="fmCol"><option value="">${t2('Tutti', 'All', L)}</option>
          ${col.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('')}</select></label>
    </div>
    <p class="lab-conteggio" id="fmConta" aria-live="polite"></p>`;

  const aggiorna = () => {
    FILTRI.q = $('fmQ').value;
    FILTRI.tecnologia = $('fmTec').value;
    FILTRI.spessore = $('fmSp').value;
    FILTRI.colore = $('fmCol').value;
    renderMateriali(L);
  };
  $('fmQ').addEventListener('input', aggiorna);
  ['fmTec', 'fmSp', 'fmCol'].forEach(id => $(id).addEventListener('change', aggiorna));
}

/* ---------- scheda materiale: le varianti e il carrello ---------- */

function bloccoVendita(m, L) {
  const vs = LAB.varianti(m);
  if (!vs.length) return '';
  const o = LAB.opzioni(m);
  const vendibile = LAB.inVendita(m);
  const sel = (id, et, voci) => voci.length > 1 ? `
    <label class="lab-campo"><span>${esc(et)}</span>
      <select id="${id}">${voci.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></label>` : '';

  return `
    <h3 class="vert-tit">${t2('Acquista il materiale', 'Buy the material', L)}</h3>
    <div class="lab-vendita">
      <div class="lab-trova">
        ${sel('vFormato', t2('Formato', 'Size', L), o.formato)}
        ${sel('vSpessore', t2('Spessore', 'Thickness', L), o.spessore)}
        ${sel('vColore', t2('Colore', 'Colour', L), o.colore)}
      </div>
      <div class="lab-prezzo-riga">
        <span class="lab-prezzo" id="vPrezzo"></span>
        ${vendibile
          ? `<button class="btn btn-primary magnetic" id="vAdd">${t2('Aggiungi al carrello', 'Add to cart', L)} <span class="arr">→</span></button>`
          : `<button class="btn btn-primary magnetic" data-action="go" data-arg="quote">${t2('Richiedi disponibilità e prezzo', 'Ask for price and stock', L)} <span class="arr">→</span></button>`}
      </div>
      ${vendibile ? '' : `<p class="lab-nulla">${t2(
        'Questo materiale lo lavoriamo tutti i giorni, ma non è ancora a listino per la vendita diretta: scrivici formato e quantità e ti diciamo prezzo e tempi.',
        'We work this material every day, but it is not yet listed for direct sale: tell us size and quantity and we will send price and lead time.', L)}</p>`}
    </div>`;
}

/** Collega i selettori alla variante scelta e al carrello. */
function legaVendita(m, L) {
  if (!LAB.varianti(m).length) return;
  const leggi = () => {
    const f = $('vFormato')?.value, s = $('vSpessore')?.value, c = $('vColore')?.value;
    return LAB.varianti(m).find(v =>
      (!f || v.formato === f) && (!s || v.spessore === s) && (!c || v.colore === c)) || null;
  };
  const mostra = () => {
    const v = leggi();
    const el = $('vPrezzo');
    if (el) el.textContent = v ? prezzoLab(v.prezzo, L) : t2('Combinazione non disponibile', 'Combination unavailable', L);
    const b = $('vAdd');
    if (b) b.disabled = !v || v.prezzo == null || !Number.isInteger(v.stock) || v.stock <= 0 || v.stato === 'bozza' || v.stato === 'esaurito';
  };
  ['vFormato', 'vSpessore', 'vColore'].forEach(id => $(id)?.addEventListener('change', mostra));
  mostra();

  $('vAdd')?.addEventListener('click', () => {
    const v = leggi();
    if (!v || v.prezzo == null || !Number.isInteger(v.stock) || v.stock <= 0 || v.stato === 'bozza' || v.stato === 'esaurito') return;
    const g = String(m.grad || '').split(',');
    CART.addLab({
      tipo: 'materiale', rif: 'mat:' + v.id,
      nome: LAB.lingua(m.n, L) + ' · ' + [v.formato, v.spessore, v.colore].filter(x => x && x !== '—').join(' · '),
      meta: (m.vendita && m.vendita.unita) || '',
      icon: '▤', bg: `linear-gradient(140deg,${g[0] || '#333'},${g[1] || g[0] || '#111'})`
    }, 1, v.prezzo);
  });
}

/* ---------- Academy ---------- */

export function renderCorsi(L) {
  const box = $('labCorsiGrid');
  if (!box) return;
  const d = D();
  const lista = LAB.corsi(d);
  const intro = (d.CORSI && d.CORSI.intro) || {};

  /* Nessun corso a calendario: offriamo aree formative su richiesta, non
     schede fittizie con date, durate o prezzi che non sono stati approvati. */
  if (!lista.length) {
    /* Le aree si cambiano dall'Admin (Lab → Aree Academy, data/corsi.json → aree).
       Senza dati restano quelle di sempre. */
    const areeDati = (d && d.CORSI && Array.isArray(d.CORSI.aree)) ? d.CORSI.aree.filter(a => a && a.stato !== 'archiviato' && a.stato !== 'bozza') : [];
    const aree = areeDati.length ? areeDati.map((a, i) => {
      const g = LAB.fotoGalleria(a);
      return { n: LAB.lingua(a.n, L), d: LAB.lingua(a.d, L), ic: String(i + 1).padStart(2, '0'), img: String(a.img || (g && g.src) || 'img/cat-tecnologie.webp') };
    }) : [
      { n: t2('Macchine xTool e primi settaggi', 'xTool machines and first setup', L), d: t2('Impostazioni iniziali, messa a punto e flusso di lavoro.', 'Initial setup, calibration and workflow.', L), ic: '01', img: 'img/cat-tecnologie.webp' },
      { n: t2('Materiali, test e parametri', 'Materials, tests and settings', L), d: t2('Come scegliere il materiale e impostare prove consapevoli.', 'Choosing materials and planning reliable tests.', L), ic: '02', img: 'img/cat-materiali.webp' },
      { n: t2('File, software e progettazione', 'Files, software and design', L), d: t2('Preparare un progetto e portarlo correttamente alla macchina.', 'Prepare a design and send it to the machine correctly.', L), ic: '03', img: 'img/cat-digitale.webp' },
      { n: t2('Tecniche creative laser', 'Creative laser techniques', L), d: t2('Incisione, taglio e idee per sviluppare nuove creazioni.', 'Engraving, cutting and ideas for new creations.', L), ic: '04', img: 'img/3.webp' },
      { n: t2('Dal progetto al prodotto', 'From project to finished product', L), d: t2('Materiali, prototipazione, finitura e presentazione.', 'Materials, prototyping, finishing and presentation.', L), ic: '05', img: 'img/8.webp' },
      { n: t2('Organizzare il laboratorio', 'Running a workshop', L), d: t2('Costi, tempi e metodo per rendere più ordinato il lavoro.', 'Costs, timing and methods for a more organised workflow.', L), ic: '06', img: 'img/cat-b2b.webp' }
    ];
    box.innerHTML = `
      <div class="lab-blocco lab-vuoto academy-request">
        <p class="lab-p">${esc(LAB.lingua(intro.vuoto, L))}</p>
        <div class="academy-paths-head">
          <span class="eyebrow">${t2('Aree formative su richiesta', 'Training topics on request', L)}</span>
          <p class="lab-p">${t2('Scegli un tema e costruiremo la richiesta intorno alla tua macchina, al tuo livello e a ciò che vuoi realizzare.', 'Choose a topic and we will shape the request around your machine, experience and goals.', L)}</p>
        </div>
        <div class="vert-grid academy-topic-grid">
          ${aree.map(a => `
            <a class="vert-card academy-topic-card" href="${via('/quote')}" data-nav="quote">
              <span class="lab-course-cover"><img src="${via('/' + a.img)}" alt="${esc(a.n)} — ${t2('immagine illustrativa', 'illustrative photograph', L)}" width="500" height="320" loading="lazy" decoding="async"><span class="sample-label">${t2('Percorso su richiesta', 'Training on request', L)}</span></span>
              <span class="academy-topic-index">${a.ic}</span>
              <b>${esc(a.n)}</b>
              <span class="vert-sub">${esc(a.d)}</span>
              <span class="vert-go">${t2('Chiedi informazioni', 'Ask for details', L)} <i class="arr">→</i></span>
            </a>`).join('')}
        </div>
        <p class="academy-note">${t2('Percorsi da concordare: nessun prezzo o calendario viene mostrato finché non è confermato.', 'Training is arranged individually: no price or schedule is shown until confirmed.', L)}</p>
        <div class="hero-ctas lab-ctas">
          <button class="btn btn-primary magnetic" data-action="go" data-arg="quote">
            ${t2('Richiedi un percorso su misura', 'Request a tailored learning path', L)} <span class="arr">→</span></button>
          <a class="btn btn-ghost magnetic" href="${via('/demo')}" data-nav="demo">${t2('Prova prima una macchina', 'Try a machine first', L)}</a>
        </div>
      </div>`;
    return;
  }

  box.innerHTML = '<div class="vert-grid">' + lista.map(c => `
    <a class="vert-card lab-card reveal" href="${via('/academy/' + esc(c.id))}">
      <span class="lab-n">${esc([LAB.lingua(c.durata, L), nomeCorso(D(), 'livelli', c.livello, L)].filter(Boolean).join(' · '))}</span>
      <b>${esc(LAB.lingua(c.n, L))}</b>
      <span class="vert-sub">${esc(LAB.lingua(c.sommario, L))}</span>
      <span class="vert-go">${esc(prezzoLab(c.prezzo, L))} <i class="arr">→</i></span>
    </a>`).join('') + '</div>';
}

export function renderCorso(id, L) {
  const pagina = $('corsoPage'), hero = document.querySelector('#page-academy .phero');
  if (!pagina) return;
  const d = D();
  const c = id ? LAB.corso(d, id) : null;
  if (!c) { pagina.hidden = true; pagina.innerHTML = ''; if (hero) hero.hidden = false; return; }

  if (hero) hero.hidden = true;
  pagina.hidden = false;
  const mac = c.macchina ? LAB.modello(d, c.macchina) : null;
  const tec = c.tecnologia ? LAB.tecnologia(d, c.tecnologia) : null;

  pagina.innerHTML = `
    <nav class="vert-back"><a href="${via('/academy')}" data-nav="academy">← ${t2('Tutti i corsi', 'All courses', L)}</a></nav>
    <span class="eyebrow">INGLY Academy</span>
    <h1 class="h2" style="font-size:clamp(2.2rem,5vw,3.6rem)">${esc(LAB.lingua(c.n, L))}</h1>
    <p class="sub">${esc(LAB.lingua(c.sommario, L))}</p>
    ${LAB.lingua(c.descrizione, L) ? `<p class="vert-intro">${esc(LAB.lingua(c.descrizione, L))}</p>` : ''}
    ${chips([LAB.lingua(c.durata, L), nomeCorso(D(), 'livelli', c.livello, L), nomeCorso(D(), 'formati', c.formato, L), c.lezioni ? c.lezioni + ' ' + t2('lezioni', 'lessons', L) : ''].filter(Boolean))}

    <div class="lab-griglia">
      ${elenco(t2('A chi è rivolto', 'Who it is for', L), LAB.listaLingua(c.aChi, L))}
      ${elenco(t2('Cosa saprai fare', 'What you will be able to do', L), LAB.listaLingua(c.obiettivi, L))}
      ${elenco(t2('Requisiti', 'Requirements', L), LAB.listaLingua(c.requisiti, L))}
      ${elenco(t2('Materiali', 'Materials', L), LAB.listaLingua(c.materiali, L))}
    </div>

    ${(c.programma || []).length ? `<h3 class="vert-tit">${t2('Programma', 'Programme', L)}</h3>
      <div class="b2b-cards">${c.programma.map((p, i) => `
        <div class="rcard reveal" style="transition-delay:${i * .06}s">
          <span class="lab-n">${String(i + 1).padStart(2, '0')}</span>
          <h3 class="lab-h3">${esc(LAB.lingua(p.t, L))}</h3>
          <p class="lab-p">${esc(LAB.lingua(p.d, L))}</p></div>`).join('')}</div>` : ''}

    ${mac || tec ? `<h3 class="vert-tit">${t2('Su cosa si lavora', 'What you work on', L)}</h3>
      <div class="vert-grid">
        ${mac ? `<a class="vert-card lab-card" href="${esc(via(LAB.viaMacchina(mac)))}"><b>${esc(LAB.lingua(mac.n, L))}</b>
          <span class="vert-sub">${esc(LAB.lingua(mac.ruolo, L))}</span>
          <span class="vert-go">${t2('La macchina', 'The machine', L)} <i class="arr">→</i></span></a>` : ''}
        ${tec ? `<a class="vert-card lab-card" href="${via('/tecnologie/' + esc(tec.id))}"><b>${esc(LAB.lingua(tec.n, L))}</b>
          <span class="vert-sub">${esc(LAB.lingua(tec.sommario, L))}</span>
          <span class="vert-go">${t2('La tecnologia', 'The technology', L)} <i class="arr">→</i></span></a>` : ''}
      </div>` : ''}

    ${LAB.lingua(c.progetto, L) ? `<h3 class="vert-tit">${t2('Il progetto finale', 'The final project', L)}</h3>
      <p class="lab-p">${esc(LAB.lingua(c.progetto, L))}</p>` : ''}

    ${faqHtml(c.faq, L)}

    <div class="lab-prezzo-riga lab-ctas">
      <span class="lab-prezzo">${esc(prezzoLab(c.prezzo, L))}</span>
      ${c.prezzo != null
        ? `<button class="btn btn-primary magnetic" id="cAdd">${t2('Iscriviti', 'Enrol', L)} <span class="arr">→</span></button>`
        : `<button class="btn btn-primary magnetic" data-action="go" data-arg="quote">${t2('Richiedi informazioni', 'Ask for details', L)} <span class="arr">→</span></button>`}
    </div>`;

  $('cAdd')?.addEventListener('click', () => CART.addLab({
    tipo: 'corso', rif: 'corso:' + c.id, nome: LAB.lingua(c.n, L),
    meta: [LAB.lingua(c.durata, L), c.formato].filter(Boolean).join(' · '), icon: '◎'
  }, 1, c.prezzo));

  observeAll();
}

/* ---------- scheda macchina ---------- */

/* ---------- PAGINA DI LANCIO (novità xTool) ----------
   Apertura scura con foto grande e numeri chiave, video, specifiche
   ufficiali a griglia, chiusura con il consiglio di INGLY (host xTool Squad).
   Niente prezzi né ordini: INGLY non vende macchine. Tutto dai dati
   (Admin → Lab → Macchine). */
function paginaLancio(m, L) {
  const nv = m.novita || {};
  const g = LAB.fotoGalleria(m);
  const altre = (m.galleria || []).slice(1).filter(x => x && /^(?:img|assets\/images)\//.test(String(x.src || '')));
  const numeri = Array.isArray(nv.numeri) ? nv.numeri : [];
  const spec = (m.specificheUfficiali && m.specificheUfficiali.values) || [];
  const wa = waConsiglio(m, L);
  const uff = (m.fonte && m.fonte.url) || '';
  const nome = LAB.lingua(m.n, L);
  return `
  <nav class="vert-back"><a href="${via('/macchine')}" data-nav="macchine">← ${t2('Tutte le macchine', 'All machines', L)}</a></nav>
  <section class="lancio-hero">
    <div class="lancio-hero__testo">
      <span class="ingly-novita__badge">${esc(LAB.lingua(nv.etichetta, L) || t2('Novità', 'New', L))}</span>
      <h1>${esc(nome)}</h1>
      <p class="lancio-hero__ruolo">${esc(LAB.lingua(m.ruolo, L))}</p>
      <div class="lancio-hero__azioni">
        ${m.inOfficina && m.demoDisponibile ? `<a class="btn btn-primary" href="${via('/demo')}" data-nav="demo">${t2('Provala gratis a Palermo', 'Try it free in Palermo', L)} <span class="arr">→</span></a>` : ''}
        ${wa ? `<a class="btn ${m.inOfficina && m.demoDisponibile ? 'btn-ghost' : 'btn-primary'}" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${tCta(L)} <span class="arr">→</span></a>` : ''}
        ${uff ? `<a class="btn btn-ghost" href="${esc(uff)}" target="_blank" rel="noopener noreferrer">${t2('Pagina ufficiale xTool', 'Official xTool page', L)} ↗</a>` : ''}
      </div>
    </div>
    ${g ? `<figure class="lancio-hero__foto"><img src="${esc(/^https:\/\//.test(g.src) ? g.src : via('/' + g.src))}" alt="${esc(LAB.lingua(g.alt, L) || nome)}" fetchpriority="high" decoding="async"></figure>` : ''}
  </section>
  ${numeri.length ? `<ul class="lancio-numeri">${numeri.map(n => `<li><b>${esc(n.valore)}</b><span>${esc(LAB.lingua(n.etichetta, L))}</span></li>`).join('')}</ul>` : ''}
  ${nv.testo ? `<p class="lancio-intro">${esc(LAB.lingua(nv.testo, L))}</p>` : ''}

  ${(nv.video || []).length || altre.length ? `<section class="lancio-sez">
    <h2>${t2('Guardala lavorare', 'See it at work', L)}</h2>
    ${(videoNovita(nv, L) || '<div class="ingly-novita__video"></div>').replace('ingly-novita__video', 'ingly-novita__video lancio-video')
      .replace(/<\/div>$/, altre.map(x => `<figure><img src="${esc(via('/' + x.src))}" alt="${esc(LAB.lingua(x.alt, L))}" loading="lazy" decoding="async"><figcaption>${esc(LAB.lingua(x.alt, L))}</figcaption></figure>`).join('') + '</div>')}
  </section>` : ''}

  ${spec.length ? `<section class="lancio-sez">
    <h2>${t2('Specifiche ufficiali', 'Official specifications', L)}</h2>
    <dl class="lancio-spec">${spec.map(v => `<div><dt>${esc(t2(v.it, v.en, L))}</dt><dd>${esc(v.value)}</dd></div>`).join('')}</dl>
    ${m.specificheUfficiali.note ? `<p class="lancio-nota">${esc(LAB.lingua(m.specificheUfficiali.note, L))}</p>` : ''}
  </section>` : ''}

  <section class="lancio-chiusura">
    <div>
      <h2>${t2('È la macchina giusta per te?', 'Is it the right machine for you?', L)}</h2>
      <p>${t2('Siamo host ufficiale xTool Squad a Palermo: ti aiutiamo a scegliere il prodotto giusto con consigli, test sui tuoi materiali e demo, e ti seguiamo dopo con formazione, installazione e assistenza. L\'acquisto si fa sullo shop ufficiale xTool.', 'We are an official xTool Squad host in Palermo: we help you choose the right product with advice, tests on your materials and demos, and support you afterwards with training, commissioning and service. You buy it on the official xTool shop.', L)}</p>
    </div>
    <div class="lancio-hero__azioni">
      ${wa ? `<a class="btn btn-primary" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${t2('Scrivici su WhatsApp', 'Message us on WhatsApp', L)} <span class="arr">→</span></a>` : ''}
      <a class="btn btn-ghost" href="${via('/demo')}" data-nav="demo">${t2('Prenota una demo', 'Book a demo', L)}</a>
      <a class="btn btn-ghost" href="${via('/assistenza-xtool-palermo/')}">${t2('Assistenza xTool Palermo', 'xTool service in Palermo', L)}</a>
      ${uff ? `<a class="btn btn-ghost" href="${esc(uff)}" target="_blank" rel="noopener noreferrer">${t2('Pagina ufficiale xTool', 'Official xTool page', L)} ↗</a>` : ''}
    </div>
  </section>`;
}

export function renderMacchina(id, L, cardProdotto) {
  const pagina = $('macPage'), hero = document.querySelector('#page-macchine .phero');
  if (!pagina) return;
  const d = D();
  const m = id ? LAB.modello(d, id) : null;
  if (!m) { pagina.hidden = true; pagina.innerHTML = ''; if (hero) hero.hidden = false; return; }

  if (hero) hero.hidden = true;
  pagina.hidden = false;
  /* Novità xTool: pagina di lancio, non la scheda generica */
  if (m.novita && m.novita.stato) { pagina.innerHTML = paginaLancio(m, L); observeAll(); avviaVideo(pagina); return; }
  const tecs = LAB.tecnologieDiModello(d, m);
  const mats = LAB.materialiDiModello(d, m);
  const corsi = LAB.corsiDiMacchina(d, m.id);
  const dm = LAB.demo(d);
  const prods = mats.flatMap(x => LAB.prodottiDi(d, x, { max: 2 })).slice(0, 8);

  pagina.innerHTML = `
    <nav class="vert-back"><a href="${via('/macchine')}" data-nav="macchine">← ${t2('Tutte le macchine', 'All machines', L)}</a></nav>
    <span class="eyebrow">INGLY Machine Lab</span>
    <h1 class="h2" style="font-size:clamp(2.2rem,5vw,3.6rem)">${esc(LAB.lingua(m.n, L))}</h1>
    <p class="sub">${esc(LAB.lingua(m.ruolo, L))}</p>
    ${fotoMac(m, L, true)}
    ${bloccoNovita(m, L, true)}
    ${LAB.htmlGuida(m, L)}
    ${chips([
      m.inOfficina ? t2('In officina da noi', 'In our workshop', L) : t2('Assistenza e riparazione', 'Service and repair', L),
      m.assistenza ? t2('Host ufficiale xTool Squad', 'Official xTool Squad host', L) : ''
    ].filter(Boolean))}

    ${m.daCompletare ? `<p class="lab-nulla">${t2(
      'Le specifiche di questo modello non sono ancora state verificate da noi: su questa macchina diamo assistenza, e preferiamo non riportare numeri che non abbiamo misurato. Per i dati esatti scrivici.',
      'We have not yet verified this model\'s specifications ourselves. We service and repair it, and prefer not to quote figures we have not measured.', L)}</p>` : ''}

    ${m.specs && m.specs.sorgente ? `<h3 class="vert-tit">${t2('Specifiche', 'Specifications', L)}</h3>
      ${chips([m.specs.sorgente,
        m.specs.piano ? `${m.specs.piano.x} × ${m.specs.piano.y} ${m.specs.piano.unita || 'mm'}` : '',
        m.specs.velocitaMax || ''].filter(Boolean))}` : ''}
    ${m.specificheUfficiali ? `<section class="ingly-official-specs" aria-label="${t2('Dati ufficiali della macchina','Official machine specifications',L)}">
       <div class="ingly-official-specs__head">
         <strong>${esc(LAB.lingua(m.n,L))} · ${t2('specifiche ufficiali','official specifications',L)}</strong>
         <span>${t2('Fonte','Source',L)}: ${esc((m.fonte&&m.fonte.nome)||'xTool')}</span>
       </div>
       <dl class="ingly-official-specs__list">
         ${(m.specificheUfficiali.values||[]).map(v=>`<div><dt>${esc(t2(v.it,v.en,L))}</dt><dd>${esc(v.value)}</dd></div>`).join('')}
       </dl>
       <p class="ingly-official-specs__note">${esc(LAB.lingua(m.specificheUfficiali.note,L))}</p>
       <a class="ingly-official-specs__source" href="${esc(m.specificheUfficiali.source)}" rel="noopener noreferrer" target="_blank">
         ${t2('Apri documentazione ufficiale','Open official documentation',L)} ↗
       </a>
     </section>` : ''}

    ${tecs.length ? `<h3 class="vert-tit">${t2('Tecnologie', 'Technologies', L)}</h3>
      <div class="vert-grid">${tecs.map(t => tesseraTecnologia(t, L)).join('')}</div>` : ''}

    ${mats.length ? `<h3 class="vert-tit">${t2('Materiali che lavora', 'Materials it works', L)}</h3>
      <div class="vert-grid">${mats.slice(0, 6).map(x => tesseraMateriale(x, L, LAB.prodottiDi(d, x, { max: 0 }).length)).join('')}</div>` : ''}

    ${prods.length ? `<h3 class="vert-tit">${t2('Cosa ci si può realizzare', 'What can be made with it', L)}</h3>
      <div class="pgrid">${prods.map(p => cardProdotto(p)).join('')}</div>` : ''}

    ${corsi.length ? `<h3 class="vert-tit">${t2('Impara a usarla', 'Learn to use it', L)}</h3>
      <div class="vert-grid">${corsi.map(c => `
        <a class="vert-card lab-card" href="${via('/academy/' + esc(c.id))}"><b>${esc(LAB.lingua(c.n, L))}</b>
        <span class="vert-sub">${esc(LAB.lingua(c.sommario, L))}</span>
        <span class="vert-go">${esc(prezzoLab(c.prezzo, L))} <i class="arr">→</i></span></a>`).join('')}</div>` : ''}

    ${m.inOfficina && m.demoDisponibile && dm.attiva ? `
      <h3 class="vert-tit">${t2('Provala', 'Try it', L)}</h3>
      <div class="lab-blocco">
        <p class="lab-p">${t2(
          'Questa macchina è in officina e lavora tutti i giorni. Puoi vederla accesa e provarla su un pezzo tuo.',
          'This machine is in the workshop and runs every day. You can see it working and try it on a piece of yours.', L)}</p>
        <div class="hero-ctas lab-ctas">${ctaDemo(dm, L)}</div>
      </div>` : ''}

    <div class="hero-ctas lab-ctas">
      <button class="btn btn-ghost magnetic" data-action="go" data-arg="quote">
        ${t2('Assistenza su questa macchina', 'Service for this machine', L)} <span class="arr">→</span></button>
    </div>`;

  observeAll();
  avviaVideo(pagina);
}

/* ---------- demo ---------- */

/** CTA demo: privilegia il collegamento host ufficiale impostato nell'Admin.
 * Se il link non c'è, ripiega sui canali di contatto reali; mai su un calendario finto. */
function ctaDemo(dm, L) {
  if (!dm.attiva) return '';
  const cfg = (D().CONFIG || {});
  const demoCfg = cfg.demo || {};
  const bookingUrl = String(
    (demoCfg.attiva !== false && demoCfg.bookingUrl) ||
    (dm.prenotabile && dm.url) || ''
  ).trim();
  const label = esc(LAB.lingua(demoCfg.etichetta || dm.etichetta, L) ||
    t2('Richiedi la demo gratuita', 'Request the free demo', L));
  const wa = cfg.whatsapp || cfg.contatti?.whatsapp || '';
  const mail = cfg.email || cfg.contatti?.email || 'inglydesign@gmail.com';
  const external = demoCfg.esterno !== false;
  const subject = encodeURIComponent(LAB.lingua(demoCfg.etichetta || dm.etichetta, L) || 'Demo xTool INGLY DESIGN');

  if (bookingUrl) {
    return `
      <a class="btn btn-primary magnetic" href="${esc(bookingUrl)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label} <span class="arr">→</span></a>
      ${wa ? `<a class="btn btn-ghost magnetic" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${t2('Hai una domanda? Scrivici', 'Have a question? Message us', L)}</a>` : ''}
      <a class="btn btn-ghost magnetic" href="mailto:${esc(mail)}?subject=${subject}">${t2('Scrivi una email', 'Send an email', L)}</a>`;
  }

  return `
    ${wa ? `<a class="btn btn-primary magnetic" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">${t2('Scrivici su WhatsApp', 'Message us on WhatsApp', L)} <span class="arr">→</span></a>` : ''}
    <a class="btn btn-ghost magnetic" href="mailto:${esc(mail)}?subject=${subject}">${t2('Scrivi una email', 'Send an email', L)}</a>`;
}

/* Una macchina da provare: la foto in un riquadro, così si capisce subito di
   quale si parla, e accanto la prenotazione già intestata a quella macchina. */
function waDemo(m, L) {
  const base = String((D().CONFIG || {}).whatsapp || '').split('?')[0];
  if (!/^https:\/\/wa\.me\//.test(base)) return '';
  const nome = LAB.lingua(m.n, L) + versioniDemo(m).map(v => ' ' + v.potenza).join(' /');
  return base + '?text=' + encodeURIComponent(L === 'en'
    ? `Hi INGLY DESIGN, I'd like to book a free demo of the ${nome} in Palermo.`
    : `Ciao INGLY DESIGN, vorrei prenotare una demo gratuita della ${nome} a Palermo.`);
}
const versioniDemo = m => ((m.demo && m.demo.varianti) || [])
  .map(id => (m.variantiLaser || []).find(v => v && v.id === id)).filter(Boolean);

function cartaDemo(m, dm, L) {
  const nome = LAB.lingua(m.n, L);
  const scheda = via(LAB.viaMacchina(m));
  const foto = LAB.fotoDemo(D(), m);
  const vers = versioniDemo(m);
  const prenota = String(((D().CONFIG || {}).demo || {}).bookingUrl || dm.url || '').trim();
  const wa = waDemo(m, L);
  const primario = prenota || wa;
  const tag = LAB.lingua(m.demo && m.demo.tag, L);
  const n = foto.length;
  const altDi = (x, i) => LAB.lingua(x.alt, L) || (i === 0
    ? t2(`${nome}: macchina disponibile per la demo gratuita a Palermo`, `${nome}: machine available for a free demo in Palermo`, L)
    : nome);
  /* la prima foto è la macchina: se manca il file, al suo posto il disegno;
     le altre, se non arrivano, spariscono dallo scorrimento insieme al loro punto */
  const slides = foto.map((x, i) => {
    const src = /^https:\/\//.test(x.src) ? x.src : via('/' + x.src);
    const errore = i === 0
      ? `this.onerror=null;this.src='${esc(via('/assets/images/xtool-lab-default.svg'))}'`
      : `var s=this.closest('.demo-slide'),b=s&&s.closest('.demo-slider');if(b){var p=b.querySelector('[data-vai=&quot;${i}&quot;]');if(p)p.remove()}if(s)s.remove();if(b&&b.querySelectorAll(&quot;.demo-slide&quot;).length<2)b.classList.add(&quot;demo-slider--una&quot;)`;
    return `<a class="demo-slide${x.copri ? ' demo-slide--copri' : ''}" data-i="${i}" href="${esc(scheda)}" data-nav="macchine" tabindex="-1"${n > 1 ? ` role="group" aria-roledescription="${t2('foto', 'slide', L)}" aria-label="${i + 1} / ${n}"` : ''}>
        <img src="${esc(src)}" alt="${esc(altDi(x, i))}" width="640" height="480" loading="lazy" decoding="async" onerror="${errore}"></a>`;
  }).join('');
  const comandi = n > 1 ? `
      <button type="button" class="demo-slider__freccia demo-slider__freccia--prima" data-action="demo-slide" data-dir="-1" aria-label="${t2('Foto precedente', 'Previous photo', L)}">‹</button>
      <button type="button" class="demo-slider__freccia demo-slider__freccia--dopo" data-action="demo-slide" data-dir="1" aria-label="${t2('Foto successiva', 'Next photo', L)}">›</button>
      <div class="demo-slider__punti">${foto.map((_, i) => `<button type="button" data-action="demo-slide" data-vai="${i}" aria-label="${t2('Foto', 'Photo', L)} ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div>` : '';
  return `<article class="demo-mac reveal">
    <div class="demo-mac__foto demo-slider"${n > 1 ? ` aria-roledescription="${t2('scorrimento foto', 'photo carousel', L)}" aria-label="${esc(t2('Foto della', 'Photos of the', L) + ' ' + nome)}"` : ''}>
      <div class="demo-slider__pista">${slides || `<a class="demo-slide" href="${esc(scheda)}" data-nav="macchine" tabindex="-1"><img src="${esc(via('/assets/images/xtool-lab-default.svg'))}" alt="" width="640" height="480"></a>`}</div>${comandi}
      ${m.novita && m.novita.stato ? `<span class="demo-mac__nuova">${t2('Novità', 'New', L)}</span>` : ''}
    </div>
    <div class="demo-mac__corpo">
      ${tag ? `<span class="demo-mac__tag">${esc(tag)}</span>` : ''}
      <h4><a href="${esc(scheda)}" data-nav="macchine">${esc(nome)}</a></h4>
      ${vers.length ? `<ul class="demo-mac__versioni" aria-label="${t2('Versioni da provare', 'Versions to try', L)}">${vers.map(v => `<li>${esc(v.potenza)}</li>`).join('')}</ul>` : ''}
      <p>${esc(LAB.lingua(m.ruolo, L))}</p>
      <div class="demo-mac__azioni">
        ${primario ? `<a class="btn btn-primary" href="${esc(primario)}" target="_blank" rel="noopener noreferrer">${t2('Prenota la demo', 'Book the demo', L)} <span class="arr">→</span></a>` : ''}
        ${prenota && wa ? `<a class="demo-mac__link" href="${esc(wa)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
        <a class="demo-mac__link" href="${esc(scheda)}" data-nav="macchine">${t2('La scheda', 'Details', L)} →</a>
      </div>
    </div>
  </article>`;
}

/* ---------- scorrimento foto nei riquadri ----------
   Frecce e punti passano dalla delega di main.js (data-action="demo-slide");
   il dito scorre da solo grazie allo scroll-snap. Un solo ascoltatore per lo
   scorrimento e un solo timer per l'avanzamento automatico, che si ferma con
   il puntatore sopra, con il focus dentro, fuori schermo o con movimento ridotto. */
const slidesDi = b => [...b.querySelectorAll('.demo-slide')];
function indiceDi(b) {
  const pista = b.querySelector('.demo-slider__pista'), sl = slidesDi(b);
  if (!pista || !sl.length) return 0;
  let k = 0, best = Infinity;
  sl.forEach((s, i) => { const d = Math.abs(s.offsetLeft - pista.scrollLeft); if (d < best) { best = d; k = i; } });
  return k;
}
function vaiA(b, k, morbido = true) {
  const pista = b.querySelector('.demo-slider__pista'), sl = slidesDi(b);
  if (!pista || !sl.length) return;
  const i = ((k % sl.length) + sl.length) % sl.length;
  const ridotto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  pista.scrollTo({ left: sl[i].offsetLeft, behavior: morbido && !ridotto ? 'smooth' : 'auto' });
  /* il punto giusto si accende subito, senza aspettare la fine dello scorrimento */
  b.querySelectorAll('.demo-slider__punti button').forEach(p => {
    if (p.dataset.vai === sl[i].dataset.i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
  });
}
function segnaPunto(b) {
  const sl = slidesDi(b), att = sl[indiceDi(b)];
  b.querySelectorAll('.demo-slider__punti button').forEach(p => {
    if (att && p.dataset.vai === att.dataset.i) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
  });
}
export function scorriDemo(el) {
  const b = el && el.closest('.demo-slider');
  if (!b) return;
  b.dataset.toccato = '1';
  if (el.dataset.vai != null) {
    const k = slidesDi(b).findIndex(s => s.dataset.i === el.dataset.vai);
    if (k >= 0) vaiA(b, k);
  } else vaiA(b, indiceDi(b) + (+el.dataset.dir || 1));
}
let timerDemo = null;
function avviaScorrimento(box) {
  if (!box.dataset.slider) {
    box.dataset.slider = '1';
    let t = null;
    box.addEventListener('scroll', e => {
      const b = e.target.closest && e.target.closest('.demo-slider');
      if (!b) return;
      clearTimeout(t); t = setTimeout(() => segnaPunto(b), 150);
    }, true);
    box.addEventListener('scrollend', e => {
      const b = e.target.closest && e.target.closest('.demo-slider');
      if (b) segnaPunto(b);
    }, true);
  }
  const ridotto = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (timerDemo || ridotto) return;
  timerDemo = setInterval(() => {
    if (document.hidden) return;
    document.querySelectorAll('#labDemo .demo-slider').forEach(b => {
      if (b.dataset.toccato || slidesDi(b).length < 2 || b.matches(':hover') || b.contains(document.activeElement)) return;
      const r = b.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      vaiA(b, indiceDi(b) + 1);
    });
  }, 4500);
}

export function renderDemo(L) {
  const box = $('labDemo');
  if (!box) return;
  const d = D();
  const dm = LAB.demo(d);
  const prova = LAB.macchineDaProvare(d);
  const tecs = LAB.tecnologie(d);

  const passi = [
    [t2('Scegli e prenota', 'Pick and book', L), t2('Scegli la macchina qui sopra e prenota dalla Demo Room di xTool Support, la pagina ufficiale xTool, oppure scrivici su WhatsApp.', 'Pick the machine above and book through the xTool Support Demo Room, the official xTool page, or message us on WhatsApp.', L)],
    [t2('Organizziamo la demo', 'Arrange the demo', L), t2('Confermiamo disponibilità, modalità e luogo prima dell’incontro. Puoi portarci un disegno, una foto o un progetto.', 'We confirm availability, format and venue before the session. Bring a drawing, photo or project if you like.', L)],
    [t2('Prova', 'Try it', L), t2('La macchina lavora davanti a te, sul tuo materiale quando si può.', 'The machine works in front of you, on your material where possible.', L)],
    [t2('Chiedi', 'Ask', L), t2('Costi, tempi, cosa non sa fare. Soprattutto cosa non sa fare.', 'Costs, times, what it cannot do. Above all what it cannot do.', L)],
    [t2('Decidi', 'Decide', L), t2('Con calma, anche dopo. Non si vende niente in quell\'ora.', 'In your own time. Nothing is sold in that hour.', L)]
  ];

  box.innerHTML = `
    ${dm.gratuita ? `<p class="lab-gratis">${t2('La demo è gratuita.', 'The demo is free.', L)}</p>` : ''}

    <div class="hero-ctas lab-ctas">${ctaDemo(dm, L)}</div>
    ${!dm.prenotabile && dm.attiva ? `<p class="lab-nulla">${t2(
      'Il calendario online non è ancora collegato: per ora si fissa scrivendo, ed è anche il modo più veloce per dirci cosa vuoi provare.',
      'The online calendar is not connected yet: for now we arrange it by message, which is also the fastest way to tell us what you want to try.', L)}</p>` : ''}

    ${chips([LAB.lingua(dm.luogo, L), LAB.lingua(dm.durata, L)].filter(Boolean))}
    ${LAB.lingua(dm.note, L) ? `<p class="lab-p">${esc(LAB.lingua(dm.note, L))}</p>` : ''}

    ${prova.length ? `<section class="demo-macchine" aria-labelledby="demoMacTit">
      <h3 class="vert-tit" id="demoMacTit">${t2('Le macchine che puoi provare', 'The machines you can try', L)}</h3>
      <p class="lab-p">${t2(
        `${prova.length} macchine xTool accese nel nostro laboratorio di Palermo. Guarda la foto, scegli quella che ti interessa e prenota: la demo è gratuita, in laboratorio oppure online.`,
        `${prova.length} xTool machines running in our Palermo workshop. Look at the photo, pick the one you want and book: the demo is free, in the workshop or online.`, L)}</p>
      <div class="demo-mac-grid">${prova.map(m => cartaDemo(m, dm, L)).join('')}</div>
      <p class="lab-p">${t2(
        'Sul resto della gamma xTool diamo consigli e assistenza come host ufficiale xTool Squad, ma provarle qui non si può.',
        'On the rest of the xTool range we give advice and support as an official xTool Squad host, but those cannot be tried here.', L)}</p>
    </section>` : ''}

    ${tecs.length ? `<h3 class="vert-tit">${t2('Cosa puoi vedere lavorare', 'What you can see working', L)}</h3>
      ${chips(tecs.map(t => LAB.lingua(t.n, L)))}` : ''}

    <h3 class="vert-tit">${t2('Come funziona', 'How it works', L)}</h3>
    <div class="b2b-cards">${passi.map(([t, dd], i) => `
      <div class="rcard reveal" style="transition-delay:${i * .06}s">
        <span class="lab-n">${String(i + 1).padStart(2, '0')}</span>
        <h3 class="lab-h3">${esc(t)}</h3>
        <p class="lab-p">${esc(dd)}</p></div>`).join('')}</div>

    ${faqHtml(LAB.FAQ_DEMO, L)}

    <p class="lab-p">${t2('Cerchi assistenza su una macchina che hai già?', 'Need support on a machine you already own?', L)}
      <a href="${via('/assistenza-xtool-palermo/')}">${t2('Assistenza xTool in Italia e in Europa', 'xTool support in Italy and Europe', L)} →</a></p>

    <div class="hero-ctas lab-ctas">${ctaDemo(dm, L)}</div>`;

  observeAll();
  avviaScorrimento(box);
}
