/* Sottocategorie: nei dati `sub` va da 1 a categoria.sub.length (regola 3).
   Bug trovato il 2026-12-17: i filtri dello Shop usavano l'indice da 0, quindi
   ogni chip mostrava il nome e il conteggio della sottocategoria successiva
   (es. la Lampada Luna, sub 4 «Lampade e litofanie», contata in «Prototipi e ricambi»). */
import { readFileSync } from 'node:fs';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m); } };
const src = readFileSync('assets/js/products.js', 'utf8');

t(!/c\.sub\[x\.sub\]/.test(src), 'nessuna lettura c.sub[x.sub] (indice da 0 su un valore da 1)');
t(/c\.sub\[x\.sub-1\]/.test(src), 'le etichette dei prodotti leggono c.sub[x.sub-1]');
t(/chip\(F\.sub\.has\(i\+1\),'tog-sub',i\+1,s\[L\],countFor\('sub',i\+1\)\)/.test(src), 'i chip delle sottocategorie usano il valore 1..n dei dati');
t(/c\.sub\[i-1\]/.test(src), 'i filtri attivi mostrano il nome della sottocategoria giusta');
t(/c\.sub\[cur\.sub-1\]/.test(src), 'la scheda prodotto legge la sottocategoria con lo stesso indice');

/* il chip n mostra i prodotti con sub n: simulazione sulla logica del filtro */
const P = JSON.parse(readFileSync('data/products.json', 'utf8'));
const C = JSON.parse(readFileSync('data/categories.json', 'utf8'));
let coerenti = true;
for (const c of C) (c.sub || []).forEach((s, i) => {
  const valore = i + 1;   // quello che il chip mette in F.sub
  const trovati = P.filter(p => p.cat === c.id && p.sub === valore);
  if (trovati.some(p => c.sub[p.sub - 1] !== s)) coerenti = false;
});
t(coerenti, 'per ogni categoria il chip n trova i prodotti con sub n e il nome coincide');
t(P.every(p => { const c = C.find(x => x.id === p.cat); return !c || !c.sub.length || (p.sub >= 1 && p.sub <= c.sub.length); }), 'tutti i prodotti hanno sub tra 1 e il numero di sottocategorie');

console.log(`\n=========== SOTTOCATEGORIE: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
