/* ============ SEO (modulo) ============
   Meta dinamici per pagina, Open Graph, Twitter Card, canonical, hreflang
   e dati strutturati Schema.org (Organization + Product sulla pagina prodotto).
   Tutto generato dai dati dell'admin: nessuna duplicazione. */
import * as VD from './vendita-diretta.js';
import * as ENG from './seo-engine.js';
import * as SCH from './schema-engine.js';
import * as FAQ from './faq-engine.js';
import * as LAB from './lab.js';
import * as VERT from './verticali.js';
import * as PR from './prezzi.js';
import * as CL from './collezioni.js';
import { dominio, conBarra, normalizzaLink } from './indirizzo-vero.js';
import * as PSEO from './pagine-seo.js';
import { urlProdotto } from './indirizzo-prodotto.js';
const { CONFIG } = window.INGLY;
const S = CONFIG.seo || {};
const base = () => S.dominio ? dominio(S) : location.origin.replace(/\/+$/,'');
const abs = p => base() + '/' + String(p||'').replace(/^\/+/,'');

const set = (sel, attr, val) => {
  let el = document.head.querySelector(sel);
  if(!el){ el=document.createElement(sel.startsWith('link')?'link':'meta');
    const m=sel.match(/\[(\w+)="([^"]+)"\]/); if(m) el.setAttribute(m[1],m[2]);
    document.head.appendChild(el); }
  el.setAttribute(attr,val); return el;
};
const jsonld = (id,obj) => {
  let s=document.getElementById(id);
  if(!s){ s=document.createElement('script'); s.type='application/ld+json'; s.id=id; document.head.appendChild(s) }
  s.textContent=normalizzaLink(JSON.stringify(obj), base());
};

/* dati strutturati fissi: chi è INGLY (aiuta Google a mostrare il brand) */
export function initSeo(){
  /* I blocchi scritti prima che partisse l'applicazione hanno finito il loro
     lavoro: servivano ai crawler che non eseguono JavaScript. Da qui in poi
     scriviamo noi dati più ricchi e aggiornati per pagina, quindi i vecchi
     vanno tolti — non affiancati.
     Senza questo passaggio una scheda prodotto arrivava a dichiarare
     LocalBusiness tre volte e Product due: entità in conflitto, e Google
     nel dubbio non mostra prezzo, disponibilità e stelle nei risultati. */
  ['ld-statico','ld-prerender'].forEach(id=>{
    const el=document.getElementById(id); if(el) el.remove();
  });

  /* Grafo delle entità: azienda, sito (con la ricerca interna) e lavorazioni,
     collegati fra loro con @id. Prima erano blocchi separati e un motore non
     poteva sapere che il prodotto è venduto da quell'azienda. */
  const opt={ base:base(), social:Object.values(CONFIG.social||{}) };
  jsonld('ld-org', SCH.grafo([
    SCH.organizzazione(CONFIG,opt),
    SCH.sitoWeb(CONFIG,opt),
    SCH.servizi((window.INGLY.TECH)||[],{base:opt.base,azienda:S.azienda||'INGLY DESIGN'}),
  ]));
  set('meta[name="keywords"]','content',S.keywords||'');
  set('meta[name="theme-color"]','content','#0a0d18');
  set('meta[property="og:site_name"]','content',S.azienda||'INGLY DESIGN');
  set('meta[property="og:type"]','content','website');
  set('meta[name="twitter:card"]','content','summary_large_image');
}

/* meta della pagina corrente (chiamato dal router a ogni cambio pagina) */
export function updateSeo(page, L, T, product){
  const titles = {
    home:S.titolo||document.title, shop:T('shopH2'), digital:T('digEye'), business:T('bizH2'),
    portfolio:T('portH2'), about:T('abH2'), faq:T('faqH2'), quote:T('qH2'),
    materiali:(L==='en'?'Materials':'Materiali'),
    'stampa-3d':(L==='en'?'Custom 3D printing: prototypes, spares, lamps and lithophanes':'Stampa 3D su misura: prototipi, ricambi, lampade e litofanie'),
    forniture:(L==='en'?'Laser supplies: sheets, blanks and accessories':'Forniture per il laser: fogli, oggetti da personalizzare e accessori'),
    academy:'INGLY Academy',
    demo:(L==='en'?'Free xTool demo in Palermo, Sicily: M2 10/20/40W, C1, X1':'Demo xTool gratuita a Palermo, Sicilia: M2 10/20/40W, C1, X1'),
    tecnologie:(L==='en'?'Technologies':'Tecnologie'),
    macchine:(L==='en'?'xTool laser machines in Palermo: demos, advice and service':'Macchine laser xTool a Palermo: demo, consigli e assistenza')
  };
  const isProd = page==='product' && product;
  /* Pagina di settore aperta? Si legge dall'indirizzo invece di importare il
     router: seo.js è già importato DA navigation.js, e chiudere l'anello
     spezzerebbe il caricamento dei moduli.
     Senza questo blocco la pagina statica nasceva col titolo giusto e
     l'applicazione, appena partita, lo sostituiva con quello generico di
     Business — buttando via il motivo per cui la pagina esiste. */
  /* Scheda del Lab aperta? Stessa lettura dall'indirizzo del settore B2B:
     senza questo, la scheda del materiale nascerebbe col titolo giusto nella
     pagina statica e l'applicazione lo sostituirebbe un istante dopo con
     quello generico della sezione — buttando via il motivo per cui la
     pagina esiste. */
  const scheda = (() => {
    if(!['materiali','tecnologie','macchine','academy'].includes(page)) return null;
    const seg=location.pathname.split('?')[0].split('/').filter(Boolean);
    const i=seg.indexOf(page);
    const id=i>=0 ? seg[i+1] : null;
    if(!id || !/^[a-z0-9-]+$/.test(id)) return null;
    const D=window.INGLY||{};
    const e = page==='materiali' ? LAB.materiale(D,id)
            : page==='tecnologie' ? LAB.tecnologia(D,id)
            : page==='macchine' ? LAB.modello(D,id)
            : LAB.corso(D,id);
    return e ? { sezione:page, e } : null;
  })();

  const raccolta = (() => {
    if(page!=='shop') return null;
    const m=/\/collezioni\/([a-z0-9-]+)\/?$/.exec(location.pathname);
    let rif=m?m[1]:'';
    if(!rif){ try{ rif=new URLSearchParams(location.search).get('coll')||''; }catch(e){} }
    return rif ? CL.trova(rif, window.INGLY) : null;
  })();
  const vert = (() => {
    if(page!=='business') return null;
    const seg=location.pathname.split('?')[0].split('/').filter(Boolean);
    const i=seg.indexOf('business');
    const id=i>=0 ? seg[i+1] : null;
    return id ? VERT.perId((window.INGLY.VERTICALI)||[], id) : null;
  })();
  const azienda = S.azienda||'INGLY DESIGN';

  /* Title e description passano dal SEO Engine: nascono da modelli modificabili
     dall'Admin, così ogni prodotto ha un titolo suo invece di ripetere lo stesso
     schema fisso. Se un prodotto ha un titolo scritto a mano (p.seoTitolo)
     quello vince sempre: il modello è un buon default, non una gabbia. */
  let title, desc;
  if(scheda){
    const nome = LAB.lingua(scheda.e.n, L);
    const somm = LAB.lingua(scheda.e.sommario, L);
    const sez = scheda.sezione;
    title = sez==='materiali'
        ? (L==='en' ? `${nome} — laser cutting, engraving and printing | ${azienda}`
                    : `${nome} — taglio, incisione e stampa laser | ${azienda}`)
      : sez==='tecnologie'
        ? (L==='en' ? `${nome} — what it does and what it makes | ${azienda}`
                    : `${nome} — cosa fa e cosa realizza | ${azienda}`)
      : sez==='macchine'
        ? (scheda.e.inOfficina && scheda.e.demoDisponibile
            ? (L==='en' ? `${nome} — free demo and service in Palermo, Sicily | ${azienda}`
                        : `${nome} — demo gratuita e assistenza a Palermo, Sicilia | ${azienda}`)
            : (L==='en' ? `${nome} — service, repair and parts in Palermo, Sicily | ${azienda}`
                        : `${nome} — assistenza e riparazione a Palermo | ${azienda}`))
        : `${nome} | ${azienda}`;
    desc = somm || LAB.lingua(scheda.e.ruolo, L);
  } else if(page==='shop' && raccolta){
    /* /collezioni/<nome>/ o ?coll=: titolo e descrizione della raccolta.
       Prima il sito, appena carico, li sostituiva con «Il catalogo.» */
    const seoC=raccolta.seo||{};
    title=(CL.lingua(seoC.titolo,L)||CL.lingua(raccolta.n,L))+' | '+azienda;
    desc=CL.lingua(seoC.descrizione,L)||CL.lingua(raccolta.s,L)||S.descrizione||'';
  } else if(vert){
    const m=VERT.meta(vert,{L,azienda,citta:S.citta||''});
    title=m.titolo; desc=m.descrizione;
  } else if(isProd){
    const cat=(window.INGLY.CATS||[]).find(c=>c.id===product.cat);
    const MATN=window.INGLY.MATN||{};
    const ctx={ L, azienda, citta:S.citta||'',
      categoria:(cat&&cat.n&&cat.n[L])||'',
      materiale:(MATN[product.mat]&&MATN[product.mat][L])||product.mat||'' };
    title = product.seoTitolo || ENG.titoloProdotto(product,S,ctx);
    desc  = product.seoDescrizione || ENG.descrizioneProdotto(product,S,ctx);
  }else{
    title = ENG.titoloPagina(page,S,{
      pagina:ENG.soloTesto(titles[page]),
      azienda, claim:S.claim||S.titolo||'' });
    /* la home tiene il titolo scritto a mano, se c'è: è il più curato del sito */
    if(page==='home' && S.titolo) title=S.titolo;
    if(PSEO.titoloPagina(page,L)) title = PSEO.titoloPagina(page,L)+' — '+azienda;
    /* ogni pagina la sua descrizione (pagine-seo.js, la stessa delle pagine statiche) */
    desc = PSEO.descrizionePagina(page,L) || S.descrizione||'';
    /* la demo ha una descrizione sua: è la pagina che deve uscire per «demo xTool Palermo» */
    if(page==='demo') desc = L==='en'
      ? 'Try xTool machines for free in Palermo with INGLY DESIGN, official xTool Squad host: M2 10, 20 and 40 W, C1 Color Cutter, X1, P3, F2, O1 UV and WonderPress. Book via the xTool Support Demo Room; online demos across Italy.'
      : 'Prova gratis le macchine xTool a Palermo con INGLY DESIGN, host ufficiale xTool Squad: M2 10, 20 e 40 W, C1 Color Cutter, X1, P3, F2, O1 UV e WonderPress. Prenoti dalla Demo Room xTool Support; demo anche online in tutta Italia.';
  }
  /* direttiva per i motori: sempre indicizzabile salvo scelta esplicita */
  set('meta[name="robots"]','content',ENG.robots(page,S));
  /* Forniture spente dall'Admin: la pagina resta raggiungibile ma Google non la indicizza */
  if(page==='forniture'){const F=(window.INGLY||{}).FORNITURE;if(!(F&&F.attivo===true))set('meta[name="robots"]','content','noindex, follow')}
  /* URL canonico REALE della pagina.
     Prima era base()+'/#/'+page: indirizzi con '#' che Google collassa tutti
     sulla home, quindi canonical, og:url e hreflang puntavano di fatto a '/'.
     Il router usa la History API con percorsi puliti: il canonico deve
     rispecchiarli, e per il prodotto includere l'id, altrimenti tutte le schede
     dichiarano lo stesso canonico e Google ne indicizza una sola. */
  const url = conBarra(page==='home' ? base()+'/'
            : scheda        ? (scheda.sezione==='macchine' ? LAB.viaMacchina(scheda.e, base()) : base()+'/'+scheda.sezione+'/'+scheda.e.id)
            : raccolta      ? base()+'/collezioni/'+CL.rifDi(raccolta)+'/'
            : vert          ? VERT.indirizzo(vert, base())
            : isProd        ? urlProdotto(product, base())
            :                 base()+'/'+page);
  const img = isProd ? abs((CONFIG.cartellaImmagini||'img/')+product.id+'.webp') : abs(S.immagineSocial||'assets/images/og-image.jpg');

  document.title = title;
  set('meta[name="description"]','content',desc);
  set('link[rel="canonical"]','href',url);
  set('meta[property="og:title"]','content',title);
  set('meta[property="og:description"]','content',desc);
  set('meta[property="og:url"]','content',url);
  set('meta[property="og:image"]','content',img);
  set('meta[property="og:locale"]','content',L==='it'?'it_IT':'en_US');
  set('meta[name="twitter:title"]','content',title);
  set('meta[name="twitter:description"]','content',desc);
  set('meta[name="twitter:image"]','content',img);
  /* hreflang: stessa pagina, due lingue */
  set('link[rel="alternate"][hreflang="it"]','href',url);
  set('link[rel="alternate"][hreflang="en"]','href',url);
  set('link[rel="alternate"][hreflang="x-default"]','href',url);

  if(isProd){
    const cat=(window.INGLY.CATS||[]).find(c=>c.id===product.cat);
    jsonld('ld-product',{
      "@context":"https://schema.org","@type":"Product",
      "name":product.n[L], "sku":product.sku||('INGLY-'+product.id),
      "description":ENG.soloTesto(desc),
      "image":SCH.immagini(product,{base:base(),cartella:CONFIG.cartellaImmagini||"img/",L}),
      "review":SCH.recensioni(((window.INGLY.REVIEWS)||[]).filter(r=>r&&r.vf===true&&String(r.pid)===String(product.id)),{L}),
      "category":cat?cat.n[L]:undefined,
      "material":product.mat||undefined,
      /* un prodotto di un partner non è di marca INGLY */
      "brand":VD.daPartner(product)?undefined:{"@type":"Brand","name":S.azienda||"INGLY DESIGN"},
      /* solo recensioni verificate e collegate a questo prodotto: mai un voto
         inventato (prima: 4.9 fisso e il numero `rev` dei dati) */
      "aggregateRating":(()=>{const rv=((window.INGLY.REVIEWS)||[]).filter(r=>r&&r.vf===true&&String(r.pid)===String(product.id));
        return rv.length?{"@type":"AggregateRating","ratingValue":String(Math.round(rv.reduce((s,r)=>s+Math.max(1,Math.min(5,+r.st||5)),0)/rv.length*10)/10),
        "reviewCount":rv.length,"bestRating":"5","worstRating":"1"}:undefined})(),
      "offers":{"@type":"Offer",...((PR.mostraPrezzi(CONFIG)||VD.vendibile(CONFIG,product))?{"price":product.price,"priceCurrency":"EUR",
        "priceValidUntil":new Date(Date.now()+31536000000).toISOString().slice(0,10)}:{}),
        "availability":product.hidden?"https://schema.org/OutOfStock":"https://schema.org/InStock",
        "url":url,"itemCondition":"https://schema.org/NewCondition",
        "seller":{"@id":base()+SCH.ID.org},
        "hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"IT",
          "returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays":14,"returnMethod":"https://schema.org/ReturnByMail",
          "returnFees":"https://schema.org/FreeReturn"},
        "shippingDetails":{"@type":"OfferShippingDetails","shippingRate":{"@type":"MonetaryAmount","value":"0","currency":"EUR"},
          "doesNotShip":false,"deliveryTime":{"@type":"ShippingDeliveryTime","businessDays":{"@type":"QuantitativeValue","minValue":(VD.partner(product)||{min:3}).min,"maxValue":(VD.partner(product)||{max:7}).max}}}}
    });
    /* briciole di pane: Home › Categoria › Prodotto */
    const crumbs=[{"@type":"ListItem","position":1,"name":"Home","item":base()+'/'}];
    if(cat)crumbs.push({"@type":"ListItem","position":2,"name":cat.n[L],"item":base()+'/shop?cat='+cat.id});
    crumbs.push({"@type":"ListItem","position":crumbs.length+1,"name":product.n[L],"item":url});
    jsonld('ld-crumbs',{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":crumbs});
    /* FAQ della scheda: le stesse che finiscono nella pagina statica, così i
       dati strutturati non raccontano qualcosa di diverso da ciò che si legge. */
    const MATNx=window.INGLY.MATN||{};
    const faqs=FAQ.perProdotto(product,(window.INGLY.FAQS)||[],{L,
      azienda:S.azienda||'INGLY DESIGN',
      categoria:(cat&&cat.n&&cat.n[L])||'',
      materiale:(MATNx[product.mat]&&MATNx[product.mat][L])||product.mat||'',
      prezziNascosti:!PR.mostraPrezzi(CONFIG)&&!VD.vendibile(CONFIG,product)});
    const fs=FAQ.schema(faqs,{url});
    if(fs) jsonld('ld-pfaq',Object.assign({"@context":"https://schema.org"},fs));
    else { const e=document.getElementById('ld-pfaq'); if(e) e.remove() }
  } else {
    ['ld-product','ld-crumbs','ld-pfaq'].forEach(id=>{const s=document.getElementById(id);if(s)s.remove()});
  }

  /* Settore: servizio offerto, domande del settore e briciole di pane.
     Gli stessi dati che la pagina statica porta già scritti: qui vengono
     riscritti perché il grafo statico è stato rimosso all'avvio. */
  if(vert){
    jsonld('ld-vert', SCH.grafo([
      ...VERT.schema(vert,{L,base:base(),azienda,idAzienda:SCH.ID.org}),
      VERT.briciole(vert,{L,base:base()}),
    ]));
  } else { const s2=document.getElementById('ld-vert'); if(s2) s2.remove(); }

  /* Il catalogo come CollectionPage, non come semplice elenco: dichiara che è
     una pagina del sito che parla dell'azienda, e i due riferimenti @id lo
     ancorano al grafo invece di lasciarlo isolato. */
  if(page==='shop'){
    const prods=(window.INGLY.P||[]).filter(p=>!p.hidden);
    jsonld('ld-list', SCH.grafo([ SCH.paginaCollezione(prods,{
      base:base(), L, titolo:(S.azienda||'INGLY DESIGN')+' — Catalogo', url })
    ]));
  } else { const s=document.getElementById('ld-list'); if(s) s.remove(); }

  /* FAQ strutturate: compaiono come domande espandibili nei risultati Google */
  const faqs=(window.INGLY.FAQS||[]);
  if(page==='faq' && faqs.length){
    jsonld('ld-faq',{"@context":"https://schema.org","@type":"FAQPage",
      "mainEntity":faqs.slice(0,20).map(f=>({"@type":"Question","name":(f[0]&&f[0][L])||'',
        "acceptedAnswer":{"@type":"Answer","text":ENG.soloTesto((f[1]&&f[1][L])||'')}}))});
  } else { const s=document.getElementById('ld-faq'); if(s) s.remove(); }
}
