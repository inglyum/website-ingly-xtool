# Ricerca design: eduglab.it e pagine xTool Squad

Rilevazione del 29/11/2026 con Playwright (Chromium). Desktop 1440×900, telefono `devices['iPhone 13']` (390×664), screenshot con deviceScaleFactor 1.

> **Solo materiale di studio.** Testi, loghi, foto e codice di eduglab.it e xTool restano dei rispettivi proprietari. Qui servono a capire scelte di layout, tipografia e colore, da reinterpretare con contenuti e identità di INGLY DESIGN. Non vanno copiati nel sito.

## Contenuto della cartella

| File | Cosa contiene |
|---|---|
| `shot/desktop-full.png`, `shot/phone-full.png` | Home a pagina intera |
| `shot/{desktop,phone}-sezNN-*.png` | Le 8 sezioni principali (hero, lavori, xtool, lab, porte, service, scuole, contatti) |
| `shot/{desktop,phone}-xtool-1…8-*.png` | I blocchi xTool uno per uno (vedi §3) |
| `shot/desktop-hover-btn.png` | Pulsante primario in stato hover |
| `shot/squad-*.png` | squad.xtool.com: rimanda al login |
| `shot/support-*.png` | Pagine pubbliche di support.xtool.com (Squad, elenco host, un evento) |
| `scorrimento-home.webm` | Video di 30 s dello scorrimento della home, a 1280×800 |
| `sezione-1…8.html` | outerHTML dei blocchi xTool, senza script e senza attributi `on*` |

Nota: nello screenshot `desktop-sez03-xtool.png` l'header fisso copre una fascia a metà, perché la sezione è più alta della finestra. Per i dettagli conviene guardare gli screenshot dei singoli blocchi.

---

## 1. Tipografia

**Font caricati.** Sono ospitati sul sito stesso: nessuna chiamata a Google Fonts, nessuna libreria esterna.

- `Inter`: variabile, `font-weight: 100 900`, due file woff2 (`inter-latin-wght-normal`, `inter-latin-ext-wght-normal`) con `unicode-range`, `font-display: swap`. Usato per testo e pulsanti.
- `Archivo`: variabile su peso e larghezza, `font-weight: 100 900`, `font-stretch: 62% 125%`, file `archivo-latin-wdth-wght-normal.woff2`, precaricato con `<link rel=preload>`. Usato per i titoli, sempre con **`font-stretch: 112%`** (leggermente espanso). È questo a dare il look "tech/industriale".
- Variabile `--disp: 'Archivo', "Inter", system-ui, sans-serif`. Corpo: `Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

**Scala misurata (desktop 1440).**

| Elemento | Font | Dimensione / interlinea | Peso | Letter-spacing | Maiuscole |
|---|---|---|---|---|---|
| h1 hero | Archivo 112% | 83.2px / 1.04 | 800 | −2.08px (−0.025em) | no |
| h2 di sezione | Archivo 112% | 49.6px / 1.04 | 800 | −0.89px (−0.018em) | no |
| h2 `.auth-h` ("SERVIZIO DI ASSISTENZA AUTORIZZATO") | Archivo 112% | `clamp(2.2rem,5.2vw,4.4rem)` → 70.4px / 1.0 | **850** | −0.02em | **sì** (`uppercase`), seconda riga in verde accento |
| h3 card | Archivo 112% | 21.6px / 1.1 | 800 | −0.018em | no |
| h3 card ambassador | Archivo | `clamp(1.8rem,3.4vw,2.6rem)` | 800 | — | no |
| h4 lista xTool | Archivo | 1.08rem | 800 | — | no |
| p `.lead` | Inter | 20px / 1.55 (hero), 18.4px nelle sezioni | 400 | normal | no |
| p didascalia card | Inter | 14.72px | 600 | normal | no, colore accento |
| `.btn` | Inter | 15.5px (14.4px variante `.sm`) | 700 | normal | no |
| kicker / etichetta (`.auth-pill small`) | Inter | .76rem | 800 | **.16em** | **sì** |
| `.tag` sulle foto | Inter | 12.5px | 700 | normal | no |
| numero recensioni `.hs-n` | Archivo | 4rem / 1 | 800 | −.03em | — |

Regola generale: titoli molto pesanti (800–900), larghi e con tracking negativo. Etichette piccole in maiuscolo con tracking positivo ampio. Corpo in Inter regolare grigio chiaro.

## 2. Palette ed effetti

**Variabili `:root`:**

```
--bg:#08090c   --bg2:#0e1015   --surf:#14171d   --surf2:#1b1f27
--line:rgba(255,255,255,.08)   --line2:rgba(255,255,255,.14)
--txt:#f3f5f8   --mut:#9aa3af
--acc:#00c668 (verde xTool)   --acc2:#22d3ee (ciano)
--warm:#ff8a3d   --pink:#ff4d8d   --yel:#ffd23f
--r:20px   --max:1180px
--s1..s6: 8 / 16 / 24 / 40 / 64 / clamp(72px,9vw,120px)
```

**Dove sono usati (conteggio sugli stili calcolati):**

| Ruolo | Valore | Dove |
|---|---|---|
| Sfondo pagina | `#08090c` | body |
| Superficie card | `#14171d` (`--surf`), `#111` per le foto, `#0c0e13` per le "porte" | amb-card, swc, .ph, .door |
| Testo principale | `#f3f5f8` | ovunque (451 elementi) |
| Testo secondario | `#9aa3af`, `#b8bfc9`, `#c3c9d2`, `#c8ced7`, `#d0d5dc` | lead, paragrafi delle card, small: più chiaro quando sta sopra una foto |
| Accento | `#00c668` | pulsante primario, `em`/`span` nei titoli, prezzi, didascalie, icone |
| Accento hover | `#13d97b` | `.btn.pri:hover` |
| Testo su verde | `#04130a` | label del pulsante primario |
| Stelle | `#ffc53d` | `.hs-st`, `em` dentro le pill |
| Sfondi tinta accento | `rgba(0,198,104,.12)` per le icone, `.16` per il badge "hot", `.06` per il drop | quadrati icona 40×40 r12 |
| Bordi | `1px solid rgba(255,255,255,.08)` (63 elementi), `.14` per pulsanti secondari/burger, `rgba(0,198,104,.35–.5)` per le card in evidenza, `1px dashed rgba(255,255,255,.28)` per la pill "in attesa" | |
| Header | `rgba(8,9,12,.86)` + transizione di background/border .3s | |

**Gradienti:**
- Sezione xTool: `linear-gradient(180deg,#08090c,#0a1410 40%,#08090c)`, cioè un verde quasi nero al centro. C'è anche una variante con `radial-gradient(55% 30% at 50% 6%, rgba(0,198,104,.10), transparent 70%)`.
- Pill e card punteggio: `linear-gradient(160deg, rgba(0,198,104,.18), rgba(0,198,104,.03–.04))` con bordo verde .35–.45.
- Overlay sulle foto: `linear-gradient(180deg, transparent, rgba(0,0,0,.8))`. Le "porte" ne sovrappongono due: uno nero verso il basso e uno tinto con `color-mix(var(--c) 22%)`.
- CTA configuratore: `linear-gradient(120deg, giallo .18, arancio .10 60%, rosa .08)`.
- "Scintilla" sul circuito a X: `linear-gradient(115deg, transparent 35%, rgba(120,255,190,.95) 48%, #fff 50%, …)` animato.

**Raggi:** 999px per pulsanti e tag; 18px per foto e card piccole; 20px (`--r`) per card grandi; 22px per pill e card punteggio; 26px per la cornice della foto xTool; 16px per i servizi e la foto ambassador; 12px per burger e icone.

**Ombre:** quasi assenti. Solo `0 40px 90px rgba(0,0,0,.5)` sulla foto principale xTool, `0 24px 60px rgba(0,0,0,.45)` sulle porte in hover, `0 30px 80px rgba(0,0,0,.6)` nel lightbox. La profondità viene da bordi sottili e superfici a +1 tono, non dalle ombre.

## 3. Sezione xTool (`section#xtool.sec.xt`): ordine dei blocchi

È alta circa 3.400px su desktop. La struttura comune è un `div.wrap` (max 1180px), e sullo sfondo c'è un grande logo "X" a circuito (`.xc.xt-xc`, img + `<i>` con maschera PNG) ruotato di −8°, opacità .07, con la scintilla animata.

1. **`.auth`: banner "servizio autorizzato"** (sezione-1.html, `*-xtool-1-auth.png`)
   - Centrato. Logo wordmark xTool (png, alto 40px), sotto h2 uppercase su due righe con la seconda riga verde.
   - `.auth-row` è un flex centrato con gap 16 e contiene due "pill" (min 250px, r22). La prima, verde in gradiente: etichetta "XTOOL" + valore "Brand Ambassador". La seconda, tratteggiata e grigia: "PROSSIMO TRAGUARDO" + "In attesa di…", dove i tre puntini lampeggiano con keyframe `dot` 1.4s sfalsati.
   - Paragrafo `.auth-p` (max 760px) e un solo CTA primario "Prenota una demo o un intervento", che porta al profilo host xTool.
   - Chiusura con `border-bottom` sottile e margine di 60px.
2. **`.amb-card`: card della persona** (sezione-2)
   - Flex wrap con gap 40, max 900px centrata, padding 28, superficie `--surf`, bordo `--line`, r20.
   - A sinistra la foto ritratto (260px, rapporto 432/560, `object-position: center top`, r16). A destra kicker verde in maiuscolo "XTOOL BRAND AMBASSADOR", nome come h3 grande, paragrafo in prima persona e CTA "Prenota una demo con me".
   - Sotto 640px la foto va al 100% e il padding scende a 20.
3. **`.xt-grid`: "Provale prima di sceglierle."** (sezione-3)
   - Griglia `1.05fr 1fr`, gap 56, allineata al centro. Sotto 900px diventa una colonna con gap 34.
   - A sinistra: h2, lead, e `.xt-list` con 4 righe separate da bordi orizzontali (padding 18). Ogni riga ha un'icona SVG in un quadrato 40×40 r12 su verde .12, un h4 e un p. Voci: Demo dal vivo, Acquisto assistito con sconto, Installazione e riparazioni ufficiali, Corsi di formazione. Poi due pulsanti: primario "Prenota una demo" e secondario "Chiedi assistenza".
   - A destra: `.xt-vis`, foto 4:3 (r26, bordo `--line2`, ombra grande) con una barra in vetro sovrapposta in basso (`rgba(8,9,12,.9)`, r16). Dentro: logo "X" 44px, il testo "xTool Brand Ambassador · Saviano" e una riga small.
4. **`.mq`: marquee "Creato con xTool"** (sezione-4)
   - Intestazione su una riga, flex con lo spazio distribuito: h3 a sinistra e nota grigia a destra.
   - `.mq-v` ha `overflow:hidden`, r20 e una maschera orizzontale che sfuma i bordi (`transparent → #000 6% … 94% → transparent`).
   - `.mq-t` è un flex di 8 `<figure>` duplicati, quindi 16, alti 240px (180 su mobile), larghezza automatica, r18. In basso a sinistra c'è un `figcaption` a pillola con il nome della macchina in verde. Animazione `mq` 70s lineare infinita (translateX −50%), in pausa all'hover, disattivata con `prefers-reduced-motion`.
5. **`.sw`: software** (sezione-5)
   - Griglia 2×1fr, gap 18. Ogni card `.swc` è a sua volta una griglia `1.1fr 1fr`: immagine su fondo bianco a sinistra, testo a destra (padding 24, h4 1.4rem). Le due card sono xTool Studio e Atomm.
   - Sotto 1000px una colonna; sotto 600px immagine sopra e testo sotto.
6. **`.host`: recensioni e servizi prenotabili** (sezione-6, `*-xtool-6-host.png`). È il blocco più interessante come "badge di affidabilità".
   - Griglia `260px 1fr`, gap 18.
   - `.host-score` occupa 2 righe ed è un link al profilo host. Card verde in gradiente con bordo verde: numero "5.0" a 4rem, cinque stelle ★ gialle (`#ffc53d`, tracking 4px), "63 recensioni verificate" in grassetto, small "su xTool Squad · Brand Ambassador".
   - `.host-svc` è una griglia di 5 colonne con gap 12. Ogni servizio è una card-link (padding 16, r16, fondo bianco .03, bordo `--line`) con nome, prezzo grande in verde (1.15rem, 700) e una nota piccola. Servizi: Demo prodotto *Gratis*, Test sul materiale *€ 85,40*, Formazione 1:1 *€ 146,40*, Installazione *Su richiesta*, Riparazione *€ 75,00*. All'hover il bordo diventa verde .5 e la card sale di 2px.
   - `.host-rev` è una griglia di 3 colonne con citazioni brevi tra virgolette (`blockquote` 1.02rem `#e3e7ec`) e un `cite` grigio con nome o iniziale. Niente foto né stelle per singola recensione: sono testo nudo.
   - `.host-note` occupa tutta la riga: "Prezzi IVA inclusa, prenotazione e pagamento sulla piattaforma ufficiale xTool." seguito da un link verde "Scegli giorno e orario →".
   - Sotto 1000px tutto va in una colonna, i servizi su 2 colonne e le recensioni su 1.
   - Tutti i link puntano a `https://gianfranco.xtool.host/`, il profilo host pubblico xTool Squad (vedi §5).
7. **`.mach`: carosello macchine** (sezione-7)
   - Flex con `overflow-x:auto` e `scroll-snap-type:x mandatory`, gap 14, scrollbar sottile personalizzata (6px).
   - 10 card da 238px: foto 238×149 e sotto nome + una riga di specifiche (es. "xTool P3 — CO₂ 80W da produzione", "F2 Ultra — MOPA 60W + diodo 40W"). Sono le stesse 10 macchine presenti nel marquee.
8. **Sezione successiva "porte"** (`section.sec` senza id, sezione-8, `*-xtool-8-demo.png`)
   - Griglia di 3 colonne con gap 20. Ogni `.door` è un `<a>` alto 460px: foto a tutto riquadro, doppio overlay sfumato, titolo in basso ("Voglio provare una macchina" / "Voglio farmi realizzare qualcosa" / "Voglio imparare") e pulsante a pillola alto 50px. Il colore viene da `--c` per ogni porta (verde, giallo, ciano) e il testo è scuro `#0a0b0e`.
   - Hover: la card sale di 2px, il bordo prende il colore `--c` al 60%, compare un'ombra, la foto passa a scale 1.03 con più saturazione e la freccia scorre di 4px.

**Loghi xTool usati:** `img/xtool.png` (wordmark, nel banner), `img/x-mark.png` (la X, 44px, nella barra sulla foto), `img/x-circuit.png` (X a circuito, usata come maschera decorativa di sfondo).

**Tutti i CTA del blocco xTool:** "Prenota una demo o un intervento", "Prenota una demo con me", "Prenota una demo", "Scegli giorno e orario →" (tutti esterni, `target=_blank rel=noopener`, verso il profilo host); "Chiedi assistenza" (verso `#contatti`); le tre porte (verso `#xtool`, `#service`, `#corsi`).

**SEO collegata:** JSON-LD `LocalBusiness` con description "Servizio di assistenza autorizzato xTool (xTool Brand Ambassador)…", orari, geo e logo. Il `title` della pagina include "xTool".

## 4. Animazioni ed effetti

- **Nessuna libreria**: GSAP, AOS, Swiper, Lenis e jQuery sono tutti assenti. C'è un solo `site.js` di 4,4 KB più uno script inline di circa 3 KB, e un solo CSS di 34 KB.
- **Reveal**: `IntersectionObserver` aggiunge `.in` agli elementi `.rv`. Lo stato iniziale nascosto dipende dalla classe impostata dallo script; il CSS di base ha `.rv{opacity:1}` come fallback, rinforzato con `prefers-reduced-motion`. È un approccio simile alla nostra regola 12: senza JS il contenuto resta visibile.
- **Keyframes**: `mq` (marquee 70s), `up` (colonne verticali 60–75s, translateY −50%, nella gallery "lavori"/lab), `xflow` (scintilla sul logo X, 7–12s), `dot` (puntini "in attesa", 1.4s).
- **Transizioni tipiche**: `.btn` con `transform .15s, background .2s` e hover `translateY(-1px)`; immagini con `transform .5–.9s cubic-bezier(.2,.7,.2,1)` e hover `scale(1.03–1.06)`; card con `border-color .2s, transform .2s`; titoli h4 delle card servizio che diventano verdi in hover.
- **Header** sticky semitrasparente con transizione dello sfondo; logo che appare con opacity/transform .35s.
- Ogni animazione continua ha un override con `prefers-reduced-motion: reduce` (5 blocchi media).
- Breakpoint usati: 1000, 900, 800, 760, 700, 600px (desktop-first, `max-width`).

## 5. xTool Squad

- **https://squad.xtool.com/account** e **https://squad.xtool.com/** rimandano subito a `/login?backUrl=…`: serve l'accesso. **Mi sono fermato lì**, senza inserire credenziali né tentare l'accesso. La pagina di login (screenshot `squad-*`) usa il font "Inter Tight", e in quel momento mostrava le chiavi di traduzione non risolte (`login.title`, `login.description`, …).
- **Profilo host pubblico**: i link di eduglab puntano a `https://<nome>.xtool.host/`, cioè un sottodominio per host (qui `gianfranco.xtool.host`). **Non ho potuto aprirlo**: la policy di rete di questo ambiente blocca `*.xtool.host` (proxy CONNECT 403). Struttura e screenshot del profilo quindi non sono documentati. Per farlo bisogna aggiungere l'host (es. `gianfranco.xtool.host` o il sottodominio di INGLY DESIGN) ai domini consentiti dell'ambiente cloud e rilanciare lo script.
- **Profilo INGLY DESIGN Palermo**: nessun link pubblico trovato. La ricerca web non restituisce pagine `xtool.host` indicizzate per INGLY. L'elenco host pubblico di xTool non mostra profili senza aver scelto posizione, macchina e data, e nella pagina non compare "Ingly". C'è invece un profilo creator su Atomm, `atomm.com/@Ingly`, che è un'altra piattaforma. Se il proprietario conosce il proprio sottodominio `*.xtool.host`, basta indicarlo.
- **Pagine pubbliche di support.xtool.com** (accessibili, screenshot `support-*`):
  - `/xtool-squad`: presentazione del programma. Ci sono 4 servizi prenotabili (Pre-Sale Demo, Material Test, Machine Training, Commissioning), sezione eventi, recensioni come citazione + nome + città raggruppate per tipo di servizio, numeri chiave (35 paesi, 1000+ host, 5000+ ordini, punteggio host 4.95) e FAQ.
  - `/demo-room/service?type=demoPreSale`: prenotazione in 3 passi (Choose a Host → Your Details → Confirm). Si sceglie la modalità (di persona / online), indirizzo, macchina, lingua e data, poi compare la mappa Google con gli "Nearby Hosts". Sotto c'è la griglia "Top Hosts 2026": nome, badge "Pro Hub", una frase e il pulsante "Book Now".
  - `/host-events/84`: scheda evento con tipo (Webinar), titolo, stato, data, "Hosted by" con la bio in prima persona dell'host (studio, città, macchine disponibili, servizi offerti) e il link alla diretta.
  - Il listino di eduglab (€ 85,40 / € 146,40 / € 75,00) corrisponde a prezzi IVA inclusa che l'host imposta sulla piattaforma. La demo pre-vendita è gratuita per tutte le macchine.

## 6. Spunti per INGLY (da reinterpretare, non da copiare)

1. Un blocco "Partner autorizzato" con il wordmark del partner, un titolo pesante e due pill di stato (stato attuale / prossimo traguardo).
2. Una card persona con foto e testo in prima persona: aumenta la fiducia più di un logo.
3. Il punteggio recensioni come card grande in gradiente accanto ai servizi con prezzi visibili, più 3 citazioni brevi e la nota "prezzi IVA inclusa, prenotazione sulla piattaforma ufficiale".
4. Un marquee di lavori reali con nome della macchina in pillola, bordi sfumati con maschera, pausa all'hover e reduced-motion.
5. Tre "porte" a tutta foto per smistare l'utente (provo / compro un servizio / imparo).
6. Tutto senza librerie: IntersectionObserver più CSS, in linea con la nostra architettura statica. Da noi i valori vanno messi in `variables.css` e vanno usati i breakpoint di progetto (1160/980/820/640/480/340).
