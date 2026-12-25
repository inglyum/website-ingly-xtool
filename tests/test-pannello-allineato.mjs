/* Il pannello pubblica sempre partendo dal sito di adesso (25/12/2026: una
   pubblicazione dal pannello aperto da prima aveva rigenerato pagine con dati vecchi). */
import { readFileSync } from 'fs';
let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n); } };
const a = readFileSync('admin.html', 'utf8');
t('prima di pubblicare si allineano TUTTI i file di dati, non solo quelli modificati', /const unione=await unisciRemoto\(FILES,refU\.object\.sha\);/.test(a) && !/unisciRemoto\(pre,/.test(a));
t('se è cambiato il programma del sito ci si ferma e si chiede di ricaricare', /const codice=await codiceCambiato\(refU\.object\.sha\);/.test(a) && /ricarica il pannello \(F5\)/.test(a) && /saveDraft\(\)\}catch\(_\)\{\}\s*return fail\('prep'/.test(a));
t('controllo del programma: JS, script e pannello', /assets\\\/js\\\/\|admin\\\.html\$\|scripts\\\//.test(a));
t('la versione caricata si segna all\'apertura e dopo ogni pubblicazione', /segnaVersioneCaricata\(\);/.test(a) && /LOAD_HEAD=commit\.sha;/.test(a));
t('la bozza resta salvata e si riprende dopo il ricaricamento', /restoreDraft\(\);/.test(a));
console.log(`pannello-allineato: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
