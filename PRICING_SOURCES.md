# Pricing Sources — Audit

**Audit date:** 2026-12-16  
**Status:** Partially verified snapshot only. Prices are USD per 1 million text tokens unless stated otherwise. Recheck model availability, exact API IDs, plan eligibility and provider pricing before purchasing.

## OpenAI — GPT-5.6

Official source: https://developers.openai.com/api/docs/pricing

| Model/API ID | Standard input | Standard output | Cached input | 30-minute cache write |
|---|---:|---:|---:|---:|
| GPT-5.6 Sol / `gpt-5.6-sol` | $2.50 | $15.00 | $0.25 | $3.125 |
| GPT-5.6 Terra / `gpt-5.6-terra` | $1.00 | $6.00 | $0.10 | $1.25 |
| GPT-5.6 Luna / `gpt-5.6-luna` | $0.10 | $0.60 | $0.01 | $0.125 |

The code stores the 30-minute cache-write rate only. The calculator currently charges standard uncached text input/output for OpenAI. Rates above are the standard short-context prices from the official pricing table; long-context, Fast/Ultrafast, Batch/Flex and other execution modes have separate rates. It does not apply cached-input, cache-write, batch/flex, speed, background, regional, multimodal, tool or hosted-container pricing.

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing

| Model/API ID | Input | Output | Cache read/hit | 5-minute cache write |
|---|---:|---:|---:|---:|
| Claude Opus 5.5 / `claude-opus-5-5` | $4.00 | $20.00 | $0.20 | $5.00 |
| Claude Sonnet 5.5 / `claude-sonnet-5-5` | $2.00 | $10.00 | $0.10 | $2.50 |
| Claude Haiku 5.5 / `claude-haiku-5-5` | $0.10* | $0.50* | $0.01* | $0.125* |

Claude Haiku 5.5 prices shown with * apply to prompts up to 100K tokens; larger prompts have materially higher rates. Opus 5.5 and Sonnet 5.5 are $4/$20 and $2/$10 respectively. The calculator does not model prompt-length-dependent Haiku pricing, cache write/read, or tool-use token overhead. The provider overview labels Haiku 5.5 pricing as starting at $0.10/$0.50 per MTok; confirm the exact prompt-length band in the live pricing table before using long-context estimates. Anthropic's cache pricing depends on write TTL and cache-hit conditions; the calculator does not apply it.

## Google Gemini

Official pricing: https://ai.google.dev/gemini-api/docs/pricing

The catalogue contains Gemini 3.6 Flash, Gemini 3.5 Flash, Gemini 3.5 Flash-Lite and Gemini 3.1 Flash-Lite. The values below are the standard paid Gemini Developer API text-token rates, not Vertex AI rates or discounted Batch/Flex rates. The calculator does not model region uplifts, >200K input bands, Batch/Flex rates, audio/image/video tokens, Google Search/Maps grounding or context-cache storage fees. Verify current project eligibility before purchasing.

| Model/API ID | Input | Output | Cached input |
|---|---:|---:|---:|
| Gemini 3.6 Flash / `gemini-3.6-flash` | $1.50 | $7.50 | $0.15 |
| Gemini 3.5 Flash / `gemini-3.5-flash` | $1.50 | $9.00 | $0.15 |
| Gemini 3.5 Flash-Lite / `gemini-3.5-flash-lite` | $0.30 | $2.50 | $0.03 |
| Gemini 3.1 Flash-Lite / `gemini-3.1-flash-lite` | $0.25 | $1.50 | $0.025 |

Source: [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [Gemini API model list](https://ai.google.dev/gemini-api/docs/models). Gemini 3.6 Flash standard paid rates are $1.50/$7.50; $0.75/$3.75 are the separately priced Batch/Flex rates. Context caching also has a separate $1.00 per 1M tokens per hour storage fee, which is not included in the calculator.

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing  
Official model catalogue/API identifiers: https://docs.mistral.ai/models and https://docs.mistral.ai/inference/model-lifecycle

| Model/API ID | Input | Cached input | Output |
|---|---:|---:|---:|
| Mistral Large 4 / `mistral-large-4-0` | $0.70 | $0.07 | $2.10 |
| Mistral Small 4 / `mistral-small-4-0-26-03` | $0.15 | $0.015 | $0.60 |
| Ministral 3 3B / `ministral-3b-2512` | $0.10 | $0.01 | $0.10 |

Mistral lists the rates per million tokens. The model catalogue uses fixed identifiers where documented; confirm account access and lifecycle before deployment. Cached input rates are reference-only in the current calculator.

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing  
Official changelog: https://api-docs.deepseek.com/updates/

The catalogue includes `deepseek-flash` (currently served by DeepSeek-V4.1-Flash-1214 as of the 2026-12-14 provider update) and `deepseek-v4-pro` (DeepSeek-V4-Pro-0813) using off-peak cache-miss rates. The API identifiers remain `deepseek-flash` and `deepseek-v4-pro`; version labels are explanatory and do not replace the API IDs. Off-peak cache-hit input is $0.003 and $0.022 respectively. The calculator uses the user-supplied observed cache-hit rate and assumes all traffic is off-peak; peak rates double on weekdays during 01:00–04:00 and 06:00–10:00 UTC, excluding Chinese public holidays. The time-of-day premium is not modelled.

## Groq — hosted open-weight models

Official supported models: https://console.groq.com/docs/models  
Official GPT-OSS 120B model page: https://console.groq.com/docs/model/openai/gpt-oss-120b
Official GPT-OSS 20B model page: https://console.groq.com/docs/model/openai/gpt-oss-20b

The catalogue uses GPT-OSS 120B via Groq at input $0.33 and output $0.71 per MTok, and GPT-OSS 20B at input $0.17 and output $0.36. Groq documents a 50% discount on successfully cached input tokens; the calculator models that as a 50% discount (effective cached rates $0.165 and $0.085 respectively), not as separately published fixed cached-input list prices. Both support Batch API and prompt caching. Confirm current plan eligibility and rate card before relying on the snapshot. Groq is the hosted inference provider; GPT-OSS is the model family.

## Batch discounts and commitment scenario

- Anthropic Message Batches: the official batch documentation describes a 50% discount for supported Claude model input and output tokens. The calculator applies this only to the user-entered batch-eligible traffic share and only to the listed Claude catalogue entries. Check model support and current batch terms before use: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- Groq Batch API: the official documentation describes 50% lower pricing for supported models, including `openai/gpt-oss-120b`; batch discounts do not stack with prompt caching. The calculator applies the 50% batch rate to the declared eligible share for the listed GPT-OSS models: https://console.groq.com/docs/batch
- Groq prompt caching: the official documentation says supported GPT-OSS models receive a 50% discount on successfully cached input tokens, with no additional cache fee. The calculator applies provider-specific cache discounts only when the user enters an observed cache-hit rate, to the repeated-prefix share and only to non-batch traffic: https://console.groq.com/docs/prompt-caching
- Committed capacity: the calculator applies a flat **20% illustrative discount** to spend remaining after model selection and batch processing, as the assignment's stated scenario assumption. This is not a provider-published universal discount, quote, or guarantee of eligibility.

## Calculator scope and remaining gaps

1. Current cost formula uses standard input and output prices only.
2. Cache savings are modelled for Groq GPT-OSS 20B/120B and DeepSeek using a user-supplied observed cache-hit rate. Other provider cache write/read semantics are not modelled. Repeated-prefix share alone is not enough to infer cache hits.
3. Batch savings are calculated only for explicitly supported catalogue models and declared eligible traffic. Routing applies only to the share users explicitly mark as quality-validated for the cheapest tier-1 candidate; it assumes no fallback for that share. The 20% commitment scenario is an explicit assignment assumption, not a live quote.
4. Google model IDs, price effective dates and context bands need a full audit.
5. DeepSeek peak-hour surcharges are not modelled; the calculator assumes off-peak rates.
6. Quality tiers are provisional heuristics, not proof of model equivalence.
7. Price changes, contract rates, region, modality, tools and taxes can change actual bills.

**Scope note:** The catalogue now includes six providers: OpenAI, Anthropic, Google, Mistral, Groq and DeepSeek. DeepSeek estimates use off-peak rates; peak-hour surcharges are not modelled.
