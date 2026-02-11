# Competitor Analysis - Company Risk Intelligence Actor

## Normalized actor name
`company-risk-intelligence-report`

## Apify Store competitors (direct + adjacent)
1. [Business Entity Search](https://apify.com/openactor/business-entity-search)
2. [Court Records Scraper](https://apify.com/lanky_quantifier/court-records-scraper)
3. [World Wide Sanctions](https://apify.com/yellowchimp/world-wide-sanctions)

## Positioning analysis
- Existing actors focus on a single data class (entity registry, sanctions, or court dockets) rather than a consolidated risk view.
- Business Entity Search leads with broad entity retrieval and match confidence, but does not produce a composite risk score across legal, media, and sentiment signals.
- CourtListener scraping is valuable for legal events but does not combine sanctions/news/social signals into a single normalized report.
- Sanctions actors emphasize list extraction/monitoring; the gap is cross-source entity resolution and explainable scoring.

## SEO keyword opportunities
- company due diligence api
- company risk score api
- sanctions + litigation + news screening
- automated third-party risk screening
- business entity risk intelligence
- adverse media and sanctions check
- compliance-ready company risk report

## Product gaps to exploit
- Unified evidence graph: one report merging registry, sanctions, court, adverse media, and social sentiment with source-level traceability.
- Explainable risk scoring: weighted pillars with sub-scores, confidence levels, and reasoning fields.
- Structured outputs for automation: fixed schema designed for downstream KYC/AML workflows (not only free-form text).
- Country-first rollout with expansion path: start with US and add pluggable country adapters.
- Strong compliance mode: no login-only/private sources, explicit source metadata, retrieval timestamps, and provenance snippets.

## Smithery findings (for planning)
- Direct Smithery package discovery is currently limited from this environment (search index visibility/tooling constraints).
- Plan: proceed with standard Apify/Crawlee + modular adapter architecture; evaluate Smithery integrations later if discoverable via MCP/web tooling.
- Candidate capability areas to look for when available:
  - entity resolution and fuzzy matching helpers
  - sentiment analysis providers/tools
  - sanctions normalization helpers
  - court docket parsing utilities
