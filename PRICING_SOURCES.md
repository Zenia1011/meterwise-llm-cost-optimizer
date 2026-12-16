# Pricing Sources — Audit

**Audit date:** 2026-12-16  
**Status: The current calculator catalogue is NOT safe to present as current pricing.** This audit checks the model IDs and rates currently listed in `src/data.ts` against provider documentation available on the audit date. Prices are USD per 1 million tokens unless stated otherwise. Provider pricing can change; recheck before a real purchasing decision.

## Executive finding

The current `src/data.ts` catalogue contains legacy model names and starter rates. Several entries are deprecated, retired, aliases, or no longer match the provider's current rate card. Do not describe the current estimates as verified live prices.

## Provider-by-provider audit

### OpenAI

Official source: https://developers.openai.com/api/docs/pricing  
Model announcement/reference: https://openai.com/index/introducing-gpt-4-1/

- Current catalogue entries: `gpt-4.1`, `gpt-4.1-mini`, `gpt-4.1-nano`.
- The current official pricing page marks GPT-4.1 and GPT-4.1 mini as deprecated. The listed standard rates on the current page are GPT-4.1: input $3.50, output $14.00, cached input $0.875; GPT-4.1 mini: input $0.70, output $2.80, cached input $0.175.
- GPT-4.1 nano is shown as shut down in its model documentation. Do not keep it as an available live option.
- The original GPT-4.1 launch rates ($2/$8, $0.40/$1.60, $0.10/$0.40) are historical and do not match the current pricing page.

**Action:** Replace or remove these legacy entries. Select currently available model IDs from the official pricing page and record the exact SKU and pricing mode before adding them.

### Anthropic

Official pricing: https://claude.com/platform/api  
Detailed pricing documentation: https://platform.claude.com/docs/en/about-claude/pricing

- Current catalogue entries use generic names `claude-sonnet`, `claude-haiku`, and a duplicate `claude-small` entry. These are not exact API model IDs.
- The current platform pricing page lists Claude Sonnet 5.5 at input $2, output $10, cache read $0.10 and cache write $2.50 per MTok (5-minute cache).
- It lists Claude Haiku 5.5 at input $0.10 and output $0.50 per MTok for prompts up to 100K tokens; for prompts over 100K, input is $0.50 and output $2.50. Cache read/write rates also vary by prompt length.
- These current model prices do not match the starter values in `src/data.ts`.

**Action:** Use exact current model IDs, distinguish prompt-length bands and cache TTL/write rates, and do not treat cache read/write as one generic discount.

### Google Gemini

Official pricing: https://ai.google.dev/gemini-api/docs/pricing

- Current catalogue entries use generic names `gemini-pro`, `gemini-flash`, and `gemini-flash-lite`, rather than exact model IDs.
- This audit did not retrieve a sufficiently clear current official rate table for the exact models represented by these generic labels. Their prices are therefore **not verified in this document**.
- Do not carry the starter rates ($1.25/$10, $0.10/$0.40, $0.075/$0.30) forward as current without matching them to an exact currently available model and its pricing tier.

**Action:** Open the official pricing page, select exact current model IDs and paid/free tier, and record text input, output, cached input, batch pricing, context-length bands and any modality-specific rates.

### Mistral

Official pricing: https://docs.mistral.ai/inference/pricing

- Current catalogue entries `mistral-large`, `mistral-small`, and `ministral` are generic labels and do not identify exact current SKUs.
- The current official pricing table lists Mistral Large 4 at input $0.70, cached input $0.07, output $2.10; Mistral Small 4 at input $0.15, output $0.60; and Ministral 3 variants: 14B at $0.20/$0.20, 8B at $0.15/$0.15, and 3B at $0.10/$0.10 (input/output).
- The starter catalogue's Mistral Large ($2/$6) and Mistral Small ($0.10/$0.30) values do not match these current listed SKUs.
- The official table does not show cached-input pricing for every model. Do not invent cache-write or cache-read prices.

**Action:** Choose exact Mistral SKUs and reflect only the cache and batch fields actually published for each one.

### DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing  
Official changelog: https://api-docs.deepseek.com/updates/

- The catalogue's `deepseek-chat` and `deepseek-reasoner` aliases were discontinued on 2026-07-24. They should not be represented as current model IDs.
- The current API documentation uses `deepseek-flash` and `deepseek-v4-pro`. The changelog dated 2026-12-14 says `deepseek-flash` now serves DeepSeek-V4.1-Flash-1214.
- Current documented per-MTok rates:
  - `deepseek-flash`: off-peak input cache miss $0.15, cache hit $0.003, output $0.60; peak input cache miss $0.30, cache hit $0.006, output $1.20.
  - `deepseek-v4-pro`: off-peak input cache miss $0.66, cache hit $0.022, output $1.98; peak input cache miss $1.32, cache hit $0.044, output $3.96.
- Off-peak is half of peak. Peak is 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday, excluding Chinese public holidays; other times are off-peak.
- These rates do not match the old starter entries. DeepSeek documents automatic prefix cache hit/miss pricing, not the generic cache-write fields used in the starter schema.

**Action:** Replace the old aliases, and update the calculator schema to model time-dependent peak/off-peak rates and cache hit/miss separately.

### Groq

Official supported models: https://console.groq.com/docs/models  
Official deprecations: https://console.groq.com/docs/deprecations

- The catalogue's `llama-3.3-70b-versatile` and `llama-3.1-8b-instant` entries were shut down for free/developer-tier usage on 2026-08-16. The official deprecation page recommends migrating to `openai/gpt-oss-120b` or `qwen/qwen3.6-27b` for the former, and `openai/gpt-oss-20b` for the latter.
- The current Groq supported-models page lists GPT-OSS 120B at input $0.15 and output $0.60 per MTok, and GPT-OSS 20B at input $0.075 and output $0.30 per MTok. The Llama entries are marked Enterprise / Contact Sales, not the old public per-token prices.
- The starter Llama prices should not be shown as current generally available developer-tier pricing.

**Action:** Remove the retired Llama developer-tier entries and only add currently supported Groq model IDs with their current plan-specific prices.

## Required catalogue changes before calling the calculator verified

1. Replace generic labels with exact API model IDs and verify each is currently available for the intended account/plan.
2. Remove retired or shut-down IDs and update any affected tests and recommendation logic.
3. Store input, output and cached-input rates separately. Add cache-write TTL, batch, peak/off-peak, context-window and modality dimensions only where the provider publishes them.
4. Keep all rates in a consistent unit (USD per 1M tokens) and state whether they are standard, batch, regional, enterprise, or plan-specific.
5. Add a `checkedAt` date and official source URL per exact SKU. Recheck on a defined cadence.
6. Until the catalogue and calculation logic are updated, label displayed costs **illustrative estimates** and not verified provider quotes.

## Source references checked on 2026-12-16

- OpenAI pricing and model documentation: https://developers.openai.com/api/docs/pricing and https://developers.openai.com/api/docs/models/gpt-4.1-nano
- Anthropic platform pricing: https://claude.com/platform/api
- Google Gemini API pricing: https://ai.google.dev/gemini-api/docs/pricing
- Mistral API pricing: https://docs.mistral.ai/inference/pricing
- DeepSeek models, pricing and updates: https://api-docs.deepseek.com/quick_start/pricing and https://api-docs.deepseek.com/updates/
- Groq supported models and deprecations: https://console.groq.com/docs/models and https://console.groq.com/docs/deprecations

**Scope note:** This file is a pricing-source audit, not a claim that the application catalogue has already been migrated. The code and tests must be updated separately before the product can claim current pricing coverage.
