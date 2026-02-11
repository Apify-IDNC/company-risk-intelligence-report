# Agent Guidance - Company Risk Intelligence Report

## Mission
Build an Apify Actor that produces structured, explainable company/individual risk reports by combining registry data, sanctions lists, court filings, news mentions, and public social sentiment (no private or paid sources in v1).

## Non-negotiables
- Do not implement extraction/business logic in `src/main.ts` without explicit request.
- Only use public/free sources; no paywalls, no login-only pages.
- Respect robots.txt and source terms.
- Always store provenance: source URL, retrieval time, snippet.
- Keep one `AGENTS.md` in this project root only.

## Architecture rules
- Use adapter pattern: `src/adapters/{source}` with `search()`, `detail()`, `normalize()`.
- Separate orchestration from extraction: `src/orchestrator/` calls adapters.
- Evidence normalized into a single schema; no ad-hoc fields.
- Implement strict limits on concurrency, evidence count, and timeouts.

## Output contract
- One dataset item per entity.
- Include: risk score, risk level, pillar scores, evidence list, and optional AI summary.
- Provide confidence scores per evidence and overall.

## Compliance + ethics
- Avoid scraping search engines in a way that violates terms.
- Prefer official registries, public APIs, and RSS feeds where possible.
- No private data or bypassing restrictions.

## Operational constraints
- Start with US-only adapters; expand later via new folders.
- Use synthetic events for PPE pricing where possible.
- Keep `input_schema.json` and `dataset_schema.json` aligned with implementation.
