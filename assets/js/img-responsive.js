/* FOTO RESPONSIVE NELLE PAGINE STATICHE (2026-11-30).
   Lighthouse: index.html inseriva foto a grandezza piena (material-metallo
   380 KB, cat-accessori 193 KB, proj-1-1 353 KB) anche se le versioni da 400 e
   800 px esistevano già. Qui ogni <img src="img/….webp"> senza srcset riceve
   le varianti dichiarate nella mappa MV (regola 2: solo varianti che esistono)
   e un `sizes` ricavato dalla larghezza scritta nel tag. */
export function rendiResponsive(html, MV, esiste = () => true, larghezza = () => 1600) {
  let cambiate = 0;
  const out = String(html).replace(/<img\b[^>]*>/g, tag => {
    if (/\ssrcset=/.test(tag)) return tag;
    const m = /\ssrc="(img\/[\w-]+)\.webp"/.exec(tag);
    if (!m) return tag;
    const base = m[1] + '.webp';
    const w = (MV && MV[base]) || [];
    const varianti = [400, 800].filter(x => w.includes(x) && esiste(m[1] + '-' + x + '.webp'));
    if (!varianti.length) return tag;
    const larg = +((/\swidth="(\d+)"/.exec(tag) || [])[1] || 0);
    const piena = larghezza(base) || 1600;
    const set = varianti.filter(x => x < piena).map(x => `${m[1]}-${x}.webp ${x}w`).concat(`${base} ${piena}w`).join(', ');
    const sizes = larg && larg < 1000 ? `(max-width: 640px) 92vw, ${larg}px` : '(max-width: 640px) 92vw, 50vw';
    cambiate++;
    return tag.replace(/\ssrc="[^"]+"/, s => `${s} srcset="${set}" sizes="${sizes}"`);
  });
  return { html: out, cambiate };
}

/** Larghezza di un file WebP letta dall'intestazione (VP8, VP8L, VP8X). */
export function larghezzaWebp(b) {
  if (!b || b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF') return 0;
  let i = 12;
  while (i + 8 < b.length) {
    const t = b.toString('ascii', i, i + 4), n = b.readUInt32LE(i + 4);
    if (t === 'VP8X') return 1 + b.readUIntLE(i + 12, 3);
    if (t === 'VP8 ') return b.readUInt16LE(i + 14) & 0x3fff;
    if (t === 'VP8L') return (b.readUInt32LE(i + 9) & 0x3fff) + 1;
    i += 8 + n + (n & 1);
  }
  return 0;
}
