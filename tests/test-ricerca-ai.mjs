/* Visibilità nei motori di ricerca AI: llms.txt allineato ai dati, link solo
   a pagine vere, robots.txt che apre ai crawler AI ma chiude l'admin,
   profilo host xTool nei sameAs. */
import { readFileSync, existsSync } from 'fs';
import { execFileSync } from 'child_process';
let ok = 0, ko = 0;
const t = (c, m) => { if (c) ok++; else { ko++; console.error('✖', m); } };

t(existsSync('llms.txt'), 'llms.txt presente alla radice');
let verificato = true;
try { execFileSync(process.execPath, ['scripts/llms-txt.mjs', '--verifica'], { stdio: 'pipe' }); } catch { verificato = false; }
t(verificato, 'llms.txt allineato ai dati');

const L = readFileSync('llms.txt', 'utf8');
t(/^# INGLY DESIGN\n\n> /.test(L), 'formato llms.txt: titolo H1 e riassunto');
t(L.includes('Pro Hub') && L.includes('xTool Squad'), 'cita xTool Squad Pro Hub');
t(L.includes('host-instruction?id=2528'), 'link al profilo host ufficiale');
t(/lun–sab 08:00–12:00 e 14:00–18:00, su appuntamento/.test(L), 'orari veri, su appuntamento');
t(L.includes('Italia') && L.includes('Europa') && L.includes('Palermo'), 'zone: Palermo, Italia, Europa');
t(!/xTool F1\]/.test(L), 'F1 non è tra le macchine del laboratorio');
t(!/mrgiuseppe/i.test(L), 'nessuna email personale');

const mappa = readFileSync('sitemap.xml', 'utf8');
const link = [...L.matchAll(/\]\((https:\/\/www\.inglydesign\.it[^)]*)\)/g)].map(m => m[1]);
t(link.length > 30, 'llms.txt ha i link alle pagine principali');
const fuori = link.filter(u => !mappa.includes('<loc>' + u.replace(/\/$/, '') + '</loc>') && !mappa.includes('<loc>' + u + '</loc>'));
t(!fuori.length, 'ogni link di llms.txt è una pagina della sitemap: ' + fuori.join(', '));

const R = readFileSync('robots.txt', 'utf8');
for (const b of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'])
  t(new RegExp('User-agent: ' + b + '\\n').test(R), 'robots.txt apre a ' + b);
const gruppi = R.split(/\n\s*\n/).filter(g => /User-agent:/.test(g));
t(gruppi.every(g => /Disallow: \/admin\.html/.test(g)), 'ogni gruppo di robots.txt chiude admin.html');
t(/Sitemap: https:\/\/www\.inglydesign\.it\/sitemap\.xml/.test(R), 'robots.txt indica la sitemap');

const B = readFileSync('scripts/build.mjs', 'utf8');
t(B.includes("scripts/llms-txt.mjs") && B.includes("'llms.txt'"), 'la build rigenera e copia llms.txt');

const cfg = JSON.parse(readFileSync('data/config.json', 'utf8'));
t(Array.isArray(cfg.seo.profili) && cfg.seo.profili.some(u => u.includes('support.xtool.com')), 'config.seo.profili con il profilo host');
const pag = readFileSync('about/index.html', 'utf8');
t(/"sameAs":\[[^\]]*support\.xtool\.com\/demo-room\/host-instruction/.test(pag), 'sameAs nelle pagine con il profilo host xTool');

console.log(`ricerca AI: ${ok} ok, ${ko} errori`);
if (ko) process.exit(1);
