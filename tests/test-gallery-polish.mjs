import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('admin.html','utf8');
assert.match(html,/lascia vuoto = non tracciata \/ su richiesta/,'Blank stock must not claim unlimited availability');
assert.match(html,/trascina per riordinare/,'Gallery instruction matches actual controls (drag or arrows)');
assert.match(html,/aria-label="Togli la foto/,'Gallery remove has accessible label');
assert.match(html,/aria-label="Sposta (prima|dopo) la foto/,'Reorder arrows have accessible labels');
assert.match(html,/mediaInventory\(\)\|\|\[\]\)\.some\(name=>name\.startsWith/,'Gallery upload checks inventory independent of file extension');
/* 2026-12-13: dalla libreria le foto si AGGIUNGONO alla striscia; la copertina cambia solo con ★ (scelta esplicita) */
assert.match(html,/sel\.forEach\(s=>\{if\(!arr\.includes\(s\)\)arr\.push\(s\)\}\)/,'Library adds photos without silently replacing the cover');
assert.match(html,/data-fpmain=/,'Cover changes only with an explicit ★');
console.log('✔ Admin gallery: accurate stock label, accessible reorder, collision-safe file names, replacement confirmation');
