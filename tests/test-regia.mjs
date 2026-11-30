/* Admin → «Regia: Google, AI e marketing» (30/11/2026): il pannello esiste,
   è nel menu, non contiene chiavi né invia dati fuori, e i comandi per Claude
   citano skill davvero installate nel progetto. */
import { readFileSync, existsSync } from 'fs';
let ok = 0, ko = 0;
const t = (c, m, d = '') => { if (c) { ok++; console.log('  ✔ ' + m); } else { ko++; console.log('  ✖ ' + m + (d ? ' — ' + d : '')); } };

const A = readFileSync('admin.html', 'utf8');
const R = readFileSync('assets/js/admin/regia-panel.js', 'utf8');
t(/\['regia','🎛','Regia: Google, AI e marketing'\]/.test(A), 'voce «Regia» nel menu Inizio');
t(A.includes('<section class="view" id="v-regia"></section>'), 'vista v-regia presente');
t(A.includes('<script src="assets/js/admin/regia-panel.js"></script>'), 'script del pannello caricato');
t(!/(api[_-]?key|token|secret|password)\s*[:=]\s*['"][^'"]{8,}/i.test(R), 'nessuna chiave nel pannello');
t(!/method\s*:\s*['"](POST|PUT|PATCH|DELETE)/i.test(R), 'il pannello legge soltanto, non invia dati');
t(/fetch\(path/.test(R) && !/fetch\(['"]https?:/.test(R), 'il controllo dal vivo legge solo il sito stesso');
t(/rel="noopener noreferrer"/.test(R), 'link esterni con noopener');
t(/linkGoogle\(val\)/.test(R), 'i link Google modificati vengono validati');

t(/function salvaOrari\(\)/.test(R) && /a >= c/.test(R) && /seo\(\)\.orari = blocchi/.test(R), 'orari modificabili, con controllo apertura < chiusura');
t(/Cosa comandi da qui/.test(R) && /data-go=/.test(R), 'mappa di cosa si comanda dall\'Admin');
const skill = [...R.matchAll(/\['[^']+', '([a-z0-9, -]+)', '/g)].flatMap(m => m[1].split(',').map(s => s.trim()));
t(skill.length >= 15, 'comandi per Claude con le skill (' + skill.length + ')');
const mancanti = skill.filter(s => !existsSync('.claude/skills/' + s + '/SKILL.md'));
t(!mancanti.length, 'ogni skill citata è installata', mancanti.join(', '));
t(existsSync('.claude/skills/FONTI-SKILL-MARKETING-SEO.md'), 'fonti e controlli delle skill documentati');
for (const l of ['CLAUDE-SEO', 'MARKETINGSKILLS', 'CLAUDE-BLOG', 'PRODUCT-SHOTS']) t(existsSync('.claude/skills/' + l + '-LICENSE.txt'), 'licenza ' + l);
t(!existsSync('.claude/skills/product-shots-image-gen'), 'esclusa la skill che manda foto a un servizio esterno');

/* nessuna skill nuova porta script eseguibili */
import { readdirSync, statSync } from 'fs';
import { join } from 'path';
const nuove = readFileSync('.claude/skills/FONTI-SKILL-MARKETING-SEO.md', 'utf8').match(/\| (seo,|marketing-plan,|blog,|product-shots,)[^|]+\|/g).flatMap(r => r.replace(/\|/g, '').split(',').map(s => s.trim()));
const script = [];
const giro = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) giro(p); else if (/\.(py|sh|js|mjs|ts|exe|bin)$/.test(f)) script.push(p); } };
nuove.forEach(s => existsSync('.claude/skills/' + s) && giro('.claude/skills/' + s));
t(nuove.length >= 60 && !script.length, nuove.length + ' skill nuove, nessuno script eseguibile', script.slice(0, 3).join(', '));

console.log(`\n=========== REGIA: ${ok} passati, ${ko} falliti ===========`);
if (ko) process.exit(1);
