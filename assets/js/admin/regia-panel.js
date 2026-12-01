/* ============ PANNELLO «REGIA: GOOGLE, AI E MARKETING» ============
   Richiesta del titolare (30/11/2026): avere nel pannello i tool per tenere
   tutto sotto controllo e pilotare la crescita del sito.

   Cinque blocchi:
   1. Strumenti: i link diretti (Search Console, Google Business, statistiche,
      test di Google) già puntati su INGLY DESIGN.
   2. Scheda Google e recensioni: i link (modificabili qui) e il messaggio
      pronto da mandare ai clienti, con il pulsante WhatsApp.
   3. Controllo dal vivo: legge il sito pubblicato (sitemap, robots, llms.txt,
      indirizzo canonico) e dice cosa è a posto e cosa no.
   4. Piano di lavoro: la lista delle cose da fare per Google e per le AI,
      con la data in cui sono state fatte (salvata nei dati, CONFIG.regia).
   5. Comandi per Claude: le richieste pronte da incollare in Claude Code per
      usare le skill di marketing, SEO e contenuti installate nel progetto.

   Stesso schema di seo-engine-panel.js: script classico, vede le globali
   dell'Admin (S, markDirty, toast, esc), si aggancia a go() senza toccarlo.
   Nessuna chiave, nessun dato inviato fuori: solo link e letture del sito. */
(function(){
  'use strict';

  const VIEW_ID = 'regia';
  /* In lettura non si crea nulla nei dati: aprire la Regia segnava «1 modifica
     in bozza» (un campo vuoto creato solo guardando). Si crea scrivendo. */
  const seo   = () => (S.CONFIG.seo   = S.CONFIG.seo   || {});
  const fattoLettura = () => ((S.CONFIG.regia && S.CONFIG.regia.fatto) || {});
  const fattoScrittura = () => { S.CONFIG.regia = S.CONFIG.regia || {}; return (S.CONFIG.regia.fatto = S.CONFIG.regia.fatto || {}); };
  const e = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));

  const DOMINIO = 'https://inglydesign.it';
  const dominio = () => String(seo().dominio || DOMINIO).replace(/\/+$/, '').replace(/^https?:\/\/www\.inglydesign\.it$/i, DOMINIO);
  const linkGoogle = u => /^https:\/\/(g\.page|search\.google\.com|www\.google\.[a-z.]+|maps\.app\.goo\.gl|business\.google\.com)\//.test(String(u || '').trim());
  const linkHttps = u => /^https:\/\/[^\s"'<>]+$/.test(String(u || '').trim());

  /* ---------- 1. strumenti ---------- */
  function strumenti(){
    const d = dominio(), host = d.replace(/^https?:\/\//, '');
    const gc = (S.CONFIG.analisi && S.CONFIG.analisi.goatcounter) || '';
    const prof = (seo().profili || []).find(u => /support\.xtool\.com/.test(u)) || '';
    const L = [
      ['Google', [
        ['Search Console', 'https://search.google.com/search-console?resource_id=' + encodeURIComponent('sc-domain:' + host), 'clic, ricerche, pagine indicizzate, sitemap'],
        ['Google Business', 'https://business.google.com/', 'scheda Maps: orari, foto, post, recensioni'],
        ['La tua scheda su Maps', seo().googleBusiness, 'come la vedono i clienti'],
        ['Test dei risultati multimediali', 'https://search.google.com/test/rich-results?url=' + encodeURIComponent(d + '/'), 'dati strutturati letti da Google'],
        ['PageSpeed Insights', 'https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(d + '/'), 'velocità su telefono e computer'],
      ]],
      ['Sito e dati', [
        ['Statistiche visite (GoatCounter)', gc ? 'https://' + gc + '.goatcounter.com/' : '', 'visite, pagine, da dove arrivano'],
        ['Sitemap pubblicata', d + '/sitemap.xml', 'le pagine dichiarate a Google'],
        ['Scheda per le AI (llms.txt)', d + '/llms.txt', 'quello che leggono ChatGPT, Perplexity, Gemini, Claude'],
        ['Validatore schema.org', 'https://validator.schema.org/#url=' + encodeURIComponent(d + '/'), 'controllo completo dei dati strutturati'],
        ['Pubblicazioni su GitHub', 'https://github.com/inglyum/website-ingly-xtool/actions', 'controlli automatici dopo ogni pubblicazione'],
      ]],
      ['xTool e social', [
        ['Profilo host xTool Squad', prof, 'demo prenotate e recensioni xTool'],
        ['Instagram', (S.CONFIG.social || {}).instagram, ''],
        ['Facebook', (S.CONFIG.social || {}).facebook, ''],
        ['TikTok', (S.CONFIG.social || {}).tiktok, ''],
        ['Etsy', (S.CONFIG.social || {}).etsy, ''],
      ]],
    ];
    return `<div class="card"><h3>🧭 Strumenti</h3>
      <p class="hint" style="margin-bottom:10px">Si aprono in una nuova scheda, già sul tuo sito. Quelli in grigio aspettano un dato (es. il codice statistiche).</p>
      <div class="rg-griglia">${L.map(([g, voci]) => `<div><div class="rg-gruppo">${e(g)}</div>${voci.map(([n, u, s]) =>
        linkHttps(u)
          ? `<a class="rg-link" href="${e(u)}" target="_blank" rel="noopener noreferrer"><b>${e(n)} ↗</b>${s ? `<span>${e(s)}</span>` : ''}</a>`
          : `<div class="rg-link rg-link--spento"><b>${e(n)}</b><span>da impostare</span></div>`).join('')}</div>`).join('')}</div>
    </div>`;
  }

  /* ---------- 2. scheda Google e recensioni ---------- */
  function messaggioRecensione(){
    const u = seo().recensioneGoogle || '';
    return 'Ciao! Grazie per aver scelto INGLY DESIGN. Se ti va, lasciaci una recensione su Google: ci aiuta tantissimo a farci trovare 🙏\n' + u;
  }
  function recensioni(){
    const u = seo().recensioneGoogle || '';
    const ok = linkGoogle(u);
    const wa = 'https://wa.me/?text=' + encodeURIComponent(messaggioRecensione());
    return `<div class="card"><h3>⭐ Scheda Google e recensioni</h3>
      <div class="row c2">
        <div><label>Link della scheda Google (Condividi)</label><input type="url" id="rg_gb" value="${e(seo().googleBusiness || '')}" placeholder="https://g.page/r/…"></div>
        <div><label>Link «Lascia una recensione»</label><input type="url" id="rg_rev" value="${e(u)}" placeholder="https://g.page/r/…/review"></div>
      </div>
      <div class="hint" id="rg_gb_stato" style="margin-top:6px">${ok ? '✔ Il pulsante «Lascia una recensione su Google» è attivo in home e in Mondo xTool.' : '⚠ Senza un link Google valido il pulsante resta nascosto.'}</div>
      <label style="margin-top:12px">Messaggio da mandare ai clienti dopo la consegna</label>
      <textarea id="rg_msg" rows="3" readonly>${e(messaggioRecensione())}</textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
        <button class="btn" id="rg_copia">📋 Copia il messaggio</button>
        ${ok ? `<a class="btn" href="${e(wa)}" target="_blank" rel="noopener noreferrer">💬 Invia con WhatsApp</a>
        <a class="btn" href="${e(u)}" target="_blank" rel="noopener noreferrer">⭐ Prova il link</a>` : ''}
      </div>
      <p class="hint" style="margin-top:10px">Regola d'oro: chiedi la recensione a ogni cliente soddisfatto e rispondi a ogni recensione entro 48 ore, con il nome del cliente e il lavoro fatto. Mai recensioni scritte da te o in cambio di sconti: Google le toglie e penalizza la scheda.</p>
    </div>`;
  }

  /* ---------- 2b. orari (dati per Google e per le AI) ---------- */
  const GIORNI = [['Monday', 'lun'], ['Tuesday', 'mar'], ['Wednesday', 'mer'], ['Thursday', 'gio'], ['Friday', 'ven'], ['Saturday', 'sab'], ['Sunday', 'dom']];
  const ORA = /^([01]\d|2[0-3]):[0-5]\d$/;
  function orari(){
    const O = (seo().orari || []);
    const giorni = new Set((O[0] && O[0].giorni) || []);
    const f = i => O[i] || { apre: '', chiude: '' };
    return `<div class="card"><h3>🕘 Orari e appuntamenti</h3>
      <p class="hint" style="margin-bottom:8px">Gli orari che il sito dichiara a Google (dati strutturati) e alle AI (llms.txt). Tienili uguali a Google Business e al profilo host xTool.</p>
      <div class="rg-giorni">${GIORNI.map(([en, it]) => `<label class="rg-voce" style="border:0;padding:2px 8px 2px 0;display:inline-flex"><input type="checkbox" data-rg-giorno="${en}" ${giorni.has(en) ? 'checked' : ''}> ${it}</label>`).join('')}</div>
      <div class="row c2" style="margin-top:8px">
        <div><label>Mattina</label><div style="display:flex;gap:6px;align-items:center"><input type="time" id="rg_a1" value="${e(f(0).apre)}"> – <input type="time" id="rg_c1" value="${e(f(0).chiude)}"></div></div>
        <div><label>Pomeriggio (vuoto = orario continuato)</label><div style="display:flex;gap:6px;align-items:center"><input type="time" id="rg_a2" value="${e(f(1).apre)}"> – <input type="time" id="rg_c2" value="${e(f(1).chiude)}"></div></div>
      </div>
      <label class="rg-voce" style="border:0"><input type="checkbox" id="rg_app" ${seo().suAppuntamento ? 'checked' : ''}> <span>Si riceve solo su appuntamento</span></label>
      <div class="hint" id="rg_orari_stato"></div>
    </div>`;
  }
  function salvaOrari(){
    const giorni = GIORNI.map(([en]) => en).filter(en => { const c = document.querySelector('[data-rg-giorno="' + en + '"]'); return c && c.checked; });
    const v = id => (document.getElementById(id) || {}).value || '';
    const blocchi = [[v('rg_a1'), v('rg_c1')], [v('rg_a2'), v('rg_c2')]].filter(([a, c]) => a || c);
    const stato = document.getElementById('rg_orari_stato');
    const male = blocchi.find(([a, c]) => !ORA.test(a) || !ORA.test(c) || a >= c);
    if(!giorni.length || !blocchi.length || male){ if(stato) stato.innerHTML = '<span style="color:var(--warn)">⚠ Servono almeno un giorno e un orario valido (apertura prima della chiusura): non salvato.</span>'; return }
    seo().orari = blocchi.map(([a, c]) => ({ giorni, apre: a, chiude: c }));
    seo().suAppuntamento = !!(document.getElementById('rg_app') || {}).checked;
    markDirty();
    if(stato) stato.innerHTML = '<span style="color:var(--ok)">✔ Salvato in bozza: va online con «Pubblica».</span>';
  }

  /* ---------- 2c. cosa si comanda da qui ---------- */
  const MAPPA = [
    ['Prodotti, prezzi, categorie, raccolte', 'prod', true],
    ['Foto (Media Library), mosaico e immagini del menu', 'media', true],
    ['Testi italiano e inglese, FAQ', 'texts', true],
    ['Macchine, materiali, tecnologie, corsi (Lab)', 'lab', true],
    ['Home: immagine principale, temi, sfondi', 'hero', true],
    ['SEO: titoli, descrizioni, dati per Google', 'seo', true],
    ['Scheda Google, recensioni, orari (qui sopra)', '', true],
    ['Sitemap, robots.txt, scheda per le AI, pagine per Google: rigenerati a ogni «Pubblica»', 'pub', true],
    ['Pagine «Mondo xTool» e «Assistenza xTool»: si aggiornano quando Claude ricostruisce il sito', '', false],
    ['Recensioni del profilo host xTool (13) e box host della home: le aggiorna Claude dal profilo ufficiale', '', false],
    ['Firma dell\'apertura (loghi, Pro Hub), nastro xTool: modifiche di grafica, con Claude', '', false],
  ];
  function mappa(){
    return `<div class="card"><h3>🗺 Cosa comandi da qui</h3>
      ${MAPPA.map(([t, v, ok]) => `<div class="rg-voce" style="cursor:default"><span>${ok ? '✅' : '🛠'}</span><span>${e(t)}</span>${v ? `<button class="btn sm" data-go="${e(v)}" style="margin-left:auto">Apri →</button>` : ''}</div>`).join('')}
      <p class="hint" style="margin-top:8px">✅ = lo cambi tu dall'Admin e va online con «Pubblica». 🛠 = chiedilo a Claude (vedi «Comandi per Claude» qui sotto).</p>
    </div>`;
  }

  /* ---------- 3. controllo dal vivo ---------- */
  function controllo(){
    return `<div class="card"><h3>🩺 Controllo dal vivo per Google e AI <button class="btn sm sp" id="rg_check">▶ Controlla ora</button></h3>
      <p class="hint">Legge il sito pubblicato (non la bozza): sitemap, robots.txt, scheda per le AI, indirizzo della home e collegamenti Google.</p>
      <div class="hlog" id="rg_esito" style="margin-top:10px"><span class="hint">Premi «Controlla ora».</span></div>
    </div>`;
  }
  async function leggi(path){
    const r = await fetch(path + (path.includes('?') ? '&' : '?') + 'nc=' + Date.now(), { cache: 'no-store' });
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return r.text();
  }
  async function eseguiControllo(){
    const box = document.getElementById('rg_esito'); if(!box) return;
    box.innerHTML = '<span class="hint">Controllo in corso…</span>';
    const d = dominio(), righe = [];
    const riga = (stato, testo, nota) => righe.push(`<div style="padding:5px 0;border-bottom:1px solid var(--line)"><b style="color:${stato === 'ok' ? 'var(--ok)' : stato === 'warn' ? 'var(--warn)' : 'var(--err)'}">${stato === 'ok' ? '✔' : stato === 'warn' ? '⚠' : '✖'}</b> ${e(testo)}${nota ? `<div class="hint" style="margin-left:18px">${e(nota)}</div>` : ''}</div>`);
    try {
      const sm = await leggi('sitemap.xml');
      const loc = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
      const storti = loc.filter(u => !u.startsWith(d + '/') || /\/[^/.?#]+$/.test(u));
      riga(storti.length ? 'err' : 'ok', `Sitemap: ${loc.length} pagine dichiarate`, storti.length ? storti.length + ' indirizzi non nella forma vera, es. ' + storti[0] : 'tutte su ' + d + ' con la barra finale');
    } catch(x){ riga('err', 'Sitemap non leggibile', String(x.message || x)) }
    try {
      const rb = await leggi('robots.txt');
      riga(/Sitemap:\s*https?:\/\//.test(rb) ? 'ok' : 'warn', 'robots.txt indica la sitemap');
      riga(/GPTBot/.test(rb) && /PerplexityBot/.test(rb) && /ClaudeBot/.test(rb) ? 'ok' : 'warn', 'robots.txt apre ai motori AI (ChatGPT, Perplexity, Claude, Gemini)');
      riga(/Disallow:\s*\/admin\.html/.test(rb) ? 'ok' : 'err', 'robots.txt tiene fuori il pannello admin');
    } catch(x){ riga('err', 'robots.txt non leggibile', String(x.message || x)) }
    try {
      const lt = await leggi('llms.txt');
      riga(/^# INGLY DESIGN/.test(lt) ? 'ok' : 'warn', 'Scheda per le AI (llms.txt) pubblicata', lt.split('\n').length + ' righe');
      riga(seo().googleBusiness && lt.includes(seo().googleBusiness) ? 'ok' : 'warn', 'La scheda per le AI cita la scheda Google');
    } catch(x){ riga('err', 'llms.txt non leggibile', String(x.message || x)) }
    try {
      const h = await leggi('./');
      const can = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '';
      riga(can === d + '/' ? 'ok' : 'err', 'Indirizzo principale della home', can || 'mancante');
      riga(/data-recensione-google/.test(h) ? 'ok' : 'warn', 'Pulsante «Lascia una recensione su Google» nella home');
      riga(/"openingHoursSpecification"/.test(h) || (seo().orari || []).length ? 'ok' : 'warn', 'Orari dichiarati a Google');
    } catch(x){ riga('err', 'Home non leggibile', String(x.message || x)) }
    riga(linkGoogle(seo().googleBusiness) ? 'ok' : 'warn', 'Scheda Google collegata ai dati del sito');
    riga(linkGoogle(seo().recensioneGoogle) ? 'ok' : 'warn', 'Link per le recensioni impostato');
    const gc = S.CONFIG.analisi && S.CONFIG.analisi.goatcounter;
    riga(gc ? 'ok' : 'warn', 'Statistiche visite attive', gc ? 'GoatCounter: ' + gc : 'imposta il codice in Impostazioni → Statistiche');
    box.innerHTML = righe.join('');
  }

  /* ---------- 4. piano di lavoro ---------- */
  const PIANO = [
    ['Una volta sola', [
      ['sc-verifica', 'Search Console: proprietà inglydesign.it verificata'],
      ['sc-sitemap', 'Search Console: sitemap inviata come https://inglydesign.it/sitemap.xml'],
      ['gbp-categorie', 'Google Business: categorie, aree servite e orari «su appuntamento»'],
      ['gbp-descrizione', 'Google Business: descrizione e servizi (testi pronti nella guida)'],
      ['gbp-foto', 'Google Business: logo, copertina, 5 foto del laboratorio, 10 lavori'],
      ['gbp-verifica', 'Google Business: scheda verificata da Google'],
      ['gbp-qa', 'Google Business: 4 domande e risposte pubblicate'],
      ['link-social', 'Link al sito e alla scheda Google in Instagram, Facebook, TikTok, Etsy'],
    ]],
    ['Ogni settimana', [
      ['set-foto', '2–3 foto nuove su Google Business'],
      ['set-post', '1 post su Google Business (offerta, novità o evento)'],
      ['set-recensioni', 'Chiedere la recensione ai clienti della settimana e rispondere a tutte'],
      ['set-sc', 'Guardare Search Console: ricerche, clic, pagine con errori'],
      ['set-contenuto', '1 contenuto nuovo: articolo, scheda prodotto o pagina (con Claude)'],
    ]],
  ];
  function piano(){
    const F = fattoLettura();
    const tot = PIANO.reduce((n, [, v]) => n + v.length, 0);
    const fatti = PIANO.reduce((n, [, v]) => n + v.filter(([id]) => F[id]).length, 0);
    return `<div class="card"><h3>✅ Piano di lavoro Google e AI <span class="hint" style="font-weight:400">${fatti}/${tot} fatti</span></h3>
      <p class="hint" style="margin-bottom:8px">Spunta quando è fatto: resta la data. Le voci settimanali si tolgono e rimettono ogni settimana. Si salva con «Pubblica».</p>
      ${PIANO.map(([g, voci]) => `<div class="rg-gruppo" style="margin-top:10px">${e(g)}</div>` + voci.map(([id, t]) =>
        `<label class="rg-voce"><input type="checkbox" data-rg-fatto="${e(id)}" ${F[id] ? 'checked' : ''}> <span>${e(t)}</span>${F[id] ? `<em>${e(F[id])}</em>` : ''}</label>`).join('')).join('')}
    </div>`;
  }

  /* ---------- 5. comandi per Claude ---------- */
  const COMANDI = [
    ['📍 Farsi trovare a Palermo e su Maps', 'seo-local, seo-maps', 'Usa le skill seo-local e seo-maps. Analizza https://inglydesign.it e la scheda Google di INGLY DESIGN e dammi le 10 azioni più utili, in ordine di impatto, per comparire nelle ricerche «incisione laser Palermo», «xTool Palermo», «assistenza xTool Sicilia». Niente dati inventati.'],
    ['🤖 Comparire nelle risposte delle AI', 'seo-geo, seo-agentic', 'Usa le skill seo-geo e seo-agentic. Controlla quanto INGLY DESIGN è citabile da ChatGPT, Perplexity, Gemini e Claude (llms.txt, dati strutturati, FAQ, pagine xTool) e proponi le modifiche. Mostrami l’anteprima prima di pubblicare.'],
    ['🎄 Campagna di stagione', 'marketing-plan, offers, copywriting', 'Usa le skill marketing-plan, offers e copywriting. Prepara la campagna di Natale di INGLY DESIGN: canali (sito, Google Business, Instagram, WhatsApp), calendario fino al 9 dicembre, testi pronti. Nessun prezzo o sconto che non ti ho dato io.'],
    ['✍️ Articolo guida per Google e AI', 'blog-brief, blog-write, blog-factcheck', 'Usa le skill blog-brief, blog-write e blog-factcheck. Scrivi un articolo «Quale xTool scegliere: M2, P3, F2, O1 o C1?» con risposta subito in alto, solo dati dalle fonti ufficiali xTool, in italiano e inglese, con link a demo e corsi. Prima mostrami la bozza.'],
    ['📅 Calendario contenuti del mese', 'blog-calendar, social, content-strategy', 'Usa le skill content-strategy, blog-calendar e social. Fai il calendario del prossimo mese: 4 articoli, 8 post Instagram, 4 post Google Business, temi legati a xTool, personalizzazioni e stagione.'],
    ['📣 Pubblicità a pagamento', 'ads, ad-creative', 'Usa le skill ads e ad-creative. Proponi una campagna Meta e una Google per le demo xTool gratuite a Palermo e online: pubblico, testi, varianti creative. Il budget lo decido io: chiedimelo prima.'],
    ['🖼 Immagini per un prodotto', 'product-shots-main-image, product-shots-social-post', 'Usa le skill product-shots-main-image e product-shots-social-post per il prodotto #NUMERO dello shop: piano delle immagini promozionali e prompt. La foto del prodotto resta quella vera; le immagini generate solo per social e pubblicità.'],
    ['🎯 Pagina che converte di più', 'cro, copywriting', 'Usa le skill cro e copywriting sulla pagina https://inglydesign.it/demo/ e sulla home: cosa frena chi visita, cosa cambiare per avere più richieste di demo e preventivi. Mostrami l’anteprima prima di pubblicare.'],
    ['🤝 Passaparola e clienti che tornano', 'referrals, emails, lead-magnets', 'Usa le skill referrals, emails e lead-magnets. Proponi un passaparola per INGLY DESIGN e una sequenza email per chi si iscrive alla newsletter, senza promesse o premi che non ho approvato.'],
    ['🔧 Controllo tecnico SEO', 'seo-technical, seo-schema, seo-ecommerce', 'Usa le skill seo-technical, seo-schema e seo-ecommerce. Fai un controllo completo di https://inglydesign.it e correggi quello che trovi, con i test verdi e l’anteprima prima di pubblicare.'],
  ];
  function comandi(){
    return `<div class="card"><h3>🤖 Comandi per Claude</h3>
      <p class="hint" style="margin-bottom:10px">Richieste pronte da incollare in Claude Code: usano le skill di marketing, SEO e contenuti installate nel progetto (elenco e controlli in <span class="mono">.claude/skills/FONTI-SKILL-MARKETING-SEO.md</span>). Nulla va online senza la tua anteprima e il tuo «ok, pubblica».</p>
      ${COMANDI.map(([t, sk, p], i) => `<div class="rg-cmd"><div><b>${e(t)}</b> <span class="hint mono">${e(sk)}</span></div><div class="rg-cmd__testo" id="rg_cmd_${i}">${e(p)}</div><button class="btn sm" data-rg-copia="${i}">📋 Copia</button></div>`).join('')}
    </div>`;
  }

  /* ---------- disegno e eventi ---------- */
  const STILE = `<style id="rg_stile">
    #v-regia .rg-griglia{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
    #v-regia .rg-gruppo{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute,#9aa3c7);margin:0 0 6px}
    #v-regia .rg-link{display:block;padding:9px 11px;margin:0 0 7px;border:1px solid var(--line);border-radius:10px;text-decoration:none;color:inherit}
    #v-regia .rg-link:hover{border-color:var(--acc,#8ab4f8)}
    #v-regia .rg-link b{display:block;font-size:13.5px}
    #v-regia .rg-link span{display:block;font-size:12px;opacity:.7;margin-top:2px}
    #v-regia .rg-link--spento{opacity:.5}
    #v-regia .rg-voce{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);cursor:pointer;font-size:13.5px}
    #v-regia .rg-voce input{width:auto;margin:0}
    #v-regia .rg-voce em{margin-left:auto;font-size:11.5px;opacity:.65;font-style:normal}
    #v-regia .rg-cmd{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line)}
    #v-regia .rg-cmd__testo{grid-column:1;font-size:12.5px;opacity:.85;line-height:1.5}
    #v-regia .rg-cmd .btn{grid-column:2;grid-row:1/3;align-self:center}
    @media (max-width:640px){#v-regia .rg-cmd{grid-template-columns:1fr}#v-regia .rg-cmd .btn{grid-column:1;grid-row:auto;justify-self:start}}
  </style>`;

  const copia = (testo, msg) => {
    try { navigator.clipboard.writeText(testo).then(() => toast(msg), () => toast('Seleziona il testo e copialo a mano')) }
    catch(_) { toast('Seleziona il testo e copialo a mano') }
  };

  function render(){
    const v = document.getElementById('v-' + VIEW_ID);
    if(!v || !S || !S.CONFIG) return;
    v.innerHTML = STILE + strumenti() + recensioni() + orari() + mappa() + controllo() + piano() + comandi();

    const salvaLink = (id, chiave) => {
      const el = document.getElementById(id); if(!el) return;
      el.onchange = () => {
        const val = el.value.trim();
        if(val && !linkGoogle(val)){ toast('Serve un link Google (g.page, google.com o maps.app.goo.gl)'); el.value = seo()[chiave] || ''; return }
        seo()[chiave] = val; markDirty(); render();
      };
    };
    salvaLink('rg_gb', 'googleBusiness');
    salvaLink('rg_rev', 'recensioneGoogle');

    v.querySelectorAll('[data-rg-giorno],#rg_a1,#rg_c1,#rg_a2,#rg_c2,#rg_app').forEach(el => el.onchange = salvaOrari);
    const bc = document.getElementById('rg_copia');
    if(bc) bc.onclick = () => copia(messaggioRecensione(), 'Messaggio copiato');
    const bk = document.getElementById('rg_check');
    if(bk) bk.onclick = eseguiControllo;
    v.querySelectorAll('[data-rg-copia]').forEach(b => b.onclick = () => copia(COMANDI[+b.dataset.rgCopia][2], 'Comando copiato: incollalo in Claude Code'));
    v.querySelectorAll('[data-rg-fatto]').forEach(cb => cb.onchange = () => {
      const F = fattoScrittura(), id = cb.dataset.rgFatto;
      if(cb.checked) F[id] = new Date().toISOString().slice(0, 10); else delete F[id];
      markDirty(); render();
    });
  }

  function aggancia(){
    if(typeof window.go !== 'function'){ setTimeout(aggancia, 60); return }
    if(window.__regiaHooked) return;
    window.__regiaHooked = true;
    const orig = window.go;
    window.go = function(v){
      const r = orig.apply(this, arguments);
      if(v === VIEW_ID) render();
      return r;
    };
  }
  window.__inglyRegia = { render, PIANO, COMANDI };

  if(document.readyState === 'loading') addEventListener('DOMContentLoaded', aggancia);
  else aggancia();
})();
