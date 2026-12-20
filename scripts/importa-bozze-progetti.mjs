/* Importa i progetti di riferimento (pacchetto «21 progetti 3D») come BOZZE
   bloccate: hidden:true + bozzaDiritti.stato 'da-verificare'. Idempotente:
   un progetto già presente (stesso REF-MW-<id>) non viene né duplicato né
   toccato. Le immagini NON vengono copiate nel sito (restano private finché
   i diritti non sono confermati). Uso:
     node scripts/importa-bozze-progetti.mjs <catalog.json> [--scrivi]
   Senza --scrivi è una prova a secco: conta, collisioni, mapping. */
import { readFileSync, writeFileSync } from 'node:fs';
const [, , src, flag] = process.argv;
if (!src) { console.error('manca il percorso di catalog.json'); process.exit(2); }
const pkg = JSON.parse(readFileSync(src, 'utf8'));
const recs = Array.isArray(pkg.products) ? pkg.products : [];
const P = JSON.parse(readFileSync('data/products.json', 'utf8'));
const CATS = JSON.parse(readFileSync('data/categories.json', 'utf8'));
const cat = CATS.find(c => c.id === 'accessori-xtool');
const SUB = { 'O1 Omni': 1, 'F1': 2, 'F2': 2, 'X1': 5, 'M2': 6, 'RA3 Lite': 6 };
const refOf = p => p && p.bozzaDiritti && p.bozzaDiritti.ref;
const giaRef = new Set(P.map(refOf).filter(Boolean));
const giaSlug = new Set(P.map(p => p.bozzaDiritti && p.bozzaDiritti.slug).filter(Boolean));
const giaMW = new Set(P.flatMap(p => (JSON.stringify(p.desc || '').match(/makerworld\.com\/en\/models\/(\d+)/g) || []).map(s => s.replace(/\D+/g, ''))));
let nextId = Math.max(...P.map(p => +p.id || 0)) + 1;
const nuovi = [], saltati = [];
const testo = (r, l) => {
  const d = l === 'it' ? r.description_it : r.description_en;
  const spec = l === 'it' ? (r.specifications_reference_it || []) : [];
  const s = r.source || {};
  return [
    d,
    spec.length ? (l === 'it' ? '## Riferimenti del progetto\n' : '## Project notes\n') + spec.map(x => '- ' + x).join('\n') : '',
    l === 'it'
      ? `## Progetto di riferimento (bozza interna)\nDesign originale: ${s.author || 'vedi fonte'} — «${s.original_title || ''}» su MakerWorld: ${s.url || ''} (licenza: ${s.license_label || 'da verificare'}).\nNon in vendita: diritti di vendita, immagini e prototipo da verificare prima di qualsiasi pubblicazione.`
      : `## Reference project (internal draft)\nOriginal design: ${s.author || 'see source'} — "${s.original_title || ''}" on MakerWorld: ${s.url || ''} (licence: ${s.license_label || 'to be verified'}).\nNot for sale: sales rights, images and prototype must be verified before any publication.`
  ].filter(Boolean).join('\n\n');
};
for (const r of recs) {
  const ref = String(r.id || '');
  const mw = String(r.source_model_id || '');
  if (!/^REF-MW-\d+$/.test(ref)) { saltati.push(ref + ': ID non valido'); continue; }
  if (giaRef.has(ref) || giaSlug.has(r.slug)) { saltati.push(ref + ': già presente'); continue; }
  if (giaMW.has(mw)) { saltati.push(ref + ': modello MakerWorld già usato da un prodotto esistente'); continue; }
  const macchine = r.machine_compatibility_reference || [];
  const sub = SUB[macchine.find(m => SUB[m])] || 6;
  const s = r.source || {};
  nuovi.push({
    id: nextId++, cat: 'accessori-xtool', sub, mat: 'PLA', icon: '🧩', rev: 0, prod: 7,
    hidden: true, personalizzabile: false, coll: [], price: null,
    creato: new Date().toISOString().slice(0, 10), sku: ref,
    n: { it: r.title_it, en: r.title_en },
    desc: { it: testo(r, 'it'), en: testo(r, 'en') },
    bozzaDiritti: {
      stato: 'da-verificare', ref, slug: r.slug, macchine, gruppo: r.subcategory || '',
      autore: s.author || '', titoloOriginale: s.original_title || '', url: s.url || '', licenza: s.license_label || '',
      render: (r.image && r.image.local_path ? r.image.local_path.split('/').pop() : ''),
      alt: { it: (r.image || {}).alt_it || '', en: (r.image || {}).alt_en || '' },
      seo: r.seo || {}, approvazione: ''
    }
  });
}
console.log(`Pacchetto: ${recs.length} record · nuovi: ${nuovi.length} · saltati: ${saltati.length}`);
saltati.forEach(x => console.log('  – ' + x));
nuovi.forEach(p => console.log(`  + #${p.id} ${p.sku} → sub ${p.sub} (${cat.sub[p.sub - 1].it}) · ${p.n.it}`));
if (flag === '--scrivi' && nuovi.length) {
  writeFileSync('data/products.json', JSON.stringify(P.concat(nuovi), null, 1) + '\n');
  console.log('Scritto data/products.json');
}
