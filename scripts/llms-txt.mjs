/* llms.txt — la scheda per i motori di ricerca AI (ChatGPT, Perplexity,
   Gemini, Claude, Copilot). È un riassunto in Markdown, alla radice del sito,
   di chi siamo, cosa facciamo e dove trovarlo: i motori AI lo leggono per
   rispondere a domande come «chi fa assistenza xTool a Palermo?».
   Il testo nasce da assets/js/llms-sito.js, lo stesso che usa l'Admin a ogni
   «Pubblica». `--verifica` controlla che il file pubblicato sia allineato. */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { generaLlms } from '../assets/js/llms-sito.js';

const J = f => JSON.parse(readFileSync(f, 'utf8'));
export const genera = () => generaLlms({
  cfg: J('data/config.json'),
  mac: J('data/macchine.json'),
  cor: J('data/corsi.json'),
  collezioniJson: J('data/collezioni.json'),
  REC: existsSync('data/recensioni-xtool.json') ? J('data/recensioni-xtool.json') : {},
  sitemap: existsSync('sitemap.xml') ? readFileSync('sitemap.xml', 'utf8') : '',
});

const out = genera();
if (process.argv.includes('--verifica')) {
  const ora = existsSync('llms.txt') ? readFileSync('llms.txt', 'utf8') : '';
  if (ora !== out) { console.error('✖ llms.txt non allineato ai dati: esegui node scripts/llms-txt.mjs'); process.exit(1); }
  console.log('✔ llms.txt allineato');
} else {
  writeFileSync('llms.txt', out);
  console.log('✔ llms.txt');
}
