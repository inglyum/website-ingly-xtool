/* Impacchetta tools/estensione-lettore in download/ingly-lettore-forniture.zip.
   estrai.js è la copia di assets/js/admin/forn-estrai.js: una sola fonte.
   Zip senza compressione e con data fissa: stesso contenuto = stesso file.
   Uso: node scripts/estensione-forniture.mjs [--verifica] */
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { crc32 } from 'zlib';
const DA = 'tools/estensione-lettore/', ZIP = 'download/ingly-lettore-forniture.zip', DENTRO = 'ingly-lettore-forniture/';
const file = [
  ['manifest.json', readFileSync(DA + 'manifest.json')], ['sfondo.js', readFileSync(DA + 'sfondo.js')], ['ponte.js', readFileSync(DA + 'ponte.js')],
  ['estrai.js', readFileSync('assets/js/admin/forn-estrai.js')],
  ['icone/48.png', readFileSync('favicon/favicon-48.png')], ['icone/128.png', readFileSync('favicon/icon-192.png')],
];
export function zip(voci) {
  const corpo = [], indice = []; let pos = 0;
  for (const [nome, dati] of voci) {
    const n = Buffer.from(DENTRO + nome), t = Buffer.alloc(26), c = crc32(dati);
    t.writeUInt16LE(20, 0); t.writeUInt16LE(0x0800, 2); t.writeUInt16LE(0x21, 8); t.writeUInt32LE(c, 10); t.writeUInt32LE(dati.length, 14); t.writeUInt32LE(dati.length, 18); t.writeUInt16LE(n.length, 22);
    const l = Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), t, n, dati]), coda = Buffer.alloc(14); coda.writeUInt32LE(pos, 10);
    indice.push(Buffer.concat([Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), t, coda, n])); corpo.push(l); pos += l.length;
  }
  const d = Buffer.concat(indice), f = Buffer.alloc(18); f.writeUInt16LE(voci.length, 4); f.writeUInt16LE(voci.length, 6); f.writeUInt32LE(d.length, 8); f.writeUInt32LE(pos, 12);
  return Buffer.concat([...corpo, d, Buffer.from([0x50, 0x4b, 5, 6]), f]);
}
const z = zip(file), uguale = existsSync(ZIP) && readFileSync(ZIP).equals(z);
if (process.argv.includes('--verifica')) { if (!uguale) { console.error('✖ ' + ZIP + ' non aggiornato: node scripts/estensione-forniture.mjs'); process.exit(1); } console.log('✅ estensione aggiornata'); }
else { writeFileSync(ZIP, z); console.log('✅ ' + ZIP); }
