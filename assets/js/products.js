/* ============ PRODUCTS (modulo) ============
   Catalogo, shop (filtri/ricerca/ordinamento), pagina prodotto con
   configuratore e prezzo live, digitale, carrello, wishlist. */
import { $, T, eur, imgTag, imgV, srcsetFor, focalOf, fotoDisponibili, icon, toast, L, esiste as esisteFoto, variantsOf } from './utils.js';
import {openFocusLayer,closeFocusLayer} from './accessibility.js';

import { testoProva } from './pagine-seo.js';

/* I titoli del portfolio li scrive una persona nell'Admin: entrano in un
   attributo alt e in una didascalia, quindi passano da qui. */
const esc = t => String(t == null ? '' : t)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
import { refTag, onOrderPlaced } from './referral.js';
import * as PR from './prezzi.js';
import * as VAR from './varianti.js';
import * as VA from './vetrina-auto.js';
import { descHtml } from './testo-ricco.js';
import * as CM from './commerce.js';
import * as VD from './vendita-diretta.js';
import {canAddUnits,reconcileStock,trackedStock,reservedUnits} from './stock-guards.js';
import * as CL from './collezioni.js';
import { statoCatalogo, htmlAvvisoVetrina } from './catalogo-stato.js';
import { htmlConfronto, initPrimaDopo } from './prima-dopo.js';
import { applicaAtmosfera } from './atmosfere.js';
import { applicaMosaico } from './hero-mosaico.js';
import { inCategoria, inUnaCategoria, inSottocategoria } from './tag-prodotti.js';
import { applicaRecensioneGoogle } from './social.js';
const { MAT_ART, MATN, CATS, P, DIG, CONFIG } = window.INGLY;

/* Con l'interruttore dei prezzi spento ogni cifra diventa «Prezzo su
   richiesta» e le azioni d'acquisto diventano richieste di preventivo.
   Passano tutte da qui: se un punto dimenticasse di usarle, mostrerebbe un
   prezzo che il resto del sito sta nascondendo. */
const prezziVisibili = () => PR.mostraPrezzi(CONFIG);
const prezzo  = v => PR.testoPrezzo(v, CONFIG, { L, eur });
const suRichiesta = () => PR.etichetta(CONFIG, L);
/* un prodotto acquistabile mostra il suo prezzo anche se gli altri sono a preventivo */
const visP = p => prezziVisibili() || VD.vendibile(CONFIG, p);
const prezzoP = (v, p) => visP(p) ? eur(v) : prezzo(v);
/* materiale sempre risolvibile: MAT_ART[mat] mancante faceva crollare l'intero sito */
const matArt = m => MAT_ART[m] || MAT_ART[Object.keys(MAT_ART)[0]] || { bg:'#3a2f26,#6b543e' };
import { go, BASE } from './navigation.js';
import { CAT_MX, UNIVERSALE, schedeMacchine, htmlMacchine, htmlXtoolAgg, perMacchina } from './macchine-xtool.js';
import { urlProdotto } from './indirizzo-prodotto.js';

/* ---- stato ---- */
export const F={cat:new Set(),mat:new Set(),sub:new Set(),coll:'',mx:''};
/* «Quale xTool hai?»: la macchina scelta (F.mx) e il filtro che la applica.
   Una macchina che non esiste più (o la categoria spenta) non filtra nulla. */
function macchinaScelta(){
  if(!F.mx) return null;
  const c=CATS.find(k=>k&&k.id===CAT_MX); if(!c) return null;
  const m=F.mx===UNIVERSALE?{id:UNIVERSALE}:(c.macchine||[]).find(x=>x&&x.id===F.mx);
  return m?{c,m}:null;
}
const passaMacchina=x=>{const s=macchinaScelta();return !s||(inCategoria(x,CAT_MX,CATS)&&perMacchina(x,s.m,s.c))};
const VIS = () => P.filter(x=>!x.hidden);   /* prodotti visibili sul sito */
/* Tag (tag-prodotti.js): un prodotto compare anche nelle categorie e
   sottocategorie dei suoi tag. La sottocategoria scelta vale per la categoria
   selezionata (una sola); senza categoria scelta conta la principale. */
function inSubScelta(x,subSet){
  if(!subSet||!subSet.size) return true;
  const c=F.cat.size===1?[...F.cat][0]:x.cat;
  return [...subSet].some(n=>inSottocategoria(x,c,n,CATS));
}
let cart=[], cur=P[0], sel={qty:1}, collCur='best-seller', SORT='rel', RV=[];
/* wish è in wishlist.js come source-of-truth; qui leggiamo localStorage per il render */
const lsWish=()=>{try{return new Set(JSON.parse(localStorage.getItem('ingly_wish')||'[]'))}catch(e){return new Set()}}

/* Luminanza del primo colore del gradiente → testo scuro su sfondi chiari.
   Risolve alla radice il problema dei titoli illeggibili (niente più flag manuali). */
export function isLightBg(bg){
  if(!bg) return false;
  const m=String(bg).match(/#([0-9a-f]{6})/i);
  if(!m) return false;
  const n=parseInt(m[1],16), r=(n>>16)&255, g=(n>>8)&255, b=n&255;
  return (0.2126*r+0.7152*g+0.0722*b)/255 > 0.62;
}

/* ---- categorie (bento home) ---- */
function catCount(id){return VIS().filter(x=>inCategoria(x,id,CATS)).length}
/* ===== THEME ENGINE =====
   Sceglie il tema attivo: se la programmazione automatica è accesa vince il tema
   stagionale in finestra con priorità più alta, altrimenti quello selezionato a mano. */
export function activeTheme(){
  const TH=(window.INGLY&&window.INGLY.THEMES)||{};
  const list=Array.isArray(TH.temi)?TH.temi:[];
  if(!list.length) return null;
  if(TH.auto!==false){
    const d=new Date();
    const md=String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const inWin=(a,b)=>{ if(!a||!b) return false; return a<=b ? (md>=a&&md<=b) : (md>=a||md<=b); };
    const cand=list.filter(t=>t.stato==='attivo'&&inWin(t.dal,t.al))
                   .sort((x,y)=>(y.prio||0)-(x.prio||0));
    if(cand.length) return cand[0];
  }
  return list.find(t=>t.id===TH.attivo)||null;
}
export function applyThemeAccent(){
  const t=activeTheme();
  const root=document.documentElement;
  /* colori della modalità scura secondo la stagione (Admin → Temi → Atmosfera del sito) */
  try { applicaAtmosfera(CONFIG, root); } catch (e) { console.error('[INGLY] atmosfera', e); }
  /* mosaico di foto dietro al titolo della home (Admin → Temi e sfondi) */
  try { applicaMosaico(CONFIG); } catch (e) { console.error('[INGLY] mosaico', e); }
  try { applicaRecensioneGoogle(CONFIG); } catch (e) { console.error('[INGLY] recensione Google', e); }
  /* Il tema stagionale può cambiare artwork e decorazioni, mai l'identità.
     La palette principale resta INGLY: blu notte, blu luce, oro champagne.
     Questo evita che Halloween/Natale o una campagna cambino il colore di
     sfondo, pulsanti, menu e card in tutto il sito. */
  const palette = ['#0D2043','#4778BD','#C8AD77'];
  const base = palette[0];
  const primary = palette[1];
  const accent = palette[2];
  const buttonInk = '#10203B';
  const rgba = (color,opacity) => {
    const n=parseInt(color.slice(1),16);
    return 'rgba('+((n>>16)&255)+', '+((n>>8)&255)+', '+(n&255)+', '+opacity+')';
  };
  const tokens = {
    '--theme-base': base,
    '--theme-primary': primary,
    '--theme-accent': accent,
    '--theme-button-ink': buttonInk,
    '--blue': primary,
    '--blue-hi': primary,
    '--laser': accent,
    '--spark': accent,
    '--theme-line': rgba(primary,.24),
    '--theme-glow': rgba(accent,.18)
  };
  Object.entries(tokens).forEach(([key,value])=>{
    if(t && value) root.style.setProperty(key,value);
    else root.style.removeProperty(key);
  });
  if(t) root.setAttribute('data-theme',t.id); else root.removeAttribute('data-theme');
  /* Lo stesso artwork scelto dall'Admin accompagna hero, CTA e texture dello
     sfondo. Se il tema non ha uno stile generato, si mantiene il look base. */
  if(t&&t.bg&&window.INGLY_ART){
    root.style.setProperty('--theme-bg',window.INGLY_ART.css(t.bg,palette,t.id+'-page'));
    root.classList.add('has-theme-bg');
  }else{
    root.style.removeProperty('--theme-bg');
    root.classList.remove('has-theme-bg');
  }
}
export function renderCats(){
  $('catBento').innerHTML=CATS.map(c=>{
    const light=isLightBg(c.bg);
    const dark=light?'color:#141830':'';
    const cnt=c.go?'':`<span class="cnt">${catCount(c.id)}</span>`;
    const act=c.go?`data-action="go" data-arg="${c.go}"`:`data-action="go-shop" data-arg="${c.id}"`;
    const th=activeTheme();
    const art=(th&&th.art&&th.art[c.id])||c.img;
    /* nessuna foto caricata ma il tema ha uno stile grafico → sfondo vettoriale generato */
    const gen=(!art&&th&&th.bg&&window.INGLY_ART)?window.INGLY_ART.css(th.bg,['#0D2043','#4778BD','#C8AD77'],th.id+'-'+c.id):'';
    const ph=art?`<img class="bimg" src="${imgV(art)}"${srcsetFor(art)}${focalOf(art)} alt="" loading="lazy" onerror="this.remove()">`:'';
    /* Lo sfondo generato viaggia in una VARIABILE CSS, non in background-image inline:
       scrivere altre proprietà su element.style riserializza l'attributo e farebbe
       sparire un data-URI lungo. La regola .bcard--gen lo applica dal CSS. */
    return `<div class="bcard ${c.big?'b-lg':''} ${c.w?'b-w':''} ${light&&!art&&!gen?'bcard--light':''} ${(art||gen)?'bcard--photo':''} ${gen?'bcard--gen':''} reveal" style="${gen?`--card-bg:${gen};`:(c.bg?'background:'+c.bg+';':'')}${(art||gen)?'':dark}" ${act} role="link" tabindex="0">
      ${ph}<span class="ic">${icon(c.icon, c.ic)}</span>${cnt}<h3>${c.n[L]}</h3><p style="${light&&!c.img?'color:#4a4f6b':''}">${c.s[L]}</p></div>`}).join('');
}

/* ---- recensioni VERE ----
   Prima ogni scheda mostrava ★★★★★ con il numero `rev` dei dati, e la scheda
   prodotto un voto «4.8» fisso e una ripartizione per stelle inventata a
   partire da quel numero. Nessuna di quelle recensioni esisteva: mostrarle è
   una pratica commerciale scorretta (Codice del Consumo, direttiva Omnibus).
   Ora contano solo le recensioni verificate (vf) e collegate al prodotto (pid)
   in content.json → REVIEWS. Nessuna recensione = nessuna stella. */
export const recensioniDi=p=>((window.INGLY&&window.INGLY.REVIEWS)||[]).filter(r=>r&&r.vf===true&&p&&String(r.pid)===String(p.id));
export const mediaRecensioni=lista=>lista.length?Math.round(lista.reduce((s,r)=>s+Math.max(1,Math.min(5,+r.st||5)),0)/lista.length*10)/10:0;
const stelle=v=>'★'.repeat(Math.round(v))+'☆'.repeat(5-Math.round(v));

/* ---- card prodotto ---- */
function stockBadge(x){
  if(x.stock===undefined||x.stock===null)return '';
  if(x.stock===0)return `<span class="ptag" style="background:#dc2626;top:auto;bottom:8px">${L==='it'?'Esaurito':'Sold out'}</span>`;
  if(x.stock<=3)return `<span class="ptag y" style="top:auto;bottom:8px">${L==='it'?'Ultimi '+x.stock:'Only '+x.stock+' left'}</span>`;
  return '';}
/* esportata perché le pagine di settore mostrano gli stessi prodotti del
   catalogo: una sola tessera, così restano identiche ovunque */
/* NOTA sul segnaposto delle schede senza fotografia.
   43 prodotti visibili su 63 non hanno una foto — né in `img`, né come
   `img/<id>.webp`, né in gallery: non esiste proprio, in nessuna parte del
   progetto. Ho provato a riempire quel vuoto con una trama generata dal
   motore grafico del sito, scelta dal materiale. Il risultato era PEGGIO
   dell'originale: i pattern dipingono un fondo pieno e spengono il
   gradiente del materiale, lasciando una tessera piatta e fangosa.
   Il segnaposto attuale — gradiente del materiale più icona — è pulito e
   leggibile. Quello che manca non è un effetto grafico: sono 43
   fotografie, e inventarle sarebbe mostrare al cliente un pezzo che non
   riceverà. */

/* Al posto dell'emoji del prodotto: l'icona disegnata della sua categoria
   (set SVG del sito). Si vede solo quando manca la foto. */
function artIcona(x){const c=CATS.find(k=>k.id===x.cat);return icon(c&&c.icon,'','art-ic')}
/* Il titolo nella scheda: la parte prima di « | » (e di « - » se resta lungo).
   I titoli completi, scritti per Google, restano nella pagina prodotto. */
export function titoloBreve(t){
  let s=String(t||'').split(' | ')[0].trim();
  if(s.length>48&&s.includes(' - ')) s=s.split(' - ')[0].trim();
  return s;
}
/* le prime foto dello Shop si chiedono subito solo se lo Shop si vede: su
   una scheda prodotto la griglia (nascosta) rubava banda alla foto grande */
const shopAperto=()=>!!document.querySelector('#page-shop.active');
export function card(x,pos){const a=matArt(x.mat);
  const foto=imgTag(x,typeof pos==='number'?pos:99);
  /* la seconda foto vera del prodotto, se c'è: compare al passaggio del mouse.
     Classe diversa da .pimgph (regola 1: niente animation sulle foto prodotto) */
  /* 2026-12-01: solo con il mouse. Su telefono e tablet il passaggio del
     mouse non esiste: la seconda foto si scaricava (una per scheda) senza
     essere mai vista, rubando banda alle foto principali dello Shop. */
  const conMouse=typeof matchMedia==='function'&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  const alt2=conMouse?fotoDisponibili(x)[1]:null;
  const foto2=alt2?`<img class="pimg-alt" src="${imgV(alt2)}"${srcsetFor(alt2)}${focalOf(alt2)} alt="" aria-hidden="true" loading="lazy" decoding="async" onerror="this.remove()">`:'';
  return `<article class="pcard reveal in" data-component="product-card" data-action="open-product" data-id="${x.id}">
    <button type="button" class="pcard-open" aria-label="${L==='it'?'Apri prodotto':'Open product'}: ${esc(x.n[L]||x.n.it)}" data-action="open-product" data-id="${x.id}"></button>
    <div class="pimg" style="background:${a.bg}">
      ${x.tag?`<span class="ptag ${x.tag==='Limited'?'y':x.tag==='B2B'?'b':''}">${x.tag}</span>`:''}
      <button class="wish ${lsWish().has(x.id)?'on':''}" aria-label="Wishlist" data-action="wish" data-id="${x.id}"><svg viewBox="0 0 24 24"><path d="M19 14c1.5-1.5 2-3.2 2-5a5 5 0 0 0-9-3 5 5 0 0 0-9 3c0 1.8.5 3.5 2 5l7 7z"/></svg></button>
      <div class="art">${artIcona(x)}</div>${foto}${foto2}${stockBadge(x)}${(x.imgIndicativa&&foto)?`<span class="pindic">${T('imgIndicativa')||'Immagine indicativa'}</span>`:''}
      ${(x.stock===0||!visP(x))?'':`<button class="qadd" data-action="${VAR.haScelte(x)?'open-product':'quick-add'}" data-id="${x.id}">${VAR.haScelte(x)?T('shopScegli')+' →':'+ '+eur(x.price)}</button>`}
    </div>
    <div class="pbody"><span class="mat">${(MATN[x.mat]&&MATN[x.mat][L])||x.mat|| (L==='it'?'Materiale da definire':'Material to be confirmed')} · ${((CATS.find(c=>c.id===x.cat)||{}).n||{})[L]||''}</span><h3 title="${esc(x.n[L])}">${titoloBreve(x.n[L])}</h3>
    <div class="prow"><span class="price${visP(x)?'':' price--rich'}">${(visP(x)&&VAR.haFascia(x))?'<small class="price-da">'+T('shopDa')+'</small> ':''}${prezzoP(x.price,x)}</span>${(()=>{const rv=recensioniDi(x);return rv.length?`<span class="stars" aria-label="${mediaRecensioni(rv)}/5">${stelle(mediaRecensioni(rv))} <span>(${rv.length})</span></span>`:''})()}</div></div></article>`}

export const currentProduct = () => cur;

/* ---- PERSONALIZZA ----
   I prodotti che il cliente può far suoi. Non è una lista a parte: è il
   campo `personalizzabile` che si spunta nell'Admin sulla scheda del
   prodotto. Nessuno dei 97 record lo dichiarava, e senza quel dato non si
   può dire quali pezzi si personalizzano — inventarlo avrebbe significato
   promettere una lavorazione su un prodotto che forse non la prevede. */
export const personalizzabili = () => VIS().filter(x => x.personalizzabile === true || x.creator === true);

/**
 * Disegna la sezione Personalizza.
 *
 * Con zero prodotti marcati non si scrive «presto disponibile»: si manda
 * dove qualcosa funziona per davvero, cioè la richiesta su misura. Il
 * preventivo è una funzione che esiste e recapita.
 */
/* Quale categoria è selezionata nella sezione Personalizza. */
let perCat='';
export function setPerCat(id){ perCat=(perCat===id?'':String(id||'')); renderPersonalizza(); }

export function renderPersonalizza(){
  const grid=$('perGrid'), vuoto=$('perVuoto');
  if(!grid) return;
  const items=personalizzabili();
  if(items.length){
    if(vuoto){ vuoto.hidden=true; vuoto.innerHTML=''; }
    grid.hidden=false;
    renderPerVetrina();
    renderPerPassi();

    /* Filtri per categoria: 53 pezzi in una griglia sola sono troppi per
       trovarci quello che serve, e qui la categoria è l'unica cosa che
       distingue davvero (il materiale lo sceglie la lavorazione). */
    const perCount={};
    items.forEach(x=>{ perCount[x.cat]=(perCount[x.cat]||0)+1 });
    const f=$('perFiltri');
    if(f) f.innerHTML=CATS.filter(c=>perCount[c.id]).map(c=>
      `<button class="chip${perCat===c.id?' on':''}" data-action="per-cat" data-arg="${c.id}">${c.n[L]} <i>${perCount[c.id]}</i></button>`
    ).join('');

    const mostrati=perCat?items.filter(x=>x.cat===perCat):items;
    grid.innerHTML=mostrati.map(x=>card(x)).join('');

    /* Quello che non è in catalogo si chiede: è la parte di «personalizza»
       che un catalogo non può coprire, e il modulo esiste e recapita. */
    const coda=$('perCoda');
    if(coda){
      coda.hidden=false;
      coda.innerHTML=`<div class="per-coda-in">
        <h3>${L==='it'?'Non c\'è il pezzo che hai in mente?':'Not the piece you had in mind?'}</h3>
        <p>${L==='it'?'Si parte dal tuo disegno. Un pezzo solo è un ordine valido.'
                     :'We start from your drawing. A single piece is a valid order.'}</p>
        <button class="btn btn-primary" data-action="go" data-arg="quote">${
          L==='it'?'Richiedi un pezzo su misura':'Request a bespoke piece'} <span class="arr">→</span></button>
      </div>`;
    }
    return;
  }
  ['perVetrina','perPassi','perFiltri','perCoda'].forEach(id=>{ const e=$(id); if(e){ e.innerHTML=''; e.hidden=true } });
  grid.hidden=true; grid.innerHTML='';
  if(!vuoto) return;
  vuoto.hidden=false;
  vuoto.innerHTML=`<div class="per-vuoto">
    <h2>${L==='it'?'Si parte dal tuo disegno.':'We start from your drawing.'}</h2>
    <p>${L==='it'
      ? 'Nel catalogo non c\'è ancora un pezzo con la personalizzazione già impostata. Non è un limite della lavorazione: un pezzo solo è un ordine valido, e si parte da quello che hai in mente — un nome, una data, un logo, un file.'
      : 'No catalogue piece has customisation set up yet. That is not a limit of the process: a single piece is a valid order, and we start from what you have in mind — a name, a date, a logo, a file.'}</p>
    <div class="per-ctas">
      <button class="btn btn-primary" data-action="go" data-arg="quote">${L==='it'?'Richiedi un pezzo su misura':'Request a bespoke piece'} <span class="arr">→</span></button>
      <button class="btn btn-ghost" data-action="go" data-arg="shop">${L==='it'?'Guarda il catalogo':'Browse the catalogue'}</button>
    </div>
  </div>`;
}

/* ---- HERO: card evidenziate lette dal CATALOGO (nessun dato duplicato) ----
   Quali prodotti: CONFIG.heroFeatured = [id,id,id] (gestibile dall'admin).
   Se manca, usa i primi 3 prodotti marcati con hero:true, poi i primi 3 in evidenza. */
export function heroIds(){
  const cfg=(CONFIG.heroFeatured||[]).filter(id=>P.some(x=>x.id===+id)).map(Number);
  if(cfg.length) return cfg.slice(0,3);
  const flagged=VIS().filter(x=>x.hero).map(x=>x.id);
  if(flagged.length) return flagged.slice(0,3);
  return VIS().slice(0,3).map(x=>x.id);
}
export function renderHero(){
  heroIds().forEach((id,i)=>{
    const el=$('heroCard'+(i+1)); if(!el)return;
    const x=P.find(k=>k.id===id); if(!x){el.innerHTML='';return}
    const a=matArt(x.mat), c=CATS.find(k=>k.id===x.cat);
    const sub=MATN[x.mat][L]+(c&&c.sub[x.sub-1]?' · '+c.sub[x.sub-1][L]:'');
    el.dataset.action='open-product'; el.dataset.id=x.id;
    el.innerHTML=`<div class="ph" style="background:${a.bg}">
      <div style="position:absolute;inset:0;display:grid;place-items:center">${artIcona(x)}</div>${imgTag(x)}</div>
      <h4>${x.n[L]}</h4><p>${sub}</p><div class="pr">${prezziVisibili()?T('from')+' '+eur(x.price):suRichiesta()}</div>`;
  });
}

/* ---- collezioni ----
   Le vetrine della home non sono più un elenco scritto a mano: sono le
   collezioni di data/collezioni.json, cioè criteri che leggono il catalogo.

   Prima le schede erano quattro, fisse nell'HTML, e il filtro era il campo
   `coll` del prodotto. Due di quelle schede — «Edizioni Limitate» e
   «Stagionale» — non corrispondevano a nessun valore presente nei dati, e
   aprivano una griglia vuota in mezzo alla home. Il campo `coll`, poi,
   diceva 7 best e 2 novità mentre il campo `tag` sulla stessa riga diceva
   10 Best e 3 New: due verità mantenute a mano sullo stesso prodotto.

   Il motore pubblica solo collezioni che contengono qualcosa: una scheda
   vuota non è più possibile. */
const collVive = () => CL.pubblicate(window.INGLY).filter(c => c.evidenza);

export function renderColl(){
  const tabs=$('collTabs'), grid=$('collGrid');
  if(!grid) return;
  const vive=collVive();
  if(!vive.length){ if(tabs) tabs.innerHTML=''; grid.innerHTML=''; return }
  /* la scheda scelta può essere sparita (una collezione svuotata da una
     modifica nell'Admin): si ricade sulla prima, non sul vuoto */
  if(!vive.some(c=>c.id===collCur)) collCur=vive[0].id;

  if(tabs) tabs.innerHTML=vive.map(c=>
    `<button class="tab${c.id===collCur?' active':''}" data-action="coll" data-coll="${c.id}">${CL.lingua(c.n,L)}</button>`
  ).join('');

  const c=CL.trova(collCur,window.INGLY);
  grid.innerHTML=CL.prodottiDi(c,window.INGLY).slice(0,4).map(x=>card(x)).join('');
}

/* ---- shop ---- */
const MATKEYS=Object.keys(MAT_ART).filter(k=>k!=='File');
const chip=(on,action,v,label,count)=>`<button class="chip ${on?'on':''} ${count===0?'chip--zero':''}" data-action="${action}" data-v="${v}">${label}${count!==undefined?` <i>${count}</i>`:''}</button>`;

/* Conteggio live: quanti risultati darebbe QUESTA opzione da sola,
   mantenendo invariati ricerca, prezzo e le altre dimensioni di filtro.
   Non un numero statico per categoria: si aggiorna con ogni ricerca/filtro. */
function matchesFacets(x, overrides){
  const q=$('q').value.trim().toLowerCase(), max=+$('pRange').value;
  const c=CATS.find(k=>k.id===x.cat), sub=c.sub[x.sub-1];
  const hay=(x.n.it+' '+x.n.en+' '+c.n.it+' '+c.n.en+' '+MATN[x.mat].it+' '+MATN[x.mat].en+(sub?' '+sub.it+' '+sub.en:'')).toLowerCase();
  if(q && !hay.includes(q)) return false;
  if(x.price>max) return false;
  const catSet=overrides.cat||F.cat, matSet=overrides.mat||F.mat, subSet=overrides.sub||F.sub;
  if(catSet.size && !inUnaCategoria(x, catSet, CATS)) return false;
  if(matSet.size && !matSet.has(x.mat)) return false;
  if(subSet.size && !inSubScelta(x, subSet)) return false;
  if(!passaMacchina(x)) return false;
  return true;
}
function countFor(dim, value){
  const ov={}; ov[dim]=new Set([value]);
  return VIS().filter(x=>matchesFacets(x,ov)).length;
}

export function renderChips(){
  $('fCat').innerHTML=CATS.filter(c=>!c.go).map(c=>chip(F.cat.has(c.id),'tog-cat',c.id,c.n[L],countFor('cat',c.id))).join('');
  /* solo i materiali che danno risultati (o già scelti): un filtro a zero è un vicolo cieco */
  $('fMat').innerHTML=MATKEYS.filter(m=>F.mat.has(m)||countFor('mat',m)>0).map(m=>chip(F.mat.has(m),'tog-mat',m,MATN[m][L],countFor('mat',m))).join('');
  const sw=$('subWrap');
  if(F.cat.size===1){const c=CATS.find(x=>x.id===[...F.cat][0]);
    if(c.sub.length){sw.classList.add('show');$('fSub').innerHTML=c.sub.map((s,i)=>chip(F.sub.has(i+1),'tog-sub',i+1,s[L],countFor('sub',i+1))).join('')}
    else sw.classList.remove('show');
  } else {sw.classList.remove('show');F.sub.clear()}
  /* la macchina vale solo dentro «Accessori per xTool» */
  if(!(F.cat.size===1&&F.cat.has(CAT_MX))) F.mx='';
}
export function togCat(id){F.cat.has(id)?F.cat.delete(id):F.cat.add(id);F.sub.clear();F.mx='';renderChips();renderShop()}
export function togMat(m){F.mat.has(m)?F.mat.delete(m):F.mat.add(m);renderChips();renderShop()}
export function togSub(i){i=+i;F.sub.has(i)?F.sub.delete(i):F.sub.add(i);F.mx='';renderChips();renderShop()}
export function resetFilters(){F.cat.clear();F.mat.clear();F.sub.clear();F.mx='';$('q').value='';$('pRange').value=120;$('pv').textContent='€120';renderChips();renderShop()}
/* Gli id della collezione attiva, calcolati una volta per passata di
   filtro e non una per prodotto: il criterio rilegge tutto il catalogo. */
let collCache={id:null,set:new Set()};
function collSet(){
  if(collCache.id===F.coll) return collCache.set;
  const c=CL.trova(F.coll,window.INGLY);
  collCache={id:F.coll,set:new Set(c?CL.prodottiDi(c,window.INGLY).map(p=>p.id):[])};
  return collCache.set;
}

/* L'intestazione della collezione: dice dove si è e come uscirne.
   Un filtro attivo che non si vede è il modo più rapido di far credere a
   qualcuno che il catalogo sia mezzo vuoto. */
const GRUPPO_ALTRE={occasione:'collAltreOcc',oggetto:'collAltriOgg'};
function renderCollBanner(){
  const box=$('shopCollBanner');
  if(!box) return;
  const c=F.coll?CL.trova(F.coll,window.INGLY):null;
  document.getElementById('page-shop')?.classList.toggle('coll-attiva',!!c);
  if(!c){ box.hidden=true; box.innerHTML=''; box.className='shop-coll'; return }
  const D=window.INGLY, g=c.gruppo||'vetrina';
  const n=CL.conta(c,D);
  const sorelle=CL.pubblicate(D).filter(x=>x.id!==c.id&&(x.gruppo||'vetrina')===g);
  box.hidden=false;
  box.className='shop-coll shop-coll--'+g;
  box.innerHTML=`<nav class="scb-briciole" aria-label="${L==='it'?'Percorso':'Breadcrumb'}"><button type="button" data-action="coll-clear">${T('collCatalogo')}</button><span aria-hidden="true">/</span><span>${esc(CL.lingua(c.n,L))}</span></nav>
    <div class="scb-txt"><h1>${esc(CL.lingua(c.n,L))}</h1>
    <p>${esc(CL.lingua(c.intro,L)||CL.lingua(c.s,L))}</p>
    <p class="scb-azioni"><button type="button" class="btn btn-primary" data-action="go" data-arg="quote">${T('collQuote')}</button><button type="button" class="btn btn-ghost" data-action="coll-clear">${T('collTutto')}</button></p></div>
    ${sorelle.length?`<div class="scb-sorelle"><h3>${T(GRUPPO_ALTRE[g]||'collAltre')}</h3><p>${sorelle.map(x=>`<a href="collezioni/${CL.rifDi(x)}/">${esc(CL.lingua(x.n,L))}</a>`).join('')}</p></div>`:''}`;
  /* il titolo della scheda del browser e la descrizione seguono la raccolta */
  if(document.querySelector('#page-shop.active')){
    const seo=c.seo||{};
    document.title=(CL.lingua(seo.titolo,L)||CL.lingua(c.n,L))+' | INGLY DESIGN';
    const md=document.querySelector('meta[name="description"]');
    if(md) md.setAttribute('content',CL.lingua(seo.descrizione,L)||CL.lingua(c.s,L)||md.getAttribute('content'));
  }
  void n;
}

/* Gli ingressi per occasione e per oggetto in cima al catalogo intero:
   la prima domanda di chi cerca un regalo è «per cosa?», non «di che
   materiale?». Spariscono appena c'è un filtro, per non spingere giù i
   risultati di chi ha già scelto. Link veri: si aprono in una nuova scheda,
   si condividono e Google li segue. */
function renderOccasioni(){
  const box=$('shopOcc'); if(!box) return;
  const filtro=F.coll||F.cat.size||F.mat.size||F.sub.size||F.mx||(($('q')&&$('q').value)||'').trim();
  const D=window.INGLY;
  /* le occasioni del periodo per prime, con «Adesso» (vetrina automatica) */
  const vctx=vetrinaCtx();
  const occ=vctx.s.attiva?VA.ordinaOccasioni(CL.pubblicate(D).filter(c=>c.gruppo==='occasione'),vctx):CL.pubblicate(D).filter(c=>c.gruppo==='occasione');
  const ogg=CL.pubblicate(D).filter(c=>c.gruppo==='oggetto');
  if(filtro||(!occ.length&&!ogg.length)){ box.hidden=true; return }
  /* ogni tessera la sua foto: un prodotto che sta in più occasioni non deve
     ripetersi su tutte. Si prende la prima foto non ancora usata. */
  const usate=new Set();
  const copertina=c=>{
    let src=c.cover;
    if(!src){
      const foto=CL.prodottiDi(c,D).map(p=>fotoDisponibili(p)[0]).filter(Boolean);
      src=foto.find(f=>!usate.has(f))||'';
    }
    if(src) usate.add(src);
    return src?`<img src="${imgV(src)}"${srcsetFor(src)}${focalOf(src)} alt="" loading="lazy" decoding="async" onerror="this.remove()">`:'';
  };
  const idee=n=>n+' '+T(n===1?'occIdee1':'occIdee');
  box.hidden=false;
  box.innerHTML=(occ.length?`<section class="occ" aria-labelledby="occH"><h2 id="occH">${T('occH')}</h2>
    <div class="occ-grid">${occ.map(c=>`<a class="occ-tile" href="collezioni/${CL.rifDi(c)}/"><span class="occ-foto">${copertina(c)}</span><span class="occ-testo"><b>${esc(CL.lingua(c.n,L))}</b><small>${idee(CL.conta(c,D))}</small></span>${c._adesso?`<span class="occ-adesso">${T('occAdesso')}</span>`:''}</a>`).join('')}</div></section>`:'')+
    (ogg.length?`<section class="ogg" aria-labelledby="oggH"><h2 id="oggH">${T('oggH')}</h2>
    <p class="ogg-righe">${ogg.map(c=>`<a href="collezioni/${CL.rifDi(c)}/">${esc(CL.lingua(c.n,L))} <i>${CL.conta(c,D)}</i></a>`).join('')}</p></section>`:'');
}

/* Apre lo shop su una collezione. */
export function openColl(rif){
  const c=CL.trova(rif,window.INGLY);
  F.coll=c?c.id:'';
  F.cat.clear(); F.mat.clear(); F.sub.clear(); F.mx='';
  go('shop'); renderShop(); renderChips();
}
export function clearColl(){ F.coll=''; renderShop(); renderChips(); }

/* il contesto della vetrina automatica: calendario, pesi e fissati dal pannello */
function vetrinaCtx(){return VA.contesto(window.INGLY,CONFIG,{haFoto:p=>fotoDisponibili(p).length>0,L})}
function filterProducts(){
  const q=$('q').value.trim().toLowerCase(),max=+$('pRange').value;
  return VIS().filter(x=>{
    const c=CATS.find(k=>k.id===x.cat), sub=c.sub[x.sub-1];
    const hay=(x.n.it+' '+x.n.en+' '+(Array.isArray(x.keywords)?x.keywords.join(' '):'')+' '+c.n.it+' '+c.n.en+' '+MATN[x.mat].it+' '+MATN[x.mat].en+(sub?' '+sub.it+' '+sub.en:'')).toLowerCase();
    /* La collezione è un filtro come gli altri, non una pagina a parte:
       restano validi ricerca, categorie, materiali e fascia di prezzo, e
       si torna al catalogo pieno senza cambiare pagina. */
    const inColl=!F.coll||collSet().has(x.id);
    return inColl&&(!q||hay.includes(q))&&(F.cat.size===0||inUnaCategoria(x, F.cat, CATS))&&(F.mat.size===0||F.mat.has(x.mat))&&(F.sub.size===0||inSubScelta(x, F.sub))&&passaMacchina(x)&&x.price<=max});
}
/* ---- COSA STAI CERCANDO: l'ingresso visivo al catalogo ----
   Lo shop apriva direttamente su 63 prodotti in griglia. Chi arriva senza
   sapere già cosa vuole non ha un punto di partenza, e la griglia è il
   posto peggiore per cominciare a capire cosa fa questo laboratorio.
   Categorie e collezioni arrivano dai dati: una categoria svuotata non
   lascia una tessera che porta a zero risultati. */
export function renderShopIntro(){
  const cats=$('shopCats'), colls=$('shopColls');
  if(!cats) return;
  /* UNA riga di categorie (lancio): pastiglie con miniatura e conteggio,
     «Tutte» per prima, quella attiva evidenziata. Prima erano 9 grandi
     riquadri con sfondi diversi, che spingevano i prodotti a 1.820 px.
     Solo categorie con prodotti: una pastiglia che apre il vuoto è un vicolo
     cieco. La riga resta visibile anche con un filtro attivo: è da qui che
     si cambia categoria. */
  /* 2026-12-17 — «Accessori per xTool» in aggiornamento dal pannello: la
     categoria resta tra le pillole (senza numero, con il pallino) così chi
     la cerca trova l'avviso con WhatsApp invece di non trovarla più. */
  const xtAgg=!!(window.INGLY&&window.INGLY.CATALOGO&&window.INGLY.CATALOGO.xtool==='aggiornamento');
  /* 2026-12-25 — anche senza prodotti la pillola resta: porta a «Quale xTool hai?»
     con le macchine «accessori in arrivo». Spenta dal pannello → applicaCatalogo
     la toglie da CATS e qui non c'è. */
  const vive=CATS.filter(c=>c&&c.id&&!c.go&&(catCount(c.id)>0||c.id===CAT_MX));
  const attiva=F.cat.size===1?[...F.cat][0]:'';
  const mini=c=>{const src=c.img&&esisteFoto(c.img)?c.img:'';
    if(!src) return `<span class="scp-ic" aria-hidden="true">${icon(c.icon,c.ic)}</span>`;
    const v=variantsOf(src).includes(400)?src.replace(/\.webp$/,'-400.webp'):src;
    return `<img class="scp-img" src="${imgV(v)}" alt="" width="40" height="40" loading="lazy" decoding="async">`};
  const tutte=VIS().length;
  cats.innerHTML=`<button type="button" class="scp${!F.cat.size?' on':''}" data-action="cat-sola" data-v="" aria-pressed="${!F.cat.size}"><span class="scp-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="4" width="6.5" height="6.5"/><rect x="13.5" y="4" width="6.5" height="6.5"/><rect x="4" y="13.5" width="6.5" height="6.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5"/></svg></span><span class="scp-n">${L==='it'?'Tutte':'All'}</span><span class="scp-c">${tutte}</span></button>`+
    vive.map(c=>`<button type="button" class="scp${attiva===c.id?' on':''}" data-action="cat-sola" data-v="${esc(c.id)}" aria-pressed="${attiva===c.id}">${mini(c)}<span class="scp-n">${esc(c.n[L])}</span>${catCount(c.id)>0?`<span class="scp-c">${catCount(c.id)}</span>`:`<span class="mx-punto" title="${esc(T(xtAgg?'mxAggStato':'mxInArrivo'))}"></span><span class="sr-only">${esc(T(xtAgg?'mxAggStato':'mxInArrivo'))}</span>`}</button>`).join('');

  /* Le collezioni: una riga piccola sopra i prodotti, non un secondo
     ingresso grande che ripete le categorie. */
  if(colls){
    const vetrine=CL.inEvidenza(window.INGLY,7);
    colls.innerHTML=vetrine.length?`<span class="scoll-et">${L==='it'?'Collezioni':'Collections'}</span>`+vetrine.map(c=>
      `<button type="button" class="scoll${F.coll===c.id?' on':''}" data-action="open-coll" data-coll="${CL.rifDi(c)}">${esc(CL.lingua(c.n,L))} <i>${CL.conta(c,window.INGLY)}</i></button>`).join(''):'';
  }
  renderAttivi();
}

/* I FILTRI ATTIVI, sempre in vista sopra i prodotti: ognuno si toglie con
   la sua ✕, «Azzera tutto» li toglie insieme. Un filtro che non si vede è
   il modo più rapido di far credere a qualcuno che il catalogo sia vuoto. */
export function renderAttivi(){
  const box=$('shopAttivi'); if(!box) return;
  const q=($('q')&&$('q').value||'').trim(), pr=$('pRange'), max=pr?+pr.value:120, pieno=pr?+pr.max:120;
  const p=(k,v,testo)=>`<button type="button" class="sat" data-action="rm-filtro" data-k="${k}" data-v="${esc(v)}" aria-label="${L==='it'?'Togli il filtro':'Remove filter'} ${esc(testo)}">${esc(testo)} <span aria-hidden="true">✕</span></button>`;
  const out=[];
  if(q) out.push(p('q','','«'+q+'»'));
  F.cat.forEach(id=>{const c=CATS.find(x=>x.id===id); if(c) out.push(p('cat',id,c.n[L]))});
  F.sub.forEach(i=>{const c=CATS.find(x=>x.id===[...F.cat][0]); const s=c&&c.sub[i-1]; if(s) out.push(p('sub',i,s[L]))});
  {const s=macchinaScelta(); if(s) out.push(p('mx',F.mx,s.m.id===UNIVERSALE?T('mxUniversali'):'xTool '+(s.m.n||s.m.id)))}
  F.mat.forEach(m=>out.push(p('mat',m,(MATN[m]&&MATN[m][L])||m)));
  if(max<pieno) out.push(p('max','',(L==='it'?'fino a ':'up to ')+'€'+max));
  if(F.coll){const c=CL.trova(F.coll,window.INGLY); if(c) out.push(p('coll','',CL.lingua(c.n,L)))}
  box.innerHTML=out.length?out.join('')+`<button type="button" class="sat-azzera" data-action="reset-filters">${L==='it'?'Azzera tutto':'Clear all'}</button>`:'';
}
/* una sola categoria alla volta, dalla riga in alto (senza cambiare pagina) */
export function soloCat(id){F.cat.clear();F.sub.clear();F.mx='';if(id)F.cat.add(id);renderChips();renderShop()}
/* scheda «Trova la tua macchina»: categoria + sottocategorie di quella macchina */
/* scheda «Quale xTool hai?»: la macchina (id). I vecchi link con i numeri
   delle sottocategorie («2» o «4,6») funzionano ancora. */
export function macchinaXtool(v){v=String(v||'');F.cat.clear();F.sub.clear();F.mat.clear();F.mx='';F.cat.add(CAT_MX);
  if(/^[\d,]+$/.test(v)) v.split(',').map(Number).filter(i=>i>0).forEach(i=>F.sub.add(i)); else F.mx=v;
  renderChips();renderShop();const g=$('shopGrid');if(g&&g.scrollIntoView)g.scrollIntoView({block:'start',behavior:'smooth'})}
export function togliFiltro(k,v){
  if(k==='q'&&$('q')) $('q').value='';
  else if(k==='cat') F.cat.delete(v);
  else if(k==='sub') F.sub.delete(+v);
  else if(k==='mat') F.mat.delete(v);
  else if(k==='max'&&$('pRange')){ $('pRange').value=$('pRange').max; if($('pv')) $('pv').textContent='€'+$('pRange').max; }
  else if(k==='coll') F.coll='';
  else if(k==='mx') F.mx='';
  if(k==='cat'){ F.sub.clear(); F.mx=''; }
  renderChips(); renderShop();
}

/* La vetrina: fotografie di pezzi usciti davvero dall'officina, prese dal
   portfolio. Nessuna immagine di repertorio, nessun mockup generato:
   quello che si vede è stato fatto. Se una foto manca, la tessera non
   compare — meglio cinque vere che sei con un buco. */
function renderPerVetrina(){
  const box=$('perVetrina'); if(!box) return;
  const port=(window.INGLY.PORT||[])
    .filter(r=>Array.isArray(r)&&r[3]&&esisteFoto(r[3]))
    .slice(0,6);
  if(!port.length){ box.hidden=true; box.innerHTML=''; return }
  box.hidden=false;
  box.innerHTML=port.map((r,i)=>{
    const titolo=(r[1]&&(r[1][L]||r[1].it))||'';
    return `<figure class="pv-t${i===0?' pv-t--grande':''}">
      <img src="${imgV(r[3])}"${srcsetFor(r[3])}${focalOf(r[3])} alt="${esc(titolo)}" loading="lazy">
      <figcaption>${esc(titolo)}</figcaption></figure>`;
  }).join('');
}

/* I passi della lavorazione sono già dichiarati in content.json → STEPS e
   disegnati in home: qui si riusano, non si riscrivono. Due racconti dello
   stesso processo divergono al primo aggiornamento di uno solo. */
function renderPerPassi(){
  const box=$('perPassi'); if(!box) return;
  const passi=(window.INGLY.STEPS||[]).map(p=>p&&(p[L]||p.it)).filter(Boolean);
  if(!passi.length){ box.hidden=true; box.innerHTML=''; return }
  box.hidden=false;
  box.innerHTML=passi.map((p,i)=>`<div class="per-passo reveal">
    <span class="per-n">${String(i+1).padStart(2,'0')}</span>
    <h3>${esc(p[0]||'')}</h3><p>${esc(p[1]||'')}</p></div>`).join('');
}

/* ---- il pannello filtri del telefono ---- */

/** Quanti filtri sta applicando l'utente. Serve al numero sul pulsante:
 *  un pannello chiuso che nasconde tre filtri attivi fa sembrare il
 *  catalogo mezzo vuoto senza dire perché. */
export function filtriAttivi(){
  const q=($('q')&&$('q').value||'').trim();
  const max=$('pRange')?+$('pRange').value:120;
  const maxPieno=$('pRange')?+$('pRange').max:120;
  return F.cat.size+F.mat.size+F.sub.size+(F.mx?1:0)+(F.coll?1:0)+(q?1:0)+(max<maxPieno?1:0);
}

/* Dove tornare quando il pannello si chiude. */
let postoFiltri=null;

/**
 * Apre il pannello dei filtri sul telefono.
 *
 * Il nodo viene SPOSTATO sotto <body>, e questo non è un vezzo:
 * `section.page` porta `transform` e `filter` (servono alla transizione fra
 * le pagine), e un elemento con transform o filter diventa il blocco
 * contenitore di tutti i suoi discendenti `position:fixed`. Risultato
 * misurato: il pannello era `fixed` con `top:0;bottom:0` e veniva alto
 * **25.040 pixel** — l'altezza della pagina, non dello schermo — con il ✕
 * fuori dalla portata del dito.
 *
 * Vale per qualunque cosa `fixed` dentro una `.page`: è una trappola di
 * questo CSS, non un caso particolare dei filtri.
 *
 * Si sposta il nodo invece di duplicarlo: è lo stesso insieme di filtri,
 * con lo stesso stato e gli stessi valori nei campi. Un secondo pannello
 * avrebbe voluto dire due verità su cosa è filtrato.
 */
export function apriFiltri(){
  const f=$('shopFiltri'); if(!f) return;
  if(!postoFiltri){ postoFiltri={ genitore:f.parentNode, prima:f.nextSibling }; }
  document.body.appendChild(f);
  f.classList.add('open');
  document.documentElement.classList.add('filtri-aperti');
  document.querySelector('[data-action="filtri-apri"]')?.setAttribute('aria-expanded','true');
  f.querySelector('.filters-x')?.focus();
}
export function chiudiFiltri(){
  const f=$('shopFiltri'); if(!f) return;
  f.classList.remove('open');
  document.documentElement.classList.remove('filtri-aperti');
  /* Torna al suo posto nella colonna: su schermo largo è la barra
     laterale, e lasciarlo appeso a <body> la farebbe sparire. */
  if(postoFiltri&&postoFiltri.genitore){
    postoFiltri.genitore.insertBefore(f,postoFiltri.prima||null);
  }
  const b=document.querySelector('[data-action="filtri-apri"]');
  if(b){ b.setAttribute('aria-expanded','false'); b.focus(); }
}

function renderBarraFiltri(n){
  const el=$('fbarN');
  if(el){ const q=filtriAttivi(); el.hidden=q===0; el.textContent=q; }
  const v=$('fVediN'); if(v) v.textContent=n;
}

/* Catalogo in aggiornamento (Admin → Impostazioni → Catalogo): lo shop non
   mostra una griglia vuota ma un pannello con le strade che restano aperte. */
function renderCatalogoAgg(){
  const pg=$('page-shop'); if(!pg) return false;
  const on=!!(window.INGLY.CATALOGO&&window.INGLY.CATALOGO.aggiornamento);
  document.documentElement.classList.toggle('catalogo-agg',on);
  let box=$('catAgg');
  if(!on){ if(box) box.remove(); return false; }
  const s=statoCatalogo(CONFIG,L);
  const wa=String(CONFIG.whatsapp||'https://wa.me/393296904627');
  const msg=encodeURIComponent(T('catAggWaMsg'));
  if(!box){ box=document.createElement('section'); box.id='catAgg'; box.className='cat-agg'; box.setAttribute('aria-labelledby','catAggH'); pg.prepend(box); }
  box.innerHTML=`<div class="wrap"><div class="cat-agg__card">
    <div class="cat-agg__scena" aria-hidden="true"><span class="cat-agg__piastra"></span><span class="cat-agg__raggio"></span><span class="cat-agg__scia"></span></div>
    <div class="cat-agg__testo">
      <p class="cat-agg__stato"><span class="cat-agg__punto" aria-hidden="true"></span>${T('catAggStato')}</p>
      <h1 id="catAggH">${escapeMarkup(s.titolo)}</h1>
      <p class="cat-agg__msg">${escapeMarkup(s.messaggio)}</p>
      ${s.rientro?`<p class="cat-agg__rientro">${T('catAggRientro')} <b>${escapeMarkup(s.rientro)}</b></p>`:''}
      <div class="cat-agg__azioni">
        <a class="btn btn-primary" href="${escapeMarkup(wa)}${wa.includes('?')?'&':'?'}text=${msg}" target="_blank" rel="noopener">${icon('whatsapp')} ${T('catAggWa')}</a>
        <button type="button" class="btn btn-ghost" data-action="go" data-arg="quote">${T('catAggQuote')}</button>
      </div>
      <ul class="cat-agg__aperto">
        <li><button type="button" data-action="go" data-arg="personalizza">${T('catAggPers')}</button></li>
        <li><button type="button" data-action="go" data-arg="business">${T('catAggBiz')}</button></li>
        <li><button type="button" data-action="go" data-arg="macchine">${T('catAggLab')}</button></li>
      </ul>
    </div>
  </div></div>`;
  return true;
}
/* Catalogo in vetrina: prodotti visibili, nessun ordine online. Una riga in
   cima allo shop lo dice chiaro e porta al preventivo o a WhatsApp. */
/* «Trova la tua macchina»: in cima ai risultati quando lo Shop mostra solo
   la categoria «Accessori per xTool» (vedi macchine-xtool.js). Il contenitore
   nasce qui, così non serve toccare le pagine statiche. */
function renderMacchine(){
  let box=$('shopMx'),SCHEDE_MX=null;
  const solo=F.cat.size===1&&F.cat.has(CAT_MX)&&!F.coll&&!F.mat.size&&!((($('q')&&$('q').value)||'').trim());
  /* sezione «in aggiornamento» dal pannello: avviso al posto delle schede */
  const agg=solo&&window.INGLY&&window.INGLY.CATALOGO&&window.INGLY.CATALOGO.xtool==='aggiornamento';
  const html=!solo?'':agg?htmlXtoolAgg(statoCatalogo(CONFIG,L).xtool,{T,wa:String(CONFIG.whatsapp||'https://wa.me/393296904627')})
    :htmlMacchine(SCHEDE_MX=schedeMacchine(window.INGLY||{},L),{T,base:BASE,attive:[...F.sub],mx:F.mx,mv:(window.INGLY||{}).MV,src:imgV,wa:String(CONFIG.whatsapp||'https://wa.me/393296904627')});
  if(!html){ if(box) box.hidden=true; return false }
  /* categoria ancora vuota: le schede delle macchine dicono già «accessori in arrivo · chiedici»,
     sotto non serve il messaggio «nessun risultato» */
  const vuota=!agg&&Array.isArray(SCHEDE_MX)&&!SCHEDE_MX.some(m=>m.conta>0);
  if(!box){
    const ref=$('shopCollBanner'); if(!ref) return !!agg;
    box=document.createElement('div'); box.id='shopMx'; box.className='shop-mx';
    ref.insertAdjacentElement('afterend',box);
  }
  box.hidden=false; box.innerHTML=html;
  return !!agg||vuota;   /* true = avviso o categoria vuota: la griglia vuota non dice «nessun risultato» */
}

function renderAvvisoVetrina(){
  const pg=$('page-shop'); if(!pg) return;
  const on=!!(window.INGLY.CATALOGO&&window.INGLY.CATALOGO.vetrina);
  document.documentElement.classList.toggle('catalogo-vetrina',on);
  let box=$('catVetrina');
  if(!on){ if(box) box.remove(); return; }
  const s=statoCatalogo(CONFIG,L);
  const html=htmlAvvisoVetrina(s,{T,wa:String(CONFIG.whatsapp||'https://wa.me/393296904627')});
  if(!box){ box=document.createElement('aside'); box.id='catVetrina'; box.className='cat-vetrina'; box.setAttribute('aria-label',T('vetrinaEtichetta')); pg.prepend(box); }
  /* già nella pagina statica con lo stesso testo: si riscrive solo se cambia (niente scatti) */
  if(box.innerHTML!==html) box.innerHTML=html;
}
export function renderShop(){
  if(renderCatalogoAgg()) return;
  renderAvvisoVetrina();
  renderOccasioni();
  const xtAgg=renderMacchine();
  let res=filterProducts();
  /* 2026-12-16 — VETRINA AUTOMATICA: con l'ordine «In evidenza» lo Shop mette
     davanti i fissati dal pannello, poi stagione, novità e tendenze
     (assets/js/vetrina-auto.js). Gli altri ordini restano quelli scelti. */
  if(SORT==='rel'){const vctx=vetrinaCtx();if(vctx.s.attiva)res=VA.ordina(res,vctx)}
  if(SORT==='pa')res.sort((a,b)=>a.price-b.price);
  if(SORT==='pd')res.sort((a,b)=>b.price-a.price);
  if(SORT==='rv')res.sort((a,b)=>recensioniDi(b).length-recensioniDi(a).length);
  if(SORT==='nw')res.sort((a,b)=>b.id-a.id);   /* novità: gli ID più alti sono i più recenti */
  syncFiltersToURL();
  renderCollBanner();
  renderBarraFiltri(res.length);
  renderShopIntro();
  $('resN').textContent=res.length;
  $('shopGrid').innerHTML=res.length?res.map((x,i)=>card(x,shopAperto()?i:99)).join(''):xtAgg?'':`<div class="empty">
    <div class="empty-ill"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M19 19l-4.3-4.3"/><path d="M7.5 10h5" opacity=".5"/></svg></div>
    <b>${T('empT')}</b>${T('empS')}</div>`;
  renderRV();
}
export function setSort(v){SORT=v;renderShop()}
export function fillSort(){
  /* Due tendine, un solo stato: quella della colonna e quella della barra
     del telefono. Riempirne una sola avrebbe lasciato l'altra vuota, e
     sarebbe sembrata rotta. */
  [$('sortSel'),$('sortSelM')].forEach(riempiSort);
}
function riempiSort(s){if(!s)return;
  /* «prezzo crescente» non ha senso in una vetrina senza prezzi */
  const voci=[['rel','sortRel'],['nw','sortNw'],['pa','sortPa'],['pd','sortPd'],['rv','sortRv']]
    .filter(o=>prezziVisibili()||(o[0]!=='pa'&&o[0]!=='pd'));
  if(!prezziVisibili()&&(SORT==='pa'||SORT==='pd')) SORT='rel';
  s.innerHTML=voci.map(o=>`<option value="${o[0]}" ${SORT===o[0]?'selected':''}>${T(o[1])}</option>`).join('')}
export function renderRV(){const w=$('rvWrap');if(!w)return;
  const items=RV.map(id=>P.find(x=>x.id===id)).filter(Boolean);
  w.classList.toggle('show',items.length>0);
  $('rvStrip').innerHTML=items.map(x=>`<div class="rv-it" data-action="open-product" data-id="${x.id}"><div class="ri" style="background:${matArt(x.mat).bg}">${artIcona(x)}</div><div><b>${x.n[L]}</b><span>${prezzo(x.price)}</span></div></div>`).join('')}

/* ---- pagina prodotto / configuratore ---- */
let galIdx=0, galShots=[];

/* Seleziona e disegna un prodotto SENZA toccare la cronologia.
   Serve all'avvio: chi arriva da Google su /product?id=5 deve vedere il
   prodotto 5, e non va aggiunta una voce di cronologia per il primo caricamento. */
/* 2026-12-13 — PRODOTTO SOSTITUITO: un prodotto nascosto con «sostituitoDa»
   manda al prodotto nuovo (link condivisi, WhatsApp, Google) invece che allo Shop. */
export function destinazione(id){
  const p=P.find(x=>x.id===id);
  const n=p&&p.hidden&&p.sostituitoDa!=null?P.find(x=>x.id===+p.sostituitoDa&&!x.hidden):null;
  return n?n.id:id;
}
export function selectProduct(id){
  const dest=destinazione(id);
  if(dest!==id){
    try{const u=new URL(location.href);if(u.searchParams.get('id')===String(id)){u.searchParams.set('id',String(dest));history.replaceState(history.state,'',u)}}catch(e){}
    id=dest;
  }
  const p=P.find(x=>x.id===id);
  if(!p||p.hidden) return false;   /* nascosto (categoria spenta o catalogo in aggiornamento) → shop */
  RV=[id,...RV.filter(x=>x!==id)].slice(0,8);
  cur=p; sel={qty:1,pers:''}; galIdx=0;   /* sel.vi (variante) parte da 0: vedi varianteScelta */
  renderPP();
  return true;
}
/* Ogni prodotto ha un indirizzo proprio: /product?id=<id>.
   Prima si navigava a /product senza id, quindi TUTTI i prodotti condividevano
   la stessa URL: non erano linkabili, condivisibili né indicizzabili da Google. */
export function openProduct(id){
  id=destinazione(id);
  if(!selectProduct(id)) return;
  go('product','id='+id);
}

function escapeMarkup(value){
  return String(value==null?'':value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function renderMaterialDetails(){
  const box=$('ppMaterialDetails');if(!box)return;
  if(VD.daPartner(cur)){box.innerHTML='';return}
  const root=window.INGLY||{};
  const list=root.MATERIALI&&Array.isArray(root.MATERIALI.materiali)?root.MATERIALI.materiali:[];
  const material=list.find(m=>String(m.cat||'').toLowerCase()===String(cur.mat||'').toLowerCase()||String(m.id||'').toLowerCase()===String(cur.mat||'').toLowerCase());
  if(!material){box.innerHTML='<div class="pp-material-card"><span class="pp-material-kicker">MATERIAL LAB</span><h3>'+(L==='it'?'Dettagli del materiale':'Material details')+'</h3><p>'+(L==='it'?'La scelta di materiale e finitura viene confermata nel preventivo, in base al progetto.':'Material and finish are confirmed with the quote, according to the project.')+'</p></div>';return;}
  const txt=(o)=>o&&o[L]||o&&o.it||'';
  const technologies=(root.TECNOLOGIE&&Array.isArray(root.TECNOLOGIE.tecnologie)?root.TECNOLOGIE.tecnologie:[]).filter(t=>(material.tech||[]).includes(t.id));
  const chips=(arr)=>Array.isArray(arr)&&arr.length?'<div class="pp-material-chips">'+arr.map(v=>'<span>'+escapeMarkup(v)+'</span>').join('')+'</div>':'';
  const workings=txt(material.lavorazioni), summary=txt(material.sommario), description=txt(material.descrizione);
  const limits=txt(material.limiti);
  const operations=Array.isArray(workings)?workings:typeof workings==='string'?[workings]:[];
  box.innerHTML='<section class="pp-material-card"><div class="pp-material-top"><span class="pp-material-kicker">MATERIAL LAB</span><span class="pp-material-name">'+escapeMarkup(txt(material.n)||material.cat)+'</span></div>'+
    (summary?'<p class="pp-material-summary">'+escapeMarkup(summary)+'</p>':'')+
    (description?'<p class="pp-material-description">'+escapeMarkup(description)+'</p>':'')+
    '<div class="pp-material-spec-grid">'+
    ((material.spessori||[]).length?'<div><b>'+(L==='it'?'Spessori / formati':'Thickness / formats')+'</b>'+chips(material.spessori)+'</div>':'')+
    ((material.finiture&&material.finiture[L]||material.finiture&&material.finiture.it||[]).length?'<div><b>'+(L==='it'?'Finiture':'Finishes')+'</b>'+chips(material.finiture[L]||material.finiture.it)+'</div>':'')+
    (operations.length?'<div><b>'+(L==='it'?'Lavorazioni possibili':'Available processes')+'</b>'+chips(operations)+'</div>':'')+
    (technologies.length?'<div><b>'+(L==='it'?'Tecnologie compatibili':'Compatible technologies')+'</b>'+chips(technologies.map(t=>txt(t.n)||t.id))+'</div>':'')+
    '</div>'+
    (Array.isArray(material.consigli&&material.consigli[L])&&material.consigli[L].length?'<div class="pp-material-note"><b>'+(L==='it'?'Consiglio di lavorazione':'Workshop note')+'</b><p>'+escapeMarkup(material.consigli[L][0])+'</p></div>':'')+
    (Array.isArray(material.limiti&&material.limiti[L])&&material.limiti[L].length?'<div class="pp-material-limit"><b>'+(L==='it'?'Da sapere':'Please note')+'</b><p>'+escapeMarkup(material.limiti[L][0])+'</p></div>':'')+
    '<p class="pp-material-foot">'+(L==='it'?'Spessore, finitura e disponibilità vengono confermati prima della produzione.':'Thickness, finish and availability are confirmed before production.')+'</p></section>';
}
/* «Perfetto per»: le occasioni e i tipi di oggetto in cui il prodotto
   compare, come link alle loro pagine, più tre garanzie vere del laboratorio. */
function renderPerfettoPer(){
  const box=$('ppPerfetto'); if(!box||!cur) return;
  const D=window.INGLY;
  const dove=CL.collezioniDi(cur,D).filter(c=>c.gruppo==='occasione'||c.gruppo==='oggetto');
  /* un prodotto di un partner non è «realizzato nel nostro laboratorio» */
  const daP=VD.daPartner(cur);
  box.hidden=false;
  box.innerHTML=(dove.length?`<p class="ppf-occ"><b>${T('ppPerfH')}</b> ${dove.map(c=>`<a href="collezioni/${CL.rifDi(c)}/">${esc(CL.lingua(c.n,L))}</a>`).join('')}</p>`:'')+
    `<ul class="ppf-garanzie"><li>${icon('check')} ${T(daP?'vdFid1':'ppTrust1')}</li><li>${icon('shield')} ${T(daP?'vdFid2':'ppTrust2')}</li><li>${icon('whatsapp')} ${T('ppTrust3')}</li></ul>`;
}
function renderProductContactLinks(){
  const c=CONFIG.conversione||{};
  const wrap=$('productContactActions'),wa=$('productContactWa'),em=$('productContactEmail');
  if(!wrap||!wa||!em)return;
  if(c.attiva===false){wrap.hidden=true;return;}
  wrap.hidden=false;
  const material=(MATN[cur.mat]&&MATN[cur.mat][L])||cur.mat||'da definire';
  const cat=CATS.find(k=>k.id===cur.cat);
  const catName=cat&&cat.n&&cat.n[L]||cur.cat||'';
  const url=window.location.href;
  const qty=String(sel.qty||1);
  let template=String(c.messaggioProdotto||'Ciao INGLY DESIGN! Vorrei informazioni su: {prodotto}. Materiale: {materiale}. Quantità: {quantita}. Link: {url}');
  const persTxt=cur.personalizzabile===true?String(sel.pers||'').trim():'';
  const vsc=varianteScelta(),vsc2=secondaScelta();
  const persRiga=(vsc?'\n'+VAR.etichetta(cur,L)+': '+VAR.nome(vsc,L)+(pezziScelti()>1?'\n'+T('bdlModelli')+': '+nomiBundle():''):'')+(vsc2?'\n'+VAR.etichetta2(cur,L)+': '+VAR.nome(vsc2,L):'')+(persTxt?'\n'+T('persMsg')+': «'+persTxt+'»':'');
  /* «entro quando» è la prima cosa da sapere per dire sì o no a un ordine */
  const entro='\n'+(L==='it'?'Mi serve entro: ':'I need it by: ');
  const message=template.replaceAll('{prodotto}',cur.n[L]||cur.n.it||'Prodotto').replaceAll('{materiale}',material).replaceAll('{quantita}',qty).replaceAll('{url}',url)+'\nCategoria: '+catName+persRiga+entro;
  const raw=String((CONFIG.whatsappFab&&CONFIG.whatsappFab.numero)||CONFIG.whatsapp||'').replace(/\D/g,'');
  const waUrl=raw?'https://wa.me/'+raw+'?text='+encodeURIComponent(message):'';
  const email=String(CONFIG.email||'').trim();
  const subject=(L==='it'?'Richiesta informazioni — ':'Product enquiry — ')+(cur.n[L]||cur.n.it||'INGLY DESIGN');
  const body=(L==='it'?'Buongiorno INGLY DESIGN, vorrei informazioni su questo prodotto.':'Hello INGLY DESIGN, I would like information about this product.')+'\n\n'+(L==='it'?'Prodotto: ':'Product: ')+(cur.n[L]||cur.n.it||'')+'\n'+(L==='it'?'Categoria: ':'Category: ')+catName+'\n'+(L==='it'?'Materiale: ':'Material: ')+material+'\n'+(L==='it'?'Quantità indicativa: ':'Estimated quantity: ')+qty+'\n'+(L==='it'?'Link: ':'Link: ')+url+persRiga+'\n\n'+(L==='it'?'Potete consigliarmi materiale, finitura, tempi e prezzo?':'Could you advise on material, finish, lead time and price?');
  wa.href=waUrl||'#';wa.hidden=!waUrl;
  wa.target='_blank';wa.rel='noopener noreferrer';
  const waText=wa.querySelector('span')||wa.appendChild(document.createElement('span'));
  waText.textContent=(c.etichettaWhatsApp&&c.etichettaWhatsApp[L])||(L==='it'?'Chiedi su WhatsApp':'Ask on WhatsApp');
  em.href=email?'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body):'#';
  em.hidden=c.emailVisibile===false||!email;
  const emText=em.querySelector('span')||em.appendChild(document.createElement('span'));
  emText.textContent=(c.etichettaEmail&&c.etichettaEmail[L])||(L==='it'?'Richiedi via email':'Ask by email');
  const primary=String(c.canalePrimario||'whatsapp').toLowerCase();
  wa.classList.toggle('btn-primary',primary!=='email');
  wa.classList.toggle('btn-ghost',primary==='email');
  em.classList.toggle('btn-primary',primary==='email');
  em.classList.toggle('btn-ghost',primary!=='email');
  /* Pagamento con carta (Stripe): spento finché checkout.stripe.attivo non è
     true e il prodotto non ha il suo Payment Link. Quando compare diventa il
     bottone principale; WhatsApp ed email restano per le personalizzazioni. */
  const st=$('productContactStripe');
  if(st){
    const link=CM.stripeProdotto(CONFIG,cur);
    st.hidden=!link;
    if(link){
      st.href=link;st.target='_blank';
      const stText=st.querySelector('span')||st.appendChild(document.createElement('span'));
      stText.textContent=(c.etichettaStripe&&c.etichettaStripe[L])||(L==='it'?'Paga con carta':'Pay by card');
      wa.classList.remove('btn-primary');wa.classList.add('btn-ghost');
      em.classList.remove('btn-primary');em.classList.add('btn-ghost');
    }
  }
  /* Vendita diretta: si paga su Shopify. Compare solo se vendita-diretta.js
     dice che tutto è a posto (interruttore, P.IVA, dominio, variante). */
  const sh=$('productContactShopify');
  if(sh){
    const link=cur.persObbligatorio===true&&!persTxt?'':VD.linkProdotto(CONFIG,cur,sel.qty,persTxt?T('persMsg')+': '+persTxt:'');
    sh.hidden=!link;
    if(link){
      sh.href=link;sh.querySelector('span').textContent=T('vdCompra');
      if(st)st.hidden=true;
      [wa,em].forEach(b=>{b.classList.remove('btn-primary');b.classList.add('btn-ghost')});
    }else sh.removeAttribute('href');
  }
  const note=$('productContactNote');if(note)note.textContent=VD.daPartner(cur)?VD.testoPartner(cur,L):L==='it'?'Ti aiutiamo a scegliere materiale, finitura e personalizzazione prima di confermare il preventivo.':'We will help you choose material, finish and personalisation before confirming the quote.';
}
function renderVideoEmbed(url,poster){
  // YouTube: watch?v=ID, youtu.be/ID, shorts/ID
  const ytMatch=url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if(ytMatch){
    const id=ytMatch[1];
    return `<div style="position:relative;padding-bottom:56.25%;border-radius:var(--radius);overflow:hidden;background:#000"><iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1" title="Video prodotto" frameborder="0" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none"></iframe></div>`;
  }
  // TikTok: tiktok.com/@user/video/ID
  const ttMatch=url.match(/tiktok\.com\/@[\w.]+\/video\/(\d+)/);
  if(ttMatch){
    const id=ttMatch[1];
    return `<div style="position:relative;padding-bottom:177.78%;max-width:340px;margin:0 auto;border-radius:var(--radius);overflow:hidden;background:#000"><iframe src="https://www.tiktok.com/embed/v2/${id}" title="Video prodotto" frameborder="0" allow="autoplay" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:none"></iframe></div>`;
  }
  // direct mp4 / webm
  return `<video src="${url}" controls preload="none" playsinline ${poster?`poster="${imgV(poster)}"`:''}></video>`;
}

export function renderPP(){
  const a=matArt(cur.mat), c=CATS.find(k=>k.id===cur.cat);

  /* breadcrumb con sottocategoria */
  $('crumbName').textContent=cur.n[L];
  const sub=c&&c.sub&&c.sub[cur.sub-1];
  const catLink=$('crumbCatLink'), sep=$('crumbSubSep');
  if(c&&catLink){
    catLink.textContent=c.n[L];
    catLink.setAttribute('data-action','go-shop');
    catLink.setAttribute('data-arg',c.id);
    catLink.style.display='';
    if(sep) sep.style.display='';
  }

  /* badge dinamici */
  const badges=[];
  if(cur.tag==='New'||(cur.coll&&cur.coll.includes('new'))) badges.push('<span class="pp-badge pp-badge-new">'+(L==='it'?'Nuovo':'New')+'</span>');
  if(cur.tag==='Best'||(cur.coll&&cur.coll.includes('best'))) badges.push('<span class="pp-badge pp-badge-best">'+(L==='it'?'Bestseller':'Bestseller')+'</span>');
  if(cur.tag==='Limited') badges.push('<span class="pp-badge pp-badge-ltd">'+(L==='it'?'Edizione Limitata':'Limited')+'</span>');
  if(cur.stock===0) badges.push('<span class="pp-badge pp-badge-out">'+(L==='it'?'Esaurito':'Sold out')+'</span>');
  else if(cur.stock>0&&cur.stock<=3) badges.push('<span class="pp-badge pp-badge-low">'+(L==='it'?'Ultimi '+cur.stock+' pezzi':'Only '+cur.stock+' left')+'</span>');
  $('ppBadges').innerHTML=badges.join('');

  $('ppCat').textContent=c.n[L]+(sub?' · '+sub[L]:'');
  $('ppName').textContent=cur.n[L];
  $('ppName').classList.toggle('pp-title--lungo',String(cur.n[L]||'').length>48);

  /* rating row */
  {const rv=recensioniDi(cur),riga=$('ppStars')&&$('ppStars').parentElement;
   if(riga) riga.hidden=!rv.length;
   $('ppStars').textContent=rv.length?stelle(mediaRecensioni(rv)):'';
   $('ppRevCount').textContent=rv.length?'('+rv.length+' '+T('revs')+')':'';}

  $('ppProd').textContent=cur.prod+' '+T('days');
  {const daP=VD.daPartner(cur);['ppMadeIt','ppProdBox'].forEach(id=>{const x=$(id);if(x)x.hidden=daP});}
  $('ppMat').textContent=(MATN[cur.mat]&&MATN[cur.mat][L])||cur.mat||(L==='it'?'Da definire':'To be confirmed');
  $('ppMain').style.background=a.bg;
  /* fotoIntera: oggetti alti e stretti su bianco, da mostrare senza tagli */
  $('ppMain').classList.toggle('pp-intera',cur.fotoIntera===true);
  renderMaterialDetails();
  renderProductContactLinks();
  renderPerfettoPer();

  /* galleria principale con frecce */
  galShots=galleryOf(cur);
  galIdx=0;
  renderGalFrame();

  const tw=$('ppThumbs');
  tw.style.display=galShots.length>1?'':'none';
  tw.innerHTML=galShots.length>1?galShots.map((src,i)=>`<button type="button" class="thumb ${i===0?'on':''}" style="background:${a.bg}" data-action="pp-thumb" data-src="${src}" data-idx="${i}" aria-label="${L==='it'?'Foto':'Photo'} ${i+1} ${L==='it'?'di':'of'} ${galShots.length}" aria-pressed="${i===0?'true':'false'}"><img src="${src}" alt="${esc(VAR.altFoto(cur,src,L))}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:inherit"></button>`).join(''):'';

  /* frecce: mostra solo se più di 1 foto */
  const show=galShots.length>1?'':'none';
  document.querySelectorAll('.gal-arrow').forEach(a=>a.style.display=show);

  /* swipe touch */
  initGalSwipe();

  $('ppQty').textContent=sel.qty;
  /* titoli, elenchi e grassetti scritti nel pannello (sicuro: vedi testo-ricco.js),
     poi i «punti di forza» del pannello, che prima non comparivano da nessuna parte */
  {const dt=(cur.desc&&(cur.desc[L]||cur.desc.it))||T('descDefault');
   const ft=(Array.isArray(cur.caratteristiche)?cur.caratteristiche:[]).map(x=>String(x||'').trim()).filter(Boolean);
   $('ppDesc').innerHTML=descHtml(dt)+(ft.length&&L==='it'?'<h3>'+esc(T('ppFeatH'))+'</h3><ul class="pp-feat">'+ft.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'');}

  /* tab misure */
  $('ppSizes').innerHTML=(Array.isArray(cur.misure)&&cur.misure.length)
    ? `<table class="sz-tab"><caption>${T('szH')||'Misure e dettagli'}</caption><tbody>`
      + cur.misure.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td></tr>`).join('')
      + `</tbody></table>`
    : `<p class="pp-empty-tab">${L==='it'?'Nessuna misura disponibile per questo prodotto.':'No measurements available for this product.'}</p>`;

  /* tab recensioni — breakdown visivo */
  renderReviews();

  /* video — supporta mp4 diretto, YouTube, TikTok */
  $('ppVideo').innerHTML=cur.video?renderVideoEmbed(cur.video,cur.poster):'';

  /* embed */
  if(cur.embed){
    $('ppEmbed').innerHTML=`<h5 style="font-family:var(--fd);font-style:italic;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-soft);margin:24px 0 10px">${T('embedH')||'Configuratore'}</h5>
  <iframe src="${cur.embed}" loading="lazy" title="Configuratore" allow="clipboard-write" style="width:100%;height:480px;border:1px solid var(--line);border-radius:20px;background:var(--bg-deep)"></iframe>`;
  } else {
    $('ppEmbed').innerHTML='';
  }
  /* «prova prima»: link allo strumento collegato al prodotto (pannello → campo Prova).
     Solo strumenti del sito, mai un indirizzo libero. */
  const provaTxt=testoProva(cur,L);
  if(provaTxt) $('ppEmbed').insertAdjacentHTML('beforeend',`<a class="q-prova-link pp-prova" href="${cur.prova}">${esc(provaTxt)}</a>`);

  price();
  renderConfigurator();
  renderPers();
  renderSpedizione();
  ppTabShow('desc');

  /* correlati: prima manuale, poi auto, fino a 6 */
  const manual=(cur.rel||[]).map(id=>P.find(x=>x.id===id)).filter(x=>x&&!x.hidden&&x.id!==cur.id);   /* mai un prodotto nascosto */
  const auto=VIS().filter(x=>x.id!==cur.id&&!manual.some(m=>m.id===x.id)&&(x.cat===cur.cat||x.mat===cur.mat));
  const rel=[...manual,...auto].slice(0,6);
  const rs=$('relSec');
  if(rs) rs.style.display=rel.length?'':'none';
  $('relGrid').innerHTML=rel.map(x=>card(x)).join('');
}

function renderGalFrame(){
  const src=galShots[galIdx]||'';
  const art=$('ppArt');
  const display=$('ppMain');
  display?.classList.toggle('pp-no-photo',!src);
  /* Il trigger è #ppArt, non #ppMain: così le frecce gallery restano
     controlli separati, mai annidati dentro un altro pulsante. */
  art.tabIndex=src?0:-1;
  art.setAttribute('role','button');
  art.setAttribute('aria-disabled',String(!src));
  art.setAttribute('aria-label',src?(L==='it'?'Ingrandisci fotografia del prodotto':'Enlarge product photo'):(L==='it'?'Fotografia non disponibile':'Photo unavailable'));
  /* Nessuna foto disponibile: lascia visibile l'icona/gradiente del materiale,
     senza <img src=""> o zoom che si apre sul nulla. */
  const caption = L==='it' ? 'Foto del prodotto non disponibile' : 'Product photo unavailable';
  /* 2026-11-30: la foto grande usava sempre l'originale (fino a 180 KB anche
     sul telefono). Ora sceglie la variante 400/800 che esiste (regola 2) e la
     prima foto si chiede con priorità alta: è il contenuto principale. */
  const raw=src.replace(/\?.*$/,'');
  const ws=variantsOf(raw);
  const set=ws.length?` srcset="${ws.map(w=>imgV(raw.replace(/\.webp$/,'-'+w+'.webp'))+' '+w+'w').join(', ')}, ${src} 1600w" sizes="(max-width:820px) 92vw, 560px"`:'';
  art.innerHTML = artIcona(cur) + (src
    ? `<img class="pimgph" src="${src}"${set} alt="${esc(VAR.altFoto(cur,src,L))}" loading="eager"${galIdx===0?' fetchpriority="high"':''} onerror="this.remove()">`+
      `<span class="pp-zoomhint">${icon('search')} ${T('zoomHint')||'Clicca per ingrandire'}</span>`+
      ((cur.imgIndicativa&&galIdx===0)?`<span class="pp-indicativa">${T('imgIndicativaLunga')||'Immagine indicativa: ogni pezzo è realizzato su misura e ti mandiamo la bozza da approvare.'}</span>`:'')
    : `<span class="pp-photo-label">${caption}</span>`);
  /* sincronizza thumbnail */
  document.querySelectorAll('#ppThumbs .thumb').forEach((el,i)=>{el.classList.toggle('on',i===galIdx);el.setAttribute('aria-pressed',String(i===galIdx));});
}

function initGalSwipe(){
  const box=$('ppMain'); if(!box||box._swipeInit) return;
  box._swipeInit=true;
  let sx=0;
  box.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  box.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-sx;
    if(Math.abs(dx)>40){dx<0?galNext():galPrev();}
  },{passive:true});
}

export function galPrev(){if(!galShots.length)return;galIdx=(galIdx-1+galShots.length)%galShots.length;renderGalFrame()}
export function galNext(){if(!galShots.length)return;galIdx=(galIdx+1)%galShots.length;renderGalFrame()}

function renderReviews(){
  const rv=recensioniDi(cur);
  const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if(!rv.length){
    $('ppReviews').innerHTML=`<p class="pp-empty-tab">${L==='it'?'Ancora nessuna recensione per questo prodotto. Dopo la consegna ti chiediamo un parere: lo pubblichiamo solo se è di un cliente verificato.':'No reviews for this product yet. After delivery we ask for your feedback, published only from verified customers.'}</p>`;
    return;
  }
  const media=mediaRecensioni(rv);
  $('ppReviews').innerHTML=`<div class="rv-overview"><div class="rv-big"><span class="rv-score">${media.toLocaleString(L==='it'?'it-IT':'en-GB')}</span><div class="rv-stars-big">${stelle(media)}</div><span class="rv-tot">${rv.length} ${T('revs')}</span></div></div>
    <ul class="rv-lista">${rv.map(r=>`<li><strong>${esc(r.w||'')}</strong> ${stelle(+r.st||5)}<p>${esc((r.q&&(r.q[L]||r.q.it))||'')}</p></li>`).join('')}</ul>`;
}

/* ---- tab switching ---- */
export function ppTabShow(tab){
  document.querySelectorAll('.pp-tab').forEach(b=>{
    const on=b.dataset.tab===tab;
    b.classList.toggle('active',on);
    b.setAttribute('aria-selected',on);
  });
  document.querySelectorAll('.pp-panel').forEach(p=>p.classList.remove('active'));
  const panel=$('ppPanel'+tab.charAt(0).toUpperCase()+tab.slice(1));
  if(panel) panel.classList.add('active');
}

export function galleryOf(x){
  return fotoDisponibili(x).map(imgV);
}
export function ppThumb(el){
  const idx=Number(el?.dataset?.idx);
  if(!Number.isInteger(idx)||idx<0||idx>=galShots.length) return;
  galIdx=idx;
  renderGalFrame();
}
export function qty(d){sel.qty=Math.max(1,sel.qty+ +d);$('ppQty').textContent=sel.qty;price()}

/* ===== CONFIGURATORE PRODOTTO =====
   Solo la taglia, con moltiplicatore di prezzo.
   sel.sizeIdx → indice della taglia scelta
   sel.sizeMul → moltiplicatore prezzo (es. 1.0 = base, 1.4 = +40%)

   Il MATERIALE non si sceglie qui. Prima la pagina proponeva anche i materiali
   usati da ALTRI prodotti della stessa categoria: su un prodotto in Metallo
   comparivano Legno, Plexiglass e PLA, che per quel prodotto non esistono e non
   cambiavano nulla nell'ordine. Il materiale è quello impostato nell'Admin ed è
   già scritto sopra la scheda. */
const SIZE_MULS={
  'S':0.8,'XS':0.7,'M':1.0,'L':1.25,'XL':1.5,'XXL':1.8,
  'A4':1.0,'A3':1.4,'A2':1.8,'A1':2.4,'A0':3.0,
  '15 cm':0.7,'20 cm':0.85,'25 cm':1.0,'30 cm':1.25,'40 cm':1.6,'50 cm':2.0,'60 cm':2.5,
  'Piccolo':0.75,'Medio':1.0,'Grande':1.35,
  /* 'XL' stava scritto due volte: 1.5 fra le taglie dei capi e 1.6 qui.
     In un oggetto letterale vince l'ultimo, quindi ogni capo in XL veniva
     prezzato con il moltiplicatore della scala Piccolo/Medio/Grande, e
     nessuno poteva accorgersene guardando la riga giusta.
     Resta il valore delle taglie, che è quello usato dai capi. */
  'Extra large':1.6,
};
/* BUNDLE — la scelta contiene più pezzi: si dice quali modelli.
   Ogni pezzo ha il suo menu, e lo stesso modello si può prendere due volte.
   Se i pezzi sono tanti quanti i modelli è il set completo: niente da scegliere. */
const pezziScelti=()=>{const v=varianteScelta();return v?v.pz:0};
function modelliScelti(){
  const n=pezziScelti();if(n<2)return [];
  const m=VAR.modelliBundle(cur,P);
  if(n===m.length)return m.map(x=>x.id);
  return Array.from({length:n},(_,i)=>{const id=(sel.mod||[])[i];return m.some(x=>x.id===id)?id:m[i%m.length].id});
}
const nomiBundle=()=>{const c=new Map();modelliScelti().forEach(id=>c.set(id,(c.get(id)||0)+1));
  return [...c].map(([id,q])=>{const x=P.find(k=>k.id===id);return (q>1?q+'× ':'')+(x.n[L]||x.n.it)}).join(', ')};
function bundleHtml(){
  const ids=modelliScelti();if(!ids.length)return '';
  const m=VAR.modelliBundle(cur,P),nome=x=>esc(x.n[L]||x.n.it),tutti=ids.length===m.length;
  const foto=x=>`<img src="${imgV((variantsOf(x.img)||[]).includes(400)?x.img.replace(/\.webp$/,'-400.webp'):x.img)}" alt="" width="56" height="56" loading="lazy">`;
  return `<div class="cfg-var-h" id="ppBdlH">${esc(T(tutti?'bdlTutti':'bdlScegli'))}</div>
    <div class="cfg-bdl" role="group" aria-labelledby="ppBdlH">${ids.map((id,i)=>{const x=m.find(k=>k.id===id);
      return tutti?`<div class="cfg-bdl-r">${foto(x)}<span>${nome(x)}</span></div>`
        :`<div class="cfg-bdl-r">${foto(x)}<select data-bdl="${i}" aria-label="${esc(T('bdlModello'))} ${i+1}">${m.map(k=>`<option value="${k.id}"${k.id===id?' selected':''}>${nome(k)}</option>`).join('')}</select></div>`}).join('')}</div>`;
}
function renderConfigurator(){
  const cfg=$('ppConfigurator');
  if(!cfg)return;
  const sizeSel=$('ppSizeSel');
  if(!sizeSel)return;
  /* 2026-12-13 — VARIANTI VERE: ogni scelta ha il suo prezzo (scritto nel
     pannello) e, se ce l'ha, la sua foto. Hanno la precedenza sulla vecchia
     scala a moltiplicatori ricavata dalla tabella misure. */
  const vv=VAR.varianti(cur), s2=VAR.secondo(cur);
  if(vv.length>1||s2){
    cfg.style.display='block';sel.sizeIdx=undefined;sel.sizeMul=undefined;
    if(!(sel.vi>=0&&sel.vi<vv.length))sel.vi=0;
    if(!(s2&&sel.vi2>=0&&sel.vi2<s2.valori.length))sel.vi2=0;
    const mostra=prezziVisibili();
    /* 2026-12-14: seconda scelta (es. materiale) con l'eventuale sovrapprezzo */
    const gruppo=(id,tit,items,attr,cur_)=>`<div class="cfg-var-h" id="${id}">${esc(tit)}</div>
    <div class="cfg-var" role="radiogroup" aria-labelledby="${id}">${items.map((it,i)=>{const on=cur_===i;
      return `<button type="button" class="cfg-var-btn${on?' on':''}" role="radio" aria-checked="${on}" ${attr}="${i}"><span>${esc(VAR.nome(it,L))}</span>${it.prezzo?`<small>${it.prezzo}</small>`:''}</button>`}).join('')}</div>`;
    sizeSel.innerHTML=(vv.length>1?gruppo('ppVarH',VAR.etichetta(cur,L),vv.map((v,i)=>({n:v.n,prezzo:mostra?eur(VAR.prezzoDi(cur,i,sel.vi2))+(VAR.risparmio(cur,i)?' · '+T('bdlRisparmi')+' '+eur(VAR.risparmio(cur,i)):''):''})),'data-cfgvar',sel.vi):'')+bundleHtml()+
      (s2?gruppo('ppVarH2',VAR.etichetta2(cur,L),s2.valori.map(v=>({n:v.n,prezzo:mostra&&v.extra>0?'+ '+eur(v.extra):''})),'data-cfgvar2',sel.vi2):'');
    /* se la seconda scelta è il materiale, la riga «Materiale» segue la scelta */
    if(s2&&/materia/i.test(VAR.etichetta2(cur,'it'))&&$('ppMat'))$('ppMat').textContent=VAR.nome(s2.valori[sel.vi2],L);
    sizeSel.querySelectorAll('[data-bdl]').forEach(s=>s.onchange=()=>{
      const i=+s.dataset.bdl;sel.mod=modelliScelti();sel.mod[i]=+s.value;
      renderConfigurator();renderProductContactLinks();
      const f=sizeSel.querySelector('[data-bdl="'+i+'"]');if(f)f.focus()});
    const vaiFoto=img=>{if(!img)return;const k=galShots.findIndex(x=>x.split('?')[0]===img);if(k>=0){galIdx=k;renderGalFrame()}};
    sizeSel.querySelectorAll('[data-cfgvar]').forEach(b=>b.onclick=()=>{
      sel.vi=+b.dataset.cfgvar;const v=vv[sel.vi];vaiFoto(v&&v.img);
      renderConfigurator();price();renderProductContactLinks();});
    sizeSel.querySelectorAll('[data-cfgvar2]').forEach(b=>b.onclick=()=>{
      sel.vi2=+b.dataset.cfgvar2;const v=s2.valori[sel.vi2];vaiFoto(v&&v.img);
      renderConfigurator();price();renderProductContactLinks();});
    return;
  }
  /* raccoglie taglie da misure: voci che hanno moltiplicatore noto */
  const sizes=(cur.misure||[]).filter(r=>SIZE_MULS[r[0]]||SIZE_MULS[r[1]]);
  const showSize=sizes.length>1;
  cfg.style.display=showSize?'block':'none';
  /* --- selezione taglia --- */
  if(showSize){
    sizeSel.innerHTML=`<div style="margin-bottom:6px;font-size:13px;font-weight:600;color:var(--ink-soft)">${L==='it'?'Taglia / Formato':'Size / Format'}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${sizes.map((r,i)=>{
      const label=r[0], val=r[1], mul=SIZE_MULS[label]||SIZE_MULS[val]||1;
      const selected=(sel.sizeIdx??0)===i;
      const extra=mul!==1?` <small style="font-size:10px;opacity:.7">${mul>1?'+':''}${Math.round((mul-1)*100)}%</small>`:'';
      return `<button class="cfg-chip${selected?' on':''}" data-cfgsize="${i}" data-cfgmul="${mul}" style="border-color:${selected?'var(--accent)':'var(--line)'}${selected?';background:rgba(245,217,78,.1)':''}">${val}${extra}</button>`;
    }).join('')}</div>`;
    sizeSel.querySelectorAll('[data-cfgsize]').forEach(b=>b.onclick=()=>{sel.sizeIdx=+b.dataset.cfgsize;sel.sizeMul=+b.dataset.cfgmul;renderConfigurator();price();});
    if(sel.sizeIdx===undefined){sel.sizeIdx=0;sel.sizeMul=+sizeSel.querySelector('[data-cfgsize]')?.dataset.cfgmul||1;}
  } else { sizeSel.innerHTML='';sel.sizeIdx=undefined;sel.sizeMul=undefined; }
}

/* ===== PERSONALIZZAZIONE =====
   Solo sui prodotti spuntati «Si personalizza» nell'Admin. Dall'Admin si
   scelgono anche l'etichetta (persEtichetta), la lunghezza massima (persMax,
   predefinita 30) e se il testo è obbligatorio (persObbligatorio).
   L'anteprima sopra la foto è indicativa: la bozza vera si approva prima
   della produzione. Il testo va nel carrello e nel messaggio WhatsApp/email. */
const persMax=()=>{const n=+cur.persMax;return n>=1&&n<=120?Math.round(n):30};
function renderPers(){
  const box=$('ppPers'),inp=$('ppPersTxt');if(!box||!inp)return;
  const on=cur.personalizzabile===true;
  box.hidden=!on;
  if(!on){sel.pers='';paintPers();return}
  const lab=$('ppPersLab'),et=cur.persEtichetta;
  if(lab) lab.textContent=(et&&(et[L]||et.it))||T('persLabel');
  inp.maxLength=persMax();
  inp.placeholder=T('persPh');
  inp.required=cur.persObbligatorio===true;
  inp.value=sel.pers||'';
  if(!inp._pers){inp._pers=true;
    inp.addEventListener('input',()=>{sel.pers=inp.value.slice(0,persMax());inp.classList.remove('err');paintPers();renderProductContactLinks()});}
  paintPers();
}
function paintPers(){
  const t=String(sel.pers||'').trim(),pv=$('ppPersPrev'),cnt=$('ppPersCnt');
  if(pv){pv.textContent=t;pv.hidden=!t}
  if(cnt) cnt.textContent=cur.personalizzabile===true?(String(sel.pers||'').length+' / '+persMax()):'';
}
/* tempi di consegna dall'Admin (config.spedizione.tempiConsegna), se scritti */
function renderSpedizione(){
  const el=$('ppShip');if(!el)return;
  const g=VD.partner(cur);
  if(g){el.textContent=g.min+'–'+g.max+(L==='en'?' days':' giorni');return}
  const sp=CONFIG.spedizione||{},v=sp.tempiConsegna;
  const txt=v&&typeof v==='object'?(v[L]||v.it):v;
  el.textContent=String(txt||'').trim()||T('ppShipV');
}

const varianteScelta=()=>{const vv=VAR.varianti(cur);return vv.length>1?vv[sel.vi>=0&&sel.vi<vv.length?sel.vi:0]:null};
const secondaScelta=()=>{const s=VAR.secondo(cur);return s?s.valori[sel.vi2>=0&&sel.vi2<s.valori.length?sel.vi2:0]:null};
const unit=()=>{if(varianteScelta()||secondaScelta())return VAR.prezzoDi(cur,sel.vi>=0?sel.vi:0,sel.vi2>=0?sel.vi2:0);return cur.price*(sel.sizeMul||1)};
/* Prezzo lineare: prezzo unitario × quantità.
   Lo sconto a scaglioni è stato tolto insieme alla tabella che lo spiegava:
   tenerlo senza tabella avrebbe fatto cambiare il totale da solo, senza che
   il cliente potesse capire perché. Per gli ordini grandi c'è il preventivo. */
function price(){const u=unit();
  const visibili=visP(cur);
  $('ppPrice').textContent=prezzoP(u,cur);
  $('ppUnit').textContent=visibili&&pezziScelti()<2?T('perPiece'):'';
  $('ppTotal').textContent=prezzoP(u*sel.qty,cur);
  const sbb=$('sbBtn');if(sbb)sbb.firstChild.textContent=(visibili?T('ppAdd'):PR.etichettaAzione(CONFIG,L))+' ';
  const sb=$('sbPrice');if(sb){sb.textContent=prezzoP(u*sel.qty,cur);$('sbName').textContent=cur.n[L]}
  /* «Aggiungi al carrello» senza un prezzo è un vicolo cieco: diventa una
     richiesta di preventivo, che è quello che si vuole davvero. */
  /* Senza prezzi «Aggiungi — €0,00» non ha senso: il pulsante diventa la
     richiesta. Il totale accanto è nascosto dal CSS (.addbtn-tot). */
  document.querySelectorAll('[data-action="pp-add"]').forEach(b=>{
    const et=b.querySelector('span:not(.addbtn-tot):not(.arr)');
    if(!et) return;
    if(!b.dataset.testoOrig) b.dataset.testoOrig=et.textContent;
    et.textContent=visibili?b.dataset.testoOrig:PR.etichettaAzione(CONFIG,L);
  });
  /* .prezzo-on: qui il prezzo è una cifra vera anche se il resto del sito è a preventivo */
  document.documentElement.classList.toggle('senza-prezzi',!prezziVisibili());
  const pag=$('page-product');if(pag)pag.classList.toggle('prezzo-on',visibili);}
export function addFromPP(){
  /* Quando i prezzi sono disattivati, la CTA deve aprire un contatto reale,
     non aggiungere silenziosamente una riga al carrello. */
  if(!visP(cur)){
    renderProductContactLinks();
    const c=CONFIG.conversione||{};
    const primary=String(c.canalePrimario||'whatsapp').toLowerCase();
    const target=primary==='email'&&c.emailVisibile!==false?$('productContactEmail'):$('productContactWa');
    if(target&&!target.hidden&&target.href&&target.getAttribute('href')!=='#'){
      if(target.id==='productContactEmail')window.location.href=target.href;
      else window.open(target.href,'_blank','noopener,noreferrer');
    }else if(typeof go==='function'){go('quote')}
    return;
  }
  const vs=varianteScelta(),vs2=secondaScelta();
  const size=(vs||vs2)?[vs&&VAR.nome(vs,L)+(pezziScelti()>1?' ('+nomiBundle()+')':''),vs2&&VAR.nome(vs2,L)].filter(Boolean).join(' · '):(sel.sizeIdx!==undefined&&cur.misure)?(cur.misure[sel.sizeIdx]?.[1]||''):'';
  const matLabel=[(MATN[cur.mat]&&MATN[cur.mat][L])||cur.mat||'',size].filter(Boolean).join(' · ');
  const pers=cur.personalizzabile===true?String(sel.pers||'').trim():'';
  if(cur.personalizzabile===true&&cur.persObbligatorio===true&&!pers){
    const inp=$('ppPersTxt');
    if(inp){inp.classList.add('err');inp.scrollIntoView({block:'center',behavior:'smooth'});inp.focus({preventScroll:true})}
    toast(T('persReq'));return;
  }
  addToCart(cur.id,sel.qty,matLabel,pers,unit(),(vs||vs2)?{...(vs?{v:vs.n.it}:{}),...(vs2?{v2:vs2.n.it}:{})}:null);
}

/* ---- digitale ----
   La pagina la disegna digitale-ui.js, su digitale.json: lì un bundle
   dichiara anche cosa contiene, su che macchina è stato provato, con che
   licenza e come arriva al cliente. Qui resta solo l'ingresso nel
   carrello, che è uno per tutti e cinque i tipi.

   Il ramo `stripeLinks` che stava qui è stato tolto: `CONFIG.stripeLinks`
   non esiste in config.json, quindi era sempre l'altro ramo a scattare.
   Un pagamento vero si configura in `consegna.modo: "link"`, dove sta
   anche l'indirizzo con cui il cliente riceve il file. */
export function addDigital(id){
  const d=DIG.find(x=>x.id===+id);
  if(!d || d.stato!=='pubblicato' || d.price==null || !Number.isFinite(Number(d.price)) || Number(d.price)<0) return;
  /* Un bundle che non sa come arrivare al cliente non entra nel carrello,
     da nessuna strada: né dal bottone, né da tastiera, né da un data-id
     scritto a mano. Prima della consegna dichiarata, «Aggiungi» avrebbe
     promesso un file che nessuno manda. */
  const c=(d.consegna||{}).modo;
  const ok=c==='email'||(c==='link'&&/^https?:\/\//i.test(String((d.consegna||{}).url||'')));
  if(!ok){console.warn('[INGLY] bundle #'+d.id+': consegna non dichiarata, non aggiunto');return}
  cart=CM.aggiungi(cart,{...CM.daDigitale(d),bg:MAT_ART.File.bg});
  renderCart();saveCart();toast(T('added'));openCart();
}

/* ---- carrello ---- */
/* soglia spedizione gratuita: dall'Admin (config.spedizione.sogliaGratis), 79 se assente */
const FREE_SHIP=(CONFIG.spedizione&&Number.isFinite(+CONFIG.spedizione.sogliaGratis)&&CONFIG.spedizione.sogliaGratis!==null)?+CONFIG.spedizione.sogliaGratis:79;
const COUPONS={'INGLY10':{pct:.10,label:'−10%'},'INGLY15':{pct:.15,label:'−15%'},'LASER20':{pct:.20,label:'−20% Laser'}};
let activeCoupon=null;

/* Il carrello ha UNA forma di riga, per tutti e cinque i tipi — oggetto,
   materiale, file, corso, pezzo su misura. La costruisce commerce.js, e da
   quel momento nessuno qui chiede più «che tipo sei»: chiede il nome, il
   prezzo unitario, la quantità.

   Prima ogni tipo portava la propria forma, e la catena di ternari che le
   distingueva stava scritta in quattro posti. In uno dei quattro — il
   messaggio di checkout — il ramo del Lab non c'era: un carrello con una
   variante di materiale leggeva `i.p.n` su una riga senza `p` e il bottone
   si fermava con un errore, senza dire niente a nessuno. */
function saveCart(){try{localStorage.setItem('ingly_cart',JSON.stringify(CM.serializza(cart)))}catch(e){}}
function loadCart(){
  try{
    const c=localStorage.getItem('ingly_cart'); if(!c) return;
    /* legge anche le tre forme vecchie: chi aveva il carrello pieno al
       momento dell'aggiornamento non deve trovarlo vuoto */
    cart=reconcileStock(CM.deserializza(c,{P,DIG}),P);
  }catch(e){}
}

/* Aggiunge una riga del Lab (variante di materiale, posto a un corso). */
export function addLab(lab,q=1,u=0){
  if(!lab||!lab.tipo||!lab.nome) return;
  cart=CM.aggiungi(cart,CM.daLab(lab,{q,unitario:u??0}));
  renderCart();saveCart();toast(T('added'));openCart();
}

export function addToCart(id,q=1,mat,txt,u,conf=null){
  const x=P.find(k=>k.id===+id); if(!x||x.hidden===true) return;
  const allowed=canAddUnits(x,cart,q);
  if(!allowed.allowed){
    toast(L==='it'?'Prodotto esaurito: quantità non disponibile.':'Sold out: quantity unavailable.');
    return;
  }
  cart=CM.aggiungi(cart,CM.daProdotto(x,{
    q:allowed.quantity, mat:mat||(MATN[x.mat]||{})[L]||x.mat||'',
    txt:txt||'',unitario:u??x.price,conf,bg:matArt(x.mat).bg,
  }));
  renderCart();saveCart();toast(T('added'));openCart();
}
export function rmCart(i){cart.splice(+i,1);renderCart();saveCart()}
export function cQty(i,d){
  i=+i; const r=cart[i]; if(!r||r.qFissa) return;
  const proposed=Math.max(1,r.q+Number(d||0));
  const p=['physical','custom'].includes(r.tipo)?P.find(p=>String(p.id)===String(r.id)):null;
  const stock=trackedStock(p);
  if(stock!==null){
    const room=Math.max(0,stock-reservedUnits(cart,r.id,i));
    if(room===0){cart.splice(i,1);renderCart();saveCart();return}
    if(proposed>room){
      r.q=room;
      toast(L==='it'?'Quantità massima disponibile raggiunta.':'Maximum available quantity reached.');
    }else r.q=proposed;
  }else r.q=proposed;
  renderCart();saveCart();
}

export function applyCoupon(){
  const code=($('drCouponInput').value||'').trim().toUpperCase();
  const msg=$('drCouponMsg');
  const cp=COUPONS[code];
  if(cp){ activeCoupon={...cp,code}; msg.textContent='✓ '+cp.label+' applicato!'; msg.className='dr-coupon-msg ok'; }
  else { activeCoupon=null; msg.textContent=L==='it'?'Codice non valido.':'Invalid code.'; msg.className='dr-coupon-msg err'; }
  renderCart();
}

export function renderCart(){
  // Repainting an item removes its button from the DOM. Restore keyboard
  // focus to the equivalent action so Tab/Enter users can continue editing.
  const itemRoot=$('drItems');
  const active=document.activeElement;
  const hadItemFocus=!!(active&&itemRoot?.contains(active));
  const priorAction=hadItemFocus?active.dataset.action:null;
  const priorIndex=hadItemFocus?Number(active.dataset.i):NaN;
  const priorDelta=hadItemFocus?active.dataset.d:null;
  /* un solo calcolo per il badge, la barra della spedizione e i totali:
     tre reduce separati sono tre occasioni di mostrare tre numeri diversi */
  const tot=CM.totali(cart,{coupon:activeCoupon,soglia:FREE_SHIP});
  const n=tot.pezzi;
  /* carrello tutto acquistabile: prezzi e totale si vedono */
  const pagabile=!!VD.linkCarrello(CONFIG,cart,P);
  const visC=prezziVisibili()||pagabile,prezzoC=v=>visC?eur(v):prezzo(v);
  const b=$('cartBadge'); b.textContent=n; b.classList.toggle('on',n>0);
  const dc=$('drCount'); if(dc) dc.textContent=n?n+(L==='it'?' articoli':' items'):'';

  /* items */
  $('drItems').innerHTML=cart.length
    ? cart.map((i,x)=>{
        /* la riga sa già dirsi: nessun ramo per tipo, quindi nessun tipo
           che resta fuori quando se ne aggiunge uno */
        const nm=CM.nomeIn(i.nome,L);
        const qtyGroup=L==='it'?'Quantità per ':'Quantity for ';
        const increase=L==='it'?'Aumenta quantità di ':'Increase quantity of ';
        const decrease=L==='it'?'Diminuisci quantità di ':'Decrease quantity of ';
        const remove=L==='it'?'Rimuovi dal carrello: ':'Remove from cart: ';
        const ic=i.icon;
        const bg=i.bg||matArt().bg;
        const meta=CM.nomeIn(i.meta,L);
        const unitPrice=prezzoC(i.unitario);
        return `<div class="ditem">
          <div class="di-img" style="background:${bg}">${ic}</div>
          <div style="flex:1;min-width:0">
            <h4>${esc(nm)}</h4>
            <div class="di-meta">${esc(meta)}</div>
            <div class="di-actions">
              ${(i.qFissa)?'':`<div class="qty" role="group" aria-label="${esc(qtyGroup+nm+': '+i.q)}"><button type="button" data-action="cart-qty" data-i="${x}" data-d="-1" aria-label="${esc(decrease+nm)}">−</button><b aria-hidden="true">${i.q}</b><button type="button" data-action="cart-qty" data-i="${x}" data-d="1" aria-label="${esc(increase+nm)}">+</button></div>`}
              <button type="button" class="di-rm" data-action="cart-rm" data-i="${x}" aria-label="${esc(remove+nm)}">${T('rm')}</button>
            </div>
          </div>
          <div class="di-price-col">
            <span class="di-price">${prezzoC(CM.prezzoRiga(i))}</span>
            ${(visC&&i.q>1)?`<span class="di-unit">${unitPrice} cad.</span>`:''}
          </div>
        </div>`;
      }).join('')
    : `<div class="dr-empty">
        <div class="ill"><svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/><path d="M9.5 11v3M14.5 11v3" opacity=".5"/></svg></div>
        <b>${T('crtE')}</b><p>${T('crtE2')}</p>
        <button class="btn btn-primary" style="margin-top:16px" data-action="go" data-arg="shop">${L==='it'?'Vai allo shop':'Go to shop'}</button>
      </div>`;

  /* barra spedizione gratuita */
  const sub=tot.subtotale;
  const bar=$('drShipBar'), fill=$('drShipFill'), msg=$('drShipMsg');
  if(bar){
    /* la barra «ti mancano X€» presuppone dei prezzi: senza, non dice niente */
    if(!cart.length||!prezziVisibili()){ bar.style.display='none'; }
    else if(tot.spedizioneGratis){
      bar.style.display='';
      fill.style.width='100%';
      msg.textContent=L==='it'?'🎉 Spedizione gratuita inclusa!':'🎉 Free shipping included!';
      msg.className='dr-ship-msg ok';
    } else {
      bar.style.display='';
      fill.style.width=tot.percorso+'%';
      const manca=prezzo(tot.mancanti);
      msg.textContent=(L==='it'?`Aggiungi ancora ${manca} per la spedizione gratuita`:`Add ${manca} more for free shipping`);
      msg.className='dr-ship-msg';
    }
  }

  /* totali con coupon */
  const discountAmt=tot.sconto, total=tot.totale;
  const subEl=$('drSubtotal'); if(subEl) subEl.textContent=prezzoC(sub);
  const dr=$('drDiscountRow');
  if(dr){
    dr.style.display=activeCoupon?'flex':'none';
    const lbl=$('drCouponLabel'); if(lbl) lbl.textContent=activeCoupon?activeCoupon.label:'Sconto';
    const dv=$('drDiscountVal'); if(dv) dv.textContent='−'+eur(discountAmt);
  }
  $('drTotal').textContent=prezzoC(total);
  /* senza prezzi il coupon non ha niente da scontare: il pannello sparisce */
  const cpBox=document.querySelector('.dr-coupon'); if(cpBox) cpBox.style.display=prezziVisibili()?'':'none';
  if(dr&&!prezziVisibili()) dr.style.display='none';
  /* il carrello diventa una lista di cose su cui farsi fare un prezzo */
  document.querySelectorAll('[data-action="checkout-wa"]').forEach(b=>{
    if(!b.dataset.testoOrig) b.dataset.testoOrig=b.textContent;
    b.textContent=visC?b.dataset.testoOrig:PR.etichettaAzione(CONFIG,L);
  });
  const cas=$('drawer');if(cas)cas.classList.toggle('prezzo-on',visC);
  /* tutto il carrello in un pagamento solo, se ogni riga è collegata a Shopify */
  const pay=$('checkoutShopify');
  if(pay){
    const link=VD.linkCarrello(CONFIG,cart,P,{coupon:activeCoupon});
    pay.hidden=!link;link?pay.setAttribute('href',link):pay.removeAttribute('href');
    /* la spedizione la calcola Shopify: qui non si promette altro */
    const nt=document.querySelector('.dr-note span');if(nt)nt.textContent=T(link?'vdNota':'crtN');
    const wb=$('checkoutBtn');
    if(wb){wb.classList.toggle('btn-primary',!link);wb.classList.toggle('btn-ghost',!!link)}
  }
  if(hadItemFocus){
    const idx=Number.isInteger(priorIndex)?priorIndex:0;
    const buttons=[...itemRoot.querySelectorAll('button[data-action]')];
    const same=buttons.find(el=>el.dataset.action===priorAction&&Number(el.dataset.i)===idx&&
      (priorAction!=='cart-qty'||el.dataset.d===priorDelta));
    const fallback=buttons.find(el=>el.dataset.action==='cart-rm'&&Number(el.dataset.i)===Math.min(idx,cart.length-1))||
      $('drawer')?.querySelector('[data-action="close-cart"]');
    (same||fallback)?.focus({preventScroll:true});
  }
}

export function openCart(){
  const drawer=$('drawer');
  if(!drawer)return;
  drawer.removeAttribute('inert');
  drawer.setAttribute('aria-hidden','false');
  drawer.classList.add('open');$('overlay').classList.add('open');
  openFocusLayer(drawer,{initialFocus:drawer.querySelector('[data-action="close-cart"]'),onEscape:closeCart});
}
export function closeCart(){
  const drawer=$('drawer'); if(!drawer)return;
  drawer.classList.remove('open');$('overlay').classList.remove('open');
  drawer.setAttribute('aria-hidden','true');
  drawer.setAttribute('inert','');
  closeFocusLayer(drawer);
}

function confirmCurrentStock(){
  const updated=reconcileStock(cart,P);
  const compact=rows=>rows.map(r=>[r.rif,r.q]);
  if(JSON.stringify(compact(updated))!==JSON.stringify(compact(cart))){
    cart=updated;saveCart();renderCart();openCart();
    toast(L==='it'?'Disponibilità cambiata: controlla le quantità prima dell’ordine.':'Availability changed: review cart quantities before ordering.');
    return false;
  }
  return true;
}
export function checkoutWhatsApp(){
  if(!confirmCurrentStock())return;
  if(!cart.length){ toast(T('crtE')); return }
  /* Il canale è una scelta dell'Admin, non una costante del codice: il
     modello dice quale si può usare davvero e, se quello chiesto è
     configurato a metà, quale lo sostituisce. Un bottone «Paga ora» con un
     link vuoto è peggio di un bottone che non c'è. */
  const ad=CM.adattatore(CONFIG);
  if(ad.modo==='PAYMENT_LINK'||ad.modo==='EXTERNAL_CHECKOUT'){
    window.open(ad.url,'_blank','noopener'); onOrderPlaced(); return;
  }
  if(ad.modo!=='WHATSAPP'){ checkoutEmail(); return }
  const num=ad.numero;
  const tot=CM.totali(cart,{coupon:activeCoupon,soglia:FREE_SHIP});
  const total=tot.totale;
  const ship=tot.spedizioneGratis?(L==='it'?'Spedizione: GRATUITA':'Shipping: FREE'):(L==='it'?'Spedizione: da concordare':'Shipping: to be agreed');
  let msg=(prezziVisibili()
    ?(L==='it'?'👋 Ciao INGLY Design! Vorrei ordinare:':'👋 Hi INGLY Design! I would like to order:')
    :(L==='it'?'👋 Ciao INGLY Design! Vorrei un preventivo per:':'👋 Hi INGLY Design! I would like a quote for:'))+'\n\n';
  /* Una sola funzione descrive il carrello, così il messaggio non può
     raccontare un carrello diverso da quello disegnato e nessun tipo di
     riga resta fuori. Era esattamente il difetto: qui mancava il ramo del
     Lab, e una variante di materiale nel carrello fermava il bottone. */
  msg+=CM.descriviCarrello(cart,{L,prezzi:prezziVisibili(),eur})+'\n';
  if(prezziVisibili()){
    msg+='\n'+ship;
    if(activeCoupon) msg+=`\n${L==='it'?'Codice sconto':'Discount code'}: ${activeCoupon.code} (${activeCoupon.label})`;
    msg+='\n'+(L==='it'?'Totale stimato':'Estimated total')+': *'+eur(total)+'*';
  } else {
    /* nessuna cifra: è una richiesta di preventivo, non un ordine */
    msg+='\n'+(L==='it'?'Potete indicarmi il preventivo per questi articoli?'
                       :'Could you send me a quote for these items?');
  }
  msg+='\n\n'+(L==='it'?'📍 Confermate il preventivo definitivo con prova grafica prima della produzione.':'📍 We\'ll confirm the final quote with a graphic proof before production.');
  msg+='\n'+refTag();
  window.open('https://wa.me/'+num+'?text='+encodeURIComponent(msg),'_blank');
  onOrderPlaced();
  /* premia l'utente con punti fedeltà */
  const pts = prezziVisibili()?Math.floor(total):0;
  try{
    const w = window._wish;
    if(w && w.addPoints) w.addPoints(pts);
  }catch(e){}
}

export function checkoutEmail(){
  if(!confirmCurrentStock())return;
  if(!cart.length){ toast(T('crtE')); return }
  /* porta alla pagina preventivo con prodotti pre-compilati nel campo note */
  const summary=cart.map(i=>CM.descriviRiga(i,L)).join(', ');
  go('quote');
  setTimeout(()=>{
    const note=document.getElementById('qNote');
    if(note&&!note.value) note.value=(L==='it'?'Prodotti carrello: ':'Cart items: ')+summary;
  },400);
  closeCart();
}

/* ---- controlli statici dello shop ---- */
export function setColl(c){collCur=c;renderColl()}
export function initShopControls(){
  loadCart();renderCart();
  $('q').addEventListener('input',()=>{renderShop();renderChips()});
  $('pRange').addEventListener('input',e=>{$('pv').textContent='€'+e.target.value;renderShop();renderChips()});
  $('sortSel').addEventListener('change',e=>setSort(e.target.value));
  /* L'ordinamento del telefono sta nella barra sopra la griglia, non nel
     pannello: si cambia più spesso dei filtri e non vale aprire un
     pannello per farlo. È lo stesso stato, non un secondo controllo. */
  $('sortSelM')?.addEventListener('change',e=>setSort(e.target.value));
  /* Esc chiude il pannello: su un pannello a schermo pieno è l'unica via
     d'uscita per chi usa la tastiera. */
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&$('shopFiltri')?.classList.contains('open')) chiudiFiltri();
  });
}


/* ===== 2.1 Zoom foto: lightbox con navigazione ===== */
let LBX={list:[],i:0};
export function openPhoto(src){
  LBX.list=[src]; LBX.i=0;
  const box=$('lightbox'); if(!box) return;
  box.hidden=false; document.body.style.overflow='hidden';
  document.body.classList.add('lbx-open'); paintLbx();
  openFocusLayer(box,{initialFocus:$('lbxClose'),onEscape:closeLightbox});
}
export function openLightbox(startSrc){
  LBX.list=galleryOf(cur); LBX.alt=null;
  if(!LBX.list.length) return;
  /* confronta i percorsi senza query (?v=) per trovare la foto giusta */
  const norm=s=>String(s||'').split('?')[0];
  const idx=LBX.list.findIndex(s=>norm(s)===norm(startSrc));
  LBX.i=idx>=0?idx:0;
  const box=$('lightbox'); if(!box) return;
  box.hidden=false; document.body.style.overflow='hidden';
  document.body.classList.add('lbx-open');
  paintLbx();
  openFocusLayer(box,{initialFocus:$('lbxClose'),onEscape:closeLightbox});
}
function paintLbx(){
  const im=$('lbxImg'); if(!im) return;
  im.src=LBX.list[LBX.i]||''; im.alt=LBX.alt?LBX.alt[LBX.i]||'':cur?VAR.altFoto(cur,String(LBX.list[LBX.i]||''),L):'';
  const multi=LBX.list.length>1;
  $('lbxPrev').style.display=multi?'':'none';
  $('lbxNext').style.display=multi?'':'none';
  $('lbxCount').textContent=multi?(LBX.i+1)+' / '+LBX.list.length:'';
}
export function lbxMove(d){ if(!LBX.list.length)return;
  LBX.i=(LBX.i+d+LBX.list.length)%LBX.list.length; paintLbx(); }
export function closeLightbox(){
  const box=$('lightbox'); if(!box) return;
  box.hidden=true; document.body.style.overflow='';
  document.body.classList.remove('lbx-open');
  closeFocusLayer(box);
}


/* ===== 2.2 Filtri condivisibili: stato nell'URL ===== */
let URL_LOCK=false;
export function syncFiltersToURL(){
  if(URL_LOCK) return;
  /* L'indirizzo dei filtri appartiene SOLO alla pagina shop.
     renderShop() gira a ogni caricamento anche quando lo shop non è la pagina
     visibile: senza questo controllo la home veniva riscritta in "/shop" e
     l'utente che digitava inglydesign.it si ritrovava sul catalogo. */
  const active=document.querySelector('.page.active');
  if(!active || active.id!=='page-shop') return;
  try{
    const q=[];
    const t=($('q')&&$('q').value||'').trim();
    if(t) q.push('q='+encodeURIComponent(t));
    if(F.cat.size) q.push('cat='+[...F.cat].join(','));
    if(F.mat.size) q.push('mat='+[...F.mat].join(','));
    if(F.sub.size) q.push('sub='+[...F.sub].join(','));
    if(F.mx) q.push('mx='+encodeURIComponent(F.mx));
    /* nell'indirizzo va lo slug, non l'id: è quello che si legge e si
       incolla, e il motore accetta entrambi in lettura */
    if(F.coll) q.push('coll='+encodeURIComponent(CL.rifDi(CL.trova(F.coll,window.INGLY))||F.coll));
    const pr=$('pRange'); if(pr && +pr.value<120) q.push('max='+pr.value);
    if(SORT&&SORT!=='rel') q.push('sort='+SORT);
    /* sotto la base del sito: «/shop» dalla radice del dominio, su GitHub
       Pages (…/website-ingly-xtool/), era un indirizzo che non esiste —
       ricaricato o condiviso, ogni filtro dello Shop dava 404 */
    /* solo la raccolta, nessun altro filtro: l'indirizzo è la sua pagina vera */
    const cAtt=F.coll?CL.trova(F.coll,window.INGLY):null;
    const soloColl=cAtt&&q.length===1&&q[0].startsWith('coll=');
    const next=soloColl?BASE+'collezioni/'+CL.rifDi(cAtt)+'/':BASE+'shop'+(q.length?'?'+q.join('&'):'');
    if(location.pathname+location.search!==next) history.replaceState(history.state,'',next);
  }catch(e){}
}
export function readFiltersFromURL(){
  try{
    const raw=location.search.slice(1)||location.hash.split('?')[1]||'';
    /* /collezioni/matrimonio/ → la raccolta «matrimonio», anche senza query */
    const mp=/\/collezioni\/([a-z0-9-]+)\/?$/.exec(location.pathname);
    if(!raw&&!mp) return false;
    const pr=new URLSearchParams(raw);
    URL_LOCK=true;
    F.cat.clear(); F.mat.clear(); F.sub.clear(); F.coll=''; F.mx='';
    /* Una collezione che non esiste più non deve svuotare lo shop: il
       parametro viene ignorato e si vede il catalogo intero. */
    const cPar=pr.get('coll')?CL.trova(pr.get('coll'),window.INGLY):null;
    if(cPar) F.coll=cPar.id;
    if(mp){ const cPath=CL.trova(mp[1],window.INGLY); F.coll=cPath?cPath.id:''; }
    if(pr.get('cat')) pr.get('cat').split(',').filter(Boolean).forEach(v=>F.cat.add(v));
    if(pr.get('mat')) pr.get('mat').split(',').filter(Boolean).forEach(v=>F.mat.add(v));
    if(pr.get('sub')) pr.get('sub').split(',').filter(Boolean).forEach(v=>F.sub.add(+v));
    if(/^[a-z0-9-]{1,40}$/.test(pr.get('mx')||'')) F.mx=pr.get('mx');
    if(pr.get('q')&&$('q')) $('q').value=pr.get('q');
    if(pr.get('max')&&$('pRange')){ $('pRange').value=pr.get('max');
      if($('pv')) $('pv').textContent='€'+pr.get('max'); }
    if(pr.get('sort')) SORT=pr.get('sort');
    URL_LOCK=false;
    return true;
  }catch(e){ URL_LOCK=false; return false }
}

/* ===== 2.2 Suggerimenti di ricerca ===== */
export function searchSuggest(term){
  const t=String(term||'').trim().toLowerCase();
  if(t.length<2) return [];
  const out=[];
  const seen=new Set();
  const push=(label,kind,action,arg)=>{ const k=kind+':'+arg; if(seen.has(k))return; seen.add(k); out.push({label,kind,action,arg}) };
  VIS().forEach(x=>{ if((x.n[L]||'').toLowerCase().includes(t)) push(x.n[L],'prodotto','open-product',x.id) });
  CATS.forEach(c=>{ if((c.n[L]||'').toLowerCase().includes(t)) push(c.n[L],'categoria','go-shop',c.id) });
  Object.keys(MATN).forEach(m=>{ const nm=(MATN[m]&&MATN[m][L])||m;
    if(nm.toLowerCase().includes(t)) push(nm,'materiale','sugg-mat',m) });
  return out.slice(0,7);
}


/* Apre una serie di immagini nella lightbox partendo da quella cliccata (portfolio) */
export function openSeries(list,startSrc,alt){
  const clean=(list||[]).filter(Boolean);
  if(!clean.length) return;
  LBX.list=clean; LBX.alt=alt||null;
  const i=clean.findIndex(s=>String(s).split('?')[0]===String(startSrc||'').split('?')[0]);
  LBX.i=i>=0?i:0;
  const box=$('lightbox'); if(!box) return;
  box.hidden=false; document.body.style.overflow='hidden';
  document.body.classList.add('lbx-open');
  paintLbx();
  openFocusLayer(box,{initialFocus:$('lbxClose'),onEscape:closeLightbox});
}


/* ===== Scheda progetto portfolio ===== */
export function openProject(idx){
  const t=(window.INGLY.PORT||[])[idx]; if(!t) return;
  const D=t[5]||{}; if(!Object.keys(D).length) return false;
  const box=document.getElementById('projModal'), body=document.getElementById('projBody');
  if(!box||!body) return false;
  const cover=t[3]||(D.foto&&D.foto[0]);
  const facts=[];
  if(D.cliente)facts.push(['Cliente',D.cliente]);
  if(D.data)facts.push(['Data',D.data]);
  if(D.durata)facts.push(['Durata',D.durata]);
  if(D.settore)facts.push(['Settore',D.settore]);
  if(D.macchina)facts.push(['Macchina',D.macchina]);
  if((D.materiali||[]).length)facts.push(['Materiali',D.materiali.join(', ')]);
  const story=(D.racconto&&(D.racconto[L]||D.racconto.it))||'';
  const linked=(D.prodotti||[]).map(id=>(window.INGLY.P||[]).find(x=>x.id===id)).filter(Boolean);
  body.innerHTML=
    (cover?`<img class="proj-hero" src="${imgV(cover)}" alt="${(t[1][L]||'').replace(/"/g,'')}">`:'')
    +`<div class="proj-eyebrow">${D.settore||'Progetto'}</div>`
    +`<h2 class="proj-title">${t[1][L]||t[1].it}</h2>`
    +((D.tag||[]).length?`<div class="proj-tags">${D.tag.map(x=>`<span class="proj-tag">${x}</span>`).join('')}</div>`:'')
    +(facts.length?`<div class="proj-facts">${facts.map(f=>`<div class="proj-fact"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>`:'')
    +(story?`<p class="proj-story">${story}</p>`:'')
    /* prima e dopo: lo stesso confronto trascinabile della sezione «Prima → Dopo» */
    +(D.prima&&D.dopo?`<div class="proj-ba proj-ba--pd">${htmlConfronto({titolo:t[1],prima:D.prima,dopo:D.dopo,tecnica:D.tecnica||'laser'},{L,mv:(window.INGLY&&window.INGLY.MV)||{},eager:true,sizes:'(max-width: 820px) 92vw, 640px'})}</div>`:'')
    +((D.foto||[]).length?`<div class="proj-gallery">${D.foto.map(f=>
        `<img src="${imgV(f)}" alt="" loading="lazy" data-action="proj-photo" data-arg="${f}">`).join('')}</div>`:'')
    +(D.video?`<div class="proj-video"><video src="${D.video}" controls preload="none" playsinline></video></div>`:'')
    +(linked.length?`<div class="proj-eyebrow" style="margin-top:18px">Prodotti del progetto</div>
        <div class="proj-linked">${linked.map(pr=>
        `<a class="btn" href="${urlProdotto(pr).slice(1)}" data-action="close-proj">${pr.n[L]}</a>`).join('')}</div>`:'')
    +((D.social||t[4])?`<div class="proj-linked"><a class="btn btn-primary" href="${D.social||t[4]}" target="_blank" rel="noopener">Guarda su Instagram ↗</a></div>`:'');
  box.hidden=false; document.body.style.overflow='hidden';
  initPrimaDopo();
  return true;
}
export function closeProject(){
  const box=document.getElementById('projModal'); if(!box) return;
  box.hidden=true; document.body.style.overflow='';
}
