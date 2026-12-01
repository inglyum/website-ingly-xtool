/* EFFETTI PRO — «laboratorio laser di notte» (richiesta del titolare, 2026-11-27).
   Due cose sole, fatte bene (skill frontend-design: una sola idea memorabile):

   1. LUCE VIVA (chiaro e scuro): velature calde che girano piano sopra il
      mosaico dell'apertura e, col mouse, una lampada che segue il puntatore.
      Solo CSS su transform/opacity (vedi sotto: dal 2026-11-30 niente più
      WebGL a tutto schermo). Con «riduci movimento» resta tutto fermo.

   2. TITOLI INCISI DAL LASER: quando un titolo di sezione entra nello schermo,
      un raggio ambra lo attraversa e il testo compare dietro, con un bagliore
      che si raffredda. GSAP (assets/vendor/gsap) caricato solo quando serve.
      Si nascondono soltanto titoli ancora fuori schermo, e se qualcosa va
      storto il titolo torna subito visibile (regola 12: mai sezioni invisibili).

   Regola 1: nessuna animazione sulle immagini. Regola 11: solo variabili CSS. */

const riduci = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------------- 1. luce viva nell'apertura ----------------
   2026-11-30 — misurato con Chrome (scorrimento di 5 s della home, 1440×900):
   lo shader WebGL a tutto schermo costava 50 blocchi oltre i 50 ms (3,7 s in
   tutto, quasi tutti «Commit» dell'albero dei livelli), senza 6 (0,5 s).
   E non si vedeva: stava dietro la pagina e le sezioni lo coprivano per il
   90–100% dello schermo, sul telefono e sul computer. Il titolare vedeva
   proprio questo: «dal cell rimane fermo, dal pc si blocca».
   Al suo posto la luce sta DOVE si vede, nell'apertura sopra il mosaico, ed è
   fatta solo di animazioni CSS su transform/opacity, che la scheda grafica
   esegue da sola senza impegnare la pagina:
   - due velature calde che girano piano (anche sul telefono);
   - col mouse, una lampada morbida che segue il puntatore sul banco.
   Con «riduci movimento» resta tutto fermo. */
let LUCE = null;

function avviaLuce() {
  if (LUCE || riduci()) return;
  const velo = document.querySelector('#page-home .hmosaico-velo');
  if (!velo) return;
  document.documentElement.classList.add('fx-luce');
  /* 2026-11-30: mosaico e velature si fermano quando l'apertura esce dallo
     schermo (classe hero-fuori): il browser smette di ridisegnarle mentre
     si legge il resto della pagina. Tornano a muoversi quando si risale. */
  if (!avviaLuce.io && 'IntersectionObserver' in window && velo.parentElement) {
    avviaLuce.io = new IntersectionObserver(v => {
      document.documentElement.classList.toggle('hero-fuori', !v[v.length - 1].isIntersecting);
    });
    avviaLuce.io.observe(velo.parentElement);
  }
  if (matchMedia('(pointer:coarse)').matches || !velo.parentElement) { LUCE = { velo }; return; }
  const hero = velo.parentElement;
  let raf = 0, ev = null;
  const muovi = () => {
    raf = 0;
    if (!ev) return;
    const r = hero.getBoundingClientRect();
    velo.style.setProperty('--lx', Math.round(ev.clientX - r.left) + 'px');
    velo.style.setProperty('--ly', Math.round(ev.clientY - r.top) + 'px');
  };
  const su = e => { ev = e; if (!raf) raf = requestAnimationFrame(muovi); };
  const entra = () => velo.classList.add('fx-lampada');
  const esci = () => velo.classList.remove('fx-lampada');
  hero.addEventListener('pointermove', su, { passive: true });
  hero.addEventListener('mouseenter', entra);
  hero.addEventListener('mouseleave', esci);
  LUCE = { velo, hero, su, entra, esci };
}

function fermaLuce() {
  if (!LUCE) return;
  document.documentElement.classList.remove('fx-luce');
  if (LUCE.hero) {
    LUCE.hero.removeEventListener('pointermove', LUCE.su);
    LUCE.hero.removeEventListener('mouseenter', LUCE.entra);
    LUCE.hero.removeEventListener('mouseleave', LUCE.esci);
    LUCE.velo.classList.remove('fx-lampada');
  }
  LUCE = null;
}

/* modalità, atmosfera o «riduci movimento» cambiati: accendi o spegni */
function aggiornaSfondo() {
  /* la tela WebGL di prima, se una pagina vecchia in cache l'aveva creata */
  const vecchia = document.getElementById('fxSfondo');
  if (vecchia) vecchia.remove();
  document.documentElement.classList.remove('fx-sfondo');
  if (riduci()) fermaLuce(); else avviaLuce();
}

/* ---------------- 2. titoli incisi dal laser ---------------- */
const TITOLI = '.page.active :is(.sec,section) h2:not(.lz-fatto):not([data-no-laser])';
let GS = null, IO = null;
const CONT = new Map(); // contenitore osservato → titolo

function caricaGsap() {
  if (window.gsap) return Promise.resolve(window.gsap);
  if (GS) return GS;
  GS = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'assets/vendor/gsap/gsap.min.js'; s.async = true;
    s.onload = () => window.gsap ? ok(window.gsap) : ko(new Error('gsap assente'));
    s.onerror = () => ko(new Error('gsap non caricato'));
    document.head.appendChild(s);
  });
  return GS;
}

function mostra(el) { el.classList.remove('lz-pronto'); el.classList.add('lz-fatto'); el.style.removeProperty('--lz'); el.style.removeProperty('--lzg'); }

function incidi(el) {
  caricaGsap().then(gsap => {
    const raggio = document.createElement('span');
    raggio.className = 'lz-raggio'; raggio.setAttribute('aria-hidden', 'true');
    el.appendChild(raggio);
    gsap.timeline({ onComplete: () => { raggio.remove(); mostra(el); } })
      .fromTo(el, { '--lz': 0, '--lzg': 1 }, { '--lz': 1, duration: 1.05, ease: 'power2.inOut' })
      .to(el, { '--lzg': 0, duration: 1.1, ease: 'power1.out' }, '-=0.35');
  }).catch(() => mostra(el));
}

function preparaTitoli() {
  if (riduci() || !('IntersectionObserver' in window)) return;
  /* si osserva il contenitore del titolo, non il titolo: ritagliato, il titolo
     ha area visibile zero e alcuni browser non lo segnalano mai */
  if (!IO) IO = new IntersectionObserver(voci => voci.forEach(v => {
    if (!v.isIntersecting) return;
    const el = CONT.get(v.target); IO.unobserve(v.target); CONT.delete(v.target);
    if (el && el.classList.contains('lz-pronto')) incidi(el);
  }), { rootMargin: '0px 0px -12% 0px', threshold: 0 }); // soglia 0: il titolo ritagliato ha area visibile zero
  const alt = innerHeight;
  document.querySelectorAll(TITOLI).forEach(el => {
    if (el.classList.contains('lz-pronto')) return;
    const r = el.getBoundingClientRect();
    if (!r.height || r.top < alt * .9) { el.classList.add('lz-fatto'); return; } // già visibile: niente lampi
    el.classList.add('lz-pronto');
    const c = el.parentElement || el; CONT.set(c, el); IO.observe(c);
  });
  /* paracadute: se dopo 8 s un titolo pronto è già sopra lo schermo e non è stato inciso, mostralo */
  clearTimeout(preparaTitoli.t);
  preparaTitoli.t = setTimeout(() => document.querySelectorAll('h2.lz-pronto').forEach(el => {
    if (el.getBoundingClientRect().bottom < 0) mostra(el);
  }), 8000);
}

/* ---------------- 3. barra di lettura e mosaico che respira ----------------
   2026-11-28: una linea dorata in cima che segue lo scorrimento della pagina e
   il mosaico dell'hero che si sposta appena col puntatore (proprietà CSS
   `translate`, indipendente dall'animazione del contenitore). Solo variabili
   CSS (regola 11); niente sulle immagini (regola 1); fermi con «riduci movimento». */
function avviaRifiniture() {
  if (riduci()) return;
  let barra = document.getElementById('fxProgresso');
  if (!barra) {
    barra = document.createElement('div');
    barra.id = 'fxProgresso'; barra.setAttribute('aria-hidden', 'true');
    document.body.appendChild(barra);
  }
  let rafP = 0;
  const progresso = () => {
    rafP = 0;
    const h = document.documentElement.scrollHeight - innerHeight;
    barra.style.setProperty('--fx-p', h > 0 ? Math.min(1, Math.max(0, scrollY / h)).toFixed(4) : '0');
  };
  addEventListener('scroll', () => { if (!rafP) rafP = requestAnimationFrame(progresso); }, { passive: true });
  progresso();
  if (matchMedia('(pointer:coarse)').matches) return;
  let rafM = 0, ev = null;
  addEventListener('pointermove', e => {
    ev = e;
    if (rafM) return;
    rafM = requestAnimationFrame(() => {
      rafM = 0;
      const m = document.getElementById('heroMosaico');
      if (!m || !ev) return;
      const r = m.parentElement.getBoundingClientRect();
      if (ev.clientY > r.bottom || ev.clientY < r.top) return;
      m.style.setProperty('--hm-x', ((ev.clientX / innerWidth) - .5).toFixed(3));
      m.style.setProperty('--hm-y', (((ev.clientY - r.top) / Math.max(1, r.height)) - .5).toFixed(3));
    });
  }, { passive: true });
}

/* ---------------- avvio ---------------- */
let avviato = false;
export function initEffettiPro() {
  if (avviato) { aggiornaSfondo(); return; }
  avviato = true;
  const parti = () => { aggiornaSfondo(); preparaTitoli(); avviaRifiniture(); };
  ('requestIdleCallback' in window) ? requestIdleCallback(parti, { timeout: 1500 }) : setTimeout(parti, 300);
  new MutationObserver(() => aggiornaSfondo()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-atmosfera'] });
  document.addEventListener('ingly:pagina', () => setTimeout(preparaTitoli, 120));
  try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { aggiornaSfondo(); document.querySelectorAll('h2.lz-pronto').forEach(mostra); }); } catch (e) { /* browser vecchi */ }
}
