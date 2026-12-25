/* Test di IndexNow: chiave pubblicata alla radice, solo indirizzi del sito,
   workflow che avvisa i motori senza mai fare commit (regola 5). */
import { readFileSync, existsSync } from 'fs';
import { CHIAVE, HOST, corpo, indirizzoDi, daSitemap, valido } from '../scripts/indexnow.mjs';

let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n); } };
const pagine = daSitemap();

t('chiave IndexNow valida (8–128 caratteri a-z, 0-9, -)', /^[a-zA-Z0-9-]{8,128}$/.test(CHIAVE));
t('file della chiave alla radice con la chiave dentro', existsSync(CHIAVE + '.txt') && readFileSync(CHIAVE + '.txt', 'utf8').trim() === CHIAVE);
t('host del sito', HOST === 'inglydesign.it');
const b = corpo(['https://inglydesign.it/xtool-o1-omni/', 'https://evil.example/x', 'http://inglydesign.it/', 'https://inglydesign.it/xtool-o1-omni/']);
t('solo indirizzi https di inglydesign.it, senza doppioni', b.urlList.length === 1 && b.urlList[0] === 'https://inglydesign.it/xtool-o1-omni/');
t('keyLocation punta al file della chiave', b.keyLocation === 'https://inglydesign.it/' + CHIAVE + '.txt' && b.key === CHIAVE);
t('valido(): rifiuta altri siti', !valido('https://inglydesign.it.evil.example/') && valido('https://inglydesign.it/shop'));
t('file → indirizzo: pagina della guida', indirizzoDi('xtool-o1-omni/index.html', pagine) === 'https://inglydesign.it/xtool-o1-omni/');
t('file → indirizzo: home', indirizzoDi('index.html', pagine) === 'https://inglydesign.it/');
t('file → indirizzo: download', indirizzoDi('download/guida-xtool-o1-omni-ingly-design.pdf', pagine) === 'https://inglydesign.it/download/guida-xtool-o1-omni-ingly-design.pdf');
t('file → indirizzo: ignora file non pubblici', indirizzoDi('admin.html', pagine) === null && indirizzoDi('scripts/build.mjs', pagine) === null && indirizzoDi('data/products.json', pagine) === null);
const wf = existsSync('.github/workflows/indexnow.yml') ? readFileSync('.github/workflows/indexnow.yml', 'utf8') : '';
t('workflow presente, solo su main', /branches: \[main\]/.test(wf) && /scripts\/indexnow\.mjs --da-git HEAD~1\.\.HEAD/.test(wf) && /scripts\/indexnow\.mjs --tutte/.test(wf));
t('workflow: nessun commit né push (regola 5), permessi in sola lettura', !/git (commit|push)/.test(wf) && /contents: read/.test(wf));
t('workflow: un invio fallito non blocca nulla', /continue-on-error: true/.test(wf));
t('nessun segreto nel workflow', !/secrets\./.test(wf));

console.log(`indexnow: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
