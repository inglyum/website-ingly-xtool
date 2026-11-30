# Skill di marketing, SEO e contenuti — fonti e controlli (30/11/2026)

Installate su richiesta del titolare. Solo istruzioni in Markdown, nessuno script, nessun hook,
nessuna chiave API. Si usano da Claude Code quando il lavoro lo richiede.

| Pacchetto | Fonte (commit) | Licenza | Skill installate |
|---|---|---|---|
| claude-seo | github.com/AgriciDaniel/claude-seo (5d7d85e) | MIT | seo, seo-local, seo-maps, seo-geo, seo-ecommerce, seo-schema, seo-technical, seo-sitemap, seo-hreflang, seo-page, seo-plan, seo-content, seo-content-brief, seo-images, seo-audit, seo-cluster, seo-agentic, seo-sxo |
| marketingskills | github.com/coreyhaines31/marketingskills (2bf95ed) | MIT | marketing-plan, marketing-ideas, marketing-psychology, copywriting, copy-editing, ad-creative, ads, offers, launch, referrals, cro, popups, emails, social, site-architecture, pricing, product-marketing, content-strategy, lead-magnets, events, influencer-marketing, customer-research, directory-submissions, video, competitors |
| claude-blog | github.com/AgriciDaniel/claude-blog (4f9c2cb) | MIT | blog, blog-write, blog-brief, blog-outline, blog-strategy, blog-calendar, blog-geo, blog-schema, blog-seo-check, blog-factcheck, blog-cluster, blog-localize, blog-translate, blog-multilingual, blog-repurpose, blog-rewrite, blog-audit, blog-brand, blog-style, blog-persona, blog-taxonomy |
| product-shots | github.com/motiful/product-shots (063c508) | MIT | product-shots, product-shots-main-image, product-shots-social-post, product-shots-ad-creative, product-shots-detail-page, product-shots-multi-angle |

## Escluse di proposito
- **product-shots-image-gen**: manda le foto a un servizio esterno (api.omnimaas.com) con una sua chiave API.
  Le immagini si generano con gli strumenti già collegati (Higgsfield, Canva, ElevenLabs).
- Script, hook, estensioni a pagamento (Ahrefs, DataForSEO, SE Ranking…), il «brain» di claude-blog:
  non servono e eseguirebbero codice.
- Skill pensate per software in abbonamento (paywall, onboarding, churn, App Store, cold email, SMS).
- Doppioni di skill già presenti: `schema` e `seo-audit` di marketingskills (si usano quelle di claude-seo), `ai-seo` (c'è seo-geo).

## Controllo di sicurezza
Scansione una per una con **NVIDIA SkillSpector v2.13.7** (analisi statica, `--no-llm`) e lettura manuale:
- 54 «SAFE»; 16 segnalate («CAUTION» o «DO_NOT_INSTALL»). Ogni segnalazione è stata letta: tutte falsi
  allarmi su frasi normali di marketing (es. «Arsenic» in un esempio di annuncio, «platforms truncate without
  warning», «Don't refuse — frame the timing», «Swap rules» come titolo di sezione, una nota che dice che un
  `curl | bash` è stato *tolto*).
- Nessun carattere invisibile o bidirezionale, nessun commento HTML con istruzioni nascoste.
- Gli unici `curl` sono ricette di lettura di post pubblici (Reddit, Bluesky, YouTube) in `social/references/listening.md`.

## Regole INGLY che valgono sopra queste skill
- Mai recensioni, prezzi, sconti, tempi o numeri inventati; solo affermazioni xTool ufficiali.
- Niente si pubblica sul sito senza anteprima e «ok, pubblica» del titolare.
- Le foto dei prodotti restano foto vere: le immagini generate servono solo a pubblicità e social.
