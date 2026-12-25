/* INDEXNOW — avvisa subito Bing (che alimenta anche la ricerca di ChatGPT e
   Copilot), Yandex, Seznam, Naver e gli altri motori IndexNow quando una
   pagina del sito cambia. (Google non usa IndexNow: per Google resta la
   sitemap e la Search Console del titolare.)

   La chiave non è un segreto: per regola IndexNow sta in chiaro nel file
   /<chiave>.txt alla radice del sito, che prova che il sito è nostro.
   Lo script manda solo indirizzi pubblici di inglydesign.it.

   Uso:
     node scripts/indexnow.mjs --da-git <commit1>..<commit2>   (pagine cambiate in quei commit)
     node scripts/indexnow.mjs https://inglydesign.it/xtool-o1-omni/ …  (indirizzi scelti)
     node scripts/indexnow.mjs --tutte                          (tutta la sitemap)
     aggiungi --prova per vedere l'elenco senza inviare nulla */
import { readFileSync, existsSync } from 'fs';
import { execFileSync } from 'child_process';

export const CHIAVE = '8e90c13e17babdd3f8299fe9b4db94ca';
export const HOST = 'inglydesign.it';
export const DOM = 'https://' + HOST;
const MAX = 10000;

export const daSitemap = (xml = readFileSync('sitemap.xml', 'utf8')) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());

/** file del repository → indirizzo pubblico, solo se è una pagina della sitemap o un file scaricabile */
export function indirizzoDi(file, pagine) {
  const f = String(file).replace(/\\/g, '/');
  if (/^download\/[\w.-]+\.(pdf|zip)$/.test(f)) return DOM + '/' + f;
  if (!/\.html$/.test(f)) return null;
  const u = f === 'index.html' ? DOM + '/' : DOM + '/' + f.replace(/(^|\/)index\.html$/, '$1');
  const senza = u.replace(/\/$/, '');
  return pagine.find(p => p === u || p === senza || p.replace(/\/$/, '') === senza) || null;
}

export function valido(u) { try { const x = new URL(u); return x.protocol === 'https:' && x.hostname === HOST; } catch { return false; } }

export function corpo(urls) {
  return { host: HOST, key: CHIAVE, keyLocation: DOM + '/' + CHIAVE + '.txt', urlList: [...new Set(urls.filter(valido))].slice(0, MAX) };
}

async function invia(urls) {
  const b = corpo(urls);
  if (!b.urlList.length) { console.log('IndexNow: nessuna pagina da segnalare'); return 0; }
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(b) });
  console.log(`IndexNow: ${b.urlList.length} indirizzi inviati → HTTP ${r.status}`);
  /* 200/202 = ricevuti; 422/403 = chiave non ancora online o indirizzi non validi */
  return r.status === 200 || r.status === 202 ? 0 : 1;
}

if (/(^|[\\/])indexnow\.mjs$/.test(process.argv[1] || '')) {
  const a = process.argv.slice(2), prova = a.includes('--prova');
  const pagine = existsSync('sitemap.xml') ? daSitemap() : [];
  let urls = [];
  const iG = a.indexOf('--da-git');
  if (a.includes('--tutte')) urls = pagine;
  else if (iG >= 0 && a[iG + 1]) {
    const cambiati = execFileSync('git', ['diff', '--name-only', a[iG + 1]], { encoding: 'utf8' }).split('\n').filter(Boolean);
    urls = cambiati.map(f => indirizzoDi(f, pagine)).filter(Boolean);
    /* cambia la sitemap o llms.txt: anche loro */
    if (cambiati.includes('sitemap.xml')) urls.push(DOM + '/sitemap.xml');
    if (cambiati.includes('llms.txt')) urls.push(DOM + '/llms.txt');
  } else urls = a.filter(x => !x.startsWith('--'));
  const b = corpo(urls);
  if (prova) { console.log(b.urlList.join('\n') || '(nessuna)'); process.exit(0); }
  process.exit(await invia(urls));
}
