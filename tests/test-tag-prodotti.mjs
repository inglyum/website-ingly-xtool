/* Test del sistema dei tag: un prodotto in più categorie senza rompere nulla. */
import { readFileSync } from 'fs';
import { leggiTag, tagValidi, categorieDi, inCategoria, inUnaCategoria, inSottocategoria, sanaTags, opzioniTag } from '../assets/js/tag-prodotti.js';
let ok = 0, ko = 0;
const t = (n, c) => { if (c) ok++; else { ko++; console.log('  ✖ ' + n); } };
const CATS = [{ id: 'casa', n: { it: 'Casa' }, sub: [{ it: 'A' }, { it: 'B' }] }, { id: 'accessori-xtool', n: { it: 'Accessori per xTool' }, sub: [{ it: 'O1' }, { it: 'F' }] }, { id: 'stampa-3d', n: { it: '3D' }, sub: [{ it: 'X' }] }, { id: 'digitale', go: 'digital', n: { it: 'Digitale' }, sub: [] }];
const p = { id: 1, cat: 'accessori-xtool', sub: 1, tags: ['stampa-3d', 'casa/2', 'casa/9', 'nonesiste', 'accessori-xtool/1', 'STAMPA-3D', '<x>'] };

t('leggiTag: categoria e sottocategoria', JSON.stringify(leggiTag('casa/2')) === '{"cat":"casa","sub":2}' && leggiTag('casa').sub === 0 && leggiTag('a b') === null && leggiTag('') === null);
t('tag validi: niente inesistenti, fuori scala, doppioni o principale', JSON.stringify(tagValidi(p, CATS)) === '["stampa-3d","casa/2"]');
t('categorie del prodotto: principale prima', JSON.stringify(categorieDi(p, CATS)) === '["accessori-xtool","stampa-3d","casa"]');
t('compare nella categoria del tag', inCategoria(p, 'stampa-3d', CATS) && inCategoria(p, 'casa', CATS) && !inCategoria(p, 'digitale', CATS));
t('filtro con più categorie', inUnaCategoria(p, new Set(['casa']), CATS) && !inUnaCategoria(p, new Set(['digitale']), CATS) && inUnaCategoria(p, new Set(), CATS));
t('sottocategoria: principale e tag', inSottocategoria(p, 'accessori-xtool', 1, CATS) && inSottocategoria(p, 'casa', 2, CATS) && !inSottocategoria(p, 'casa', 1, CATS));
t('senza tag: come prima', inCategoria({ cat: 'casa', sub: 1 }, 'casa', CATS) && !inCategoria({ cat: 'casa', sub: 1 }, 'stampa-3d', CATS) && categorieDi({ cat: 'casa' }, CATS).length === 1);
const q = JSON.parse(JSON.stringify(p)); sanaTags(q, CATS);
t('healData: tiene solo i tag validi', JSON.stringify(q.tags) === '["stampa-3d","casa/2"]');
const r = { cat: 'casa', sub: 1, tags: 'casa' }; sanaTags(r, CATS);
t('healData: tags non array → tolti', r.tags === undefined);
const o = opzioniTag(CATS);
t('opzioni del pannello: categorie e sottocategorie, senza categorie-pagina', o.some(x => x.tag === 'casa/2' && x.nome === 'Casa › B') && !o.some(x => x.tag === 'digitale'));

/* collegamenti nel sito */
const prod = readFileSync('assets/js/products.js', 'utf8');
t('Shop: filtro categoria con i tag', /inUnaCategoria\(x,\s*F\.cat,\s*CATS\)/.test(prod) && /inUnaCategoria\(x,\s*catSet,\s*CATS\)/.test(prod));
t('Shop: conteggio categorie con i tag', /function catCount\(id\)\{return VIS\(\)\.filter\(x=>inCategoria\(x,id,CATS\)\)/.test(prod));
t('Shop: sottocategoria con i tag', /inSubScelta\(x,\s*F\.sub\)/.test(prod) && /inSubScelta\(x,\s*subSet\)/.test(prod));
t('pagine verticali con i tag', /inCategoria\(x, cat\)/.test(readFileSync('assets/js/verticali.js', 'utf8')));
t('accessori xTool con i tag', /inCategoria\(p, CAT_MX, D\.CATS\)/.test(readFileSync('assets/js/macchine-xtool.js', 'utf8')));
t('healData pulisce i tag', /sanaTags\(p,e\.CATS\)/.test(readFileSync('assets/js/data-loader.js', 'utf8')));
const pan = readFileSync('admin.html', 'utf8');
t('pannello: editor dei tag nella scheda prodotto', /id="ep_tagsBox"/.test(pan) && /TAGP\.opzioniTag/.test(pan) && /fresh\.tags=ok/.test(pan) && /id="ep_matNuovo"/.test(pan));
console.log(`tag-prodotti: ${ok} ok, ${ko} falliti`);
if (ko) process.exit(1);
