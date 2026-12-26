# REGOLA — INDIRIZZI CON LE PAROLE CHIAVE (richiesta del titolare, 2026-12-26)

Ogni pagina pubblica deve avere un indirizzo che contiene le parole che le
persone cercano su Google e negli assistenti AI. Mai un indirizzo fatto solo
di numeri o di sigle.

## Come si fa
- **Schede prodotto:** `/product/<id>-<parole-chiave>/`, generate da
  `assets/js/indirizzo-prodotto.js` (`urlProdotto`, `percorsoProdotto`). È
  l'UNICO punto che costruisce un indirizzo prodotto: build, pannello, sito,
  sitemap, dati strutturati e condivisione lo usano tutti.
  MAI scrivere `'/product/' + p.id + '/'` a mano.
- **Schede macchina:** `/macchine/xtool-<modello>/` (es. `/macchine/xtool-o1-omni/`),
  da `segmentoMacchina()` nello stesso modulo; il campo `slug` in
  `data/macchine.json` può scegliere le parole (O1 Omni). Vecchio
  `/macchine/<id>/` = pagina di rimando.
- Il numero resta in testa: se il nome cambia, il vecchio link funziona ancora.
- Il vecchio `/product/<id>/` resta come pagina di rimando (canonical +
  refresh immediato, noindex). Non toglierla: è su Google e nei messaggi.
- **Pagine nuove** (guide, settori, strumenti): una cartella con le parole
  chiave principali, es. `/xtool-o1-omni/manutenzione/`, `/assistenza-xtool-palermo/`.
- **Un indirizzo già online non si rinomina** senza una pagina di rimando.

## Controllo automatico
`tests/test-indirizzi-parole-chiave.mjs` blocca la CI se una scheda o una
pagina della sitemap ha un indirizzo senza parole.
