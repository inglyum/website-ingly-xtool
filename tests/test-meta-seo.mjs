/* Titoli e descrizioni di tutte le pagine della sitemap (2026-12-26):
   descrizioni tra 90 e 160 caratteri, titoli di almeno 30, nessun doppione */
import { readFileSync, existsSync } from 'node:fs';
import { accorcia, descrizioneSeo } from '../assets/js/meta-seo.js';
let ok = 0, ko = 0;
const t = (n, c, x) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n + (x ? ' → ' + x : '')); } };
const un = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

t('accorcia: finisce su una frase intera', accorcia('Prima frase abbastanza lunga da stare qui dentro senza problemi di nessun tipo, davvero lunga e completa. Seconda frase che non ci sta più nel limite dei centocinquantotto caratteri.') .endsWith('completa.'));
t('accorcia: mai oltre 158', accorcia('parola '.repeat(60)).length <= 158);
t('descrizioneSeo: allunga le frasi corte', descrizioneSeo('Breve.', ['Una frase di contesto che porta la descrizione a una lunghezza giusta per Google, con il luogo: Palermo.']).length >= 90);

const locs = [...readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/inglydesign\.it\/([^<]*)<\/loc>/g)].map(m => m[1]);
const titoli = new Map(), corte = [], lunghe = [], tcorti = [];
for (const l of locs) {
  const f = (!l || l.endsWith('/')) ? l + 'index.html' : l;
  if (!existsSync(f)) continue;
  const h = readFileSync(f, 'utf8');
  const ti = un((h.match(/<title>([\s\S]*?)<\/title>/) || [, ''])[1].trim());
  const d = un((h.match(/<meta name="description" content="([^"]*)"/) || [, ''])[1]);
  if (d.length < 90) corte.push(l + ' (' + d.length + ')');
  if (d.length > 160) lunghe.push(l + ' (' + d.length + ')');
  if (ti.length < 30) tcorti.push(l);
  titoli.set(ti, (titoli.get(ti) || 0) + 1);
}
t('sitemap letta', locs.length > 100);
t('nessuna descrizione sotto 90 caratteri', !corte.length, corte.slice(0, 5).join(', '));
t('nessuna descrizione oltre 160 caratteri', !lunghe.length, lunghe.slice(0, 5).join(', '));
t('nessun titolo sotto 30 caratteri', !tcorti.length, tcorti.join(', '));
t('nessun titolo doppio', [...titoli.values()].every(n => n === 1));
console.log(`meta-seo: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
