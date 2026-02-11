# Implementation Plan - Company Risk Intelligence Report

## Architecture
- **Orchestrator:** `src/main.ts` loads input and delegates to `src/orchestrator.ts`.
- **Adapters:** `src/adapters/{source}/` with `search()` per source class.
- **Normalization + matching:** `src/utils/normalize.ts` + `src/utils/match.ts`.
- **Scoring:** `src/scoring.ts` for pillar scoring + composite risk score.
- **Summary:** `src/ai/openrouter.ts` for mandatory AI summary generation with output-token cap.
- **Storage:** one dataset item per entity, plus run-level output in KV store.

## Packages (standard + Smithery candidates)
- **Standard:** `apify`, `@crawlee/cheerio`, `p-limit`, `zod`, `csv-parse`, `dotenv`, (optional LLM provider via OpenRouter).
- **Smithery candidates (when discoverable):** entity resolution helpers, sentiment analysis tools, sanctions normalization utilities, court docket parsers.

## Source adapters (v1 endpoints)
- **Registry:** SEC EDGAR Atom feed (company search).
- **Sanctions:** US Treasury OFAC SDN CSV.
- **Courts:** CourtListener REST API (token optional).
- **News:** GDELT 2.1 DOC API.
- **Search (adverse media):** DuckDuckGo + Bing HTML, Google via CSE (API keys required).
- **Social:** Reddit JSON search, Hacker News Algolia API, YouTube Data API (key required).

## Input schema plan (matches `.actor/input_schema.json`)
- Entities array with name, type (company/individual), country, identifiers, aliases.
- Primary country enum (v1: US only).
- Source toggles (registry, sanctions, courts, news, social).
- Search engines list for adverse media discovery.
- Free/public sources only flag.
- Evidence cap per source.

## Output schema plan (matches `.actor/output_schema.json` + dataset schema)
- **Per entity dataset item:** entityName, entityType, primaryCountry, riskScore, riskLevel, summary, counts, timestamps.
- **Report details:** evidence array with provenance (source URL, retrievedAt, snippet) and pillar scores.

## Scaffolding log (files created/edited)
- Scaffolded via `apify create` using `project_cheerio_crawler_ts`.
- Edited:
  - `README.md`
  - `AGENTS.md`
  - `COMPETITOR.md`
  - `.actor/actor.json`
  - `.actor/input_schema.json`
  - `.actor/output_schema.json`
  - `.actor/dataset_schema.json`
  - `.actor/pay_per_event.json`
  - `examples/input.example.json`
  - `examples/output.example.json`

## Pricing plan (target ~85% gross margin)
**Assumptions (v1):**
- Cheerio-only for most sources; optional limited browser fallback later.
- Average compute cost per entity report: ~$0.0010 (1GB RAM, 5-10s total).
- Average OpenRouter summary cost per entity report: ~$0.0004 to $0.0012 (with `OPENROUTER_MAX_TOKENS=220` cap).
- Apify revenue share: 20% (net = 0.8 * price).

**Price proposal:** $0.01 per entity report
- Net revenue: $0.008
- Estimated margin (with AI cap): (0.008 - 0.0018) / 0.008 = 77.5%

**Break-even:** $0.001 / 0.8 = $0.00125 per report

**Tiering strategy:**
- Base: $0.01 per report
- Volume discounts: 10k+ reports/month at $0.008
- Add-on: optional premium signals (still public/free by default) with incremental price

## PPE section (from PPE_IMPLEMENTATION.md)
- Use **synthetic events** where possible:
  - `apify-default-dataset-item` (per entity report)
- Charge **before** expensive operations to respect spending limits.
- Respect `ACTOR_MAX_TOTAL_CHARGE_USD` and exit gracefully when reached.
- Document pricing clearly in README and in the Apify Console.
- Test locally and on platform with spending limits and empty-output scenarios.

## Compliance + permissions
- Enforce Limited Permission setup in Apify Console (no broad access).
- No private pages, no paywalls, no login-only sources.
- Log provenance on every evidence item.

## Open items (pending implementation)
- Add non-token fallback for US public court source.
- Evidence ranking and deduplication logic.
