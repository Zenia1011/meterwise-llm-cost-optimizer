# Pricing Sources — Audit

**Audit date:** 2026-12-16  
**Status:** Partially verified snapshot only. Do not present estimates as provider quotes. Prices are USD per 1 million tokens unless stated otherwise. Recheck model availability, exact API IDs, plan eligibility and provider pricing before purchasing.

## OpenAI — GPT-5.6

Official source: https://developers.openai.com/api/docs/pricing

Rates transcribed from the OpenAI pricing page supplied for this audit:

| Model | Standard input | Standard output | Cached input | 30-minute cache write | 12-hour cache write |
|---|---:|---:|---:|---:|---:|
| GPT-5.6 Sol | $5.00 | $30.00 | $0.50 | $6.25 | $12.50 |
| GPT-5.6 Terra | $2.00 | $12.00 | $0.20 | $2.50 | $5.00 |
| GPT-5.6 Luna | $0.20 | $1.20 | $0.02 | $0.25 | $0.50 |

The code stores the 30-minute cache-write rate because the current `Model` type has only one cache-write field. The 12-hour rate is documented here but not represented separately. The calculator currently charges standard uncached text input/output only. It does not apply cached-input, cache-write, batch/flex, Fast/Ultrafast, background, regional, FedRAMP, Private Inference, multimodal, audio, image, tool or hosted-container pricing.

The supplied page also lists newer GPT-6-series models. They are not added to the catalogue in this update.

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing

The current price entries used in `src/data.ts` are:
- Claude Sonnet 5.5 reference rate: input $2.00, output $10.00 per MTok.
- Claude Haiku 4.5 reference rate: input $1.00, output $5.00 per MTok.

**Important ID mismatch:** the catalogue's Sonnet entry is still named/identified as `claude-sonnet-5`, while the rate reference is Sonnet 5.5. The exact API model ID and any prompt-length/cache TTL conditions must be verified before this entry is described as production-ready. The current calculator does not apply cached-token rates.

## Google Gemini

Official pricing: https://ai.google.dev/gemini-api/docs/pricing

The catalogue's Gemini model IDs and rates have not been fully reconciled to the current official pricing table. In particular, Gemini 3.6 Flash has time-limited introductory pricing and a scheduled price change; the model page also warns that new/inactive projects can be blocked from using it. Do not rely on these Google entries for a purchasing decision until exact model IDs, effective dates, context bands and paid-tier rates are verified. See the provider's [Gemini 3.6 Flash model page](https://docs.cloud.google.com/gemini/platform/models/gemini/3-6-flash?hl=en).

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing

Mistral is not currently represented in `src/data.ts`. Verify exact current SKUs and published input/output/cache rates before adding it.

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing  
Official changelog: https://api-docs.deepseek.com/updates/

DeepSeek is not currently represented in `src/data.ts`. Pricing can vary by peak/off-peak time and cache hit/miss status. The current calculator schema cannot represent those dimensions, so do not add a blended rate without clearly documenting that simplification.

## Groq

Official supported models: https://console.groq.com/docs/models  
Official GPT-OSS 120B model page: https://console.groq.com/docs/model/openai/gpt-oss-120b  
Official deprecations: https://console.groq.com/docs/deprecations

The catalogue currently uses the Groq GPT-OSS 120B reference rates of input $0.33, cached input $0.17 and output $0.71 per MTok. Confirm current plan eligibility and rate card before relying on them; Groq pricing and availability can change.

## Calculator scope and remaining gaps

1. The calculator computes standard input/output token costs only. It does not calculate caching, batch, routing, committed-use or provider-specific discounts.
2. `cacheRead` and `cacheWrite` are reference fields and are not applied by the current cost formula.
3. The schema needs distinct fields for cache-write TTLs, context-length bands, peak/off-peak windows, batch/flex, speed tiers, modality and region before those can be estimated.
4. The Sonnet 5.5 rate / `claude-sonnet-5` ID mismatch must be resolved.
5. Reconcile Google model prices and effective dates; validate all non-OpenAI SKUs against official provider docs.
6. Mistral and DeepSeek are not in the current catalogue, despite being discussed in the broader provider research.
7. Keep the UI's illustrative-estimate disclaimer until the full catalogue and calculation logic are validated.

**Scope note:** Updating a few provider rates does not mean the multi-provider catalogue is complete or fully verified.
