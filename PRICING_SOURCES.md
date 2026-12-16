# Pricing Sources — Audit

**Audit date:** 2026-12-16  
**Status:** The catalogue is a simplified, partially verified snapshot. Do not present estimates as provider quotes. Prices are USD per 1 million tokens unless stated otherwise. Provider prices, model availability, plan eligibility and pricing dimensions can change; recheck before a purchasing decision.

## OpenAI — GPT-5.6 entries updated

Official source: https://developers.openai.com/api/docs/pricing

The GPT-5.6 rates below were supplied from the OpenAI pricing page and transcribed into `src/data.ts`:

| Model | Standard input | Standard output | Cached input | 30-minute cache write | 12-hour cache write |
|---|---:|---:|---:|---:|---:|
| GPT-5.6 Sol | $5.00 | $30.00 | $0.50 | $6.25 | $12.50 |
| GPT-5.6 Terra | $2.00 | $12.00 | $0.20 | $2.50 | $5.00 |
| GPT-5.6 Luna | $0.20 | $1.20 | $0.02 | $0.25 | $0.50 |

**Implementation limitation:** The current `Model` type has only one cache-write field. It stores the 30-minute write rate; the 12-hour write rate is documented here but cannot be represented independently. The current calculator estimates standard uncached text input/output only. It does not apply cached-input, cache-write, batch/flex, Fast/Ultrafast, background-request, regional-processing, FedRAMP, Private Inference, multimodal, audio, image, tool or hosted-container pricing.

The supplied pricing page also lists newer GPT-6-series models, including GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra and GPT-6 Luna. They have not been added to the catalogue in this change. Deprecated model rows should not be treated as recommended current options.

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing

The catalogue currently includes `claude-sonnet-5` and `claude-haiku-4-5`. The Sonnet entry's exact current model ID and rates have not been revalidated in this update. Do not treat these entries as verified current pricing until the exact SKU, prompt-length band, cache-read rate and cache-write TTL are checked against the official page.

## Google Gemini

Official pricing: https://ai.google.dev/gemini-api/docs/pricing

The catalogue currently includes Gemini Flash and Flash-Lite labels. Exact current model IDs, context-length bands, paid/free tier, cached-input rates and batch pricing have not been revalidated in this update. Do not treat these entries as verified current pricing.

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing

Mistral is not currently represented in `src/data.ts`. The official pricing page must be checked for exact current SKUs and applicable input/output/cache rates before adding models.

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing  
Official changelog: https://api-docs.deepseek.com/updates/

DeepSeek is not currently represented in `src/data.ts`. Its pricing may vary by peak/off-peak time and cache hit/miss status. The current calculator schema cannot represent those dimensions; do not add a single blended rate without explicitly documenting the simplification.

## Groq

Official supported models: https://console.groq.com/docs/models  
Official deprecations: https://console.groq.com/docs/deprecations

The catalogue includes `openai/gpt-oss-120b` with a previously recorded $0.15 input / $0.60 output rate. This entry must be rechecked against the current official Groq model page before being described as current. Groq rates and availability can be plan-specific and may change.

## Calculator scope and required follow-up

1. The calculator currently computes standard input/output token costs. It does not calculate caching, batch, routing, committed-use or provider-specific discounts.
2. `cacheRead` and `cacheWrite` are stored in the model data but are not applied by the current cost formula.
3. The schema needs separate fields for cache-write TTLs, context-length bands, peak/off-peak windows, batch/flex, speed tiers, modality and region before those can be estimated accurately.
4. Add a checked-at date and exact official source URL for every exact SKU.
5. Verify all non-OpenAI catalogue entries against current official provider documentation before calling the whole catalogue current.
6. Keep the UI's illustrative-estimate disclaimer until the catalogue and calculation logic are fully validated.

**Scope note:** This file records the OpenAI GPT-5.6 correction and the remaining validation gaps. Updating the three OpenAI rates does not mean the full multi-provider catalogue is verified.
