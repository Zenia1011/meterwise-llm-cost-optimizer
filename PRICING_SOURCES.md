# Pricing sources

**Verification status: NOT VERIFIED FOR SUBMISSION.** `src/data.ts` contains illustrative starter rates, not a certified live price snapshot. Before submission, open each official page, record exact model SKU, input/output/cache rates, batch terms, currency/region, context window and checked date. Update the catalogue and tests together. Never present the current seed values as authoritative.

## Official provider pages to verify
- OpenAI — https://openai.com/api/pricing/ — checked: TODO
- Anthropic — https://www.anthropic.com/pricing — checked: TODO
- Google Gemini API — https://ai.google.dev/gemini-api/docs/pricing — checked: TODO
- Mistral — https://mistral.ai/technology/#pricing — checked: TODO
- DeepSeek — https://api-docs.deepseek.com/quick_start/pricing — checked: TODO
- Groq hosted open-weight models — https://groq.com/pricing/ — checked: TODO

## Required per-model record
For every model in the engine, add a bullet in this format:
- `<exact model ID>`: input `$X` / output `$Y` per 1M tokens; cache write `$X` / cache read `$Y`; batch terms — `<official URL>` — checked `YYYY-MM-DD`.

Record provider-specific eligibility and cache semantics. Do not assume cache discounts or batch support are interchangeable across providers.
