# Meterwise — LLM Cost Optimizer

Meterwise is a React + TypeScript prototype that estimates monthly text-token API spend across multiple LLM workloads and compares standard list prices across six selected providers.

## Live demo and source
- **Production demo:** https://meterwise-llm-cost-optimizer.vercel.app/
- **GitHub:** https://github.com/Zenia1011/meterwise-llm-cost-optimizer

## What works
- Multiple workload lines with provider, model, request volume and average input/output tokens.
- Deterministic monthly token-cost calculation and price-based alternatives.
- Provisional quality-tier filter (heuristic only; not benchmark validated).
- Local browser persistence plus Supabase-backed share links when configured; shared records whitelist workload fields only.
- Plain-English intake calls a rate-limited Vercel serverless endpoint for strict structured extraction when OpenAI and Upstash secrets are configured; manual/local fallback remains available.
- Zod validation for shared workload payloads.
- 36 automated tests across the cost engine (including task-specific tier filtering), input schemas and serverless API validation, plus TypeScript checks and production build.

## Important limitations
- Prices are dated standard text-token list rates checked on 2026-12-16, not a live provider quote or a full invoice estimate. Context-length bands, non-catalogue cache writes/hits, region, modalities, tools and contract terms are not fully modelled. Batch discounts are applied only to supported Claude/Groq catalogue models and the declared eligible traffic share.
- The recommendation tier is a provisional heuristic, not evidence that models are quality-equivalent. Run task-specific evaluations before switching.
- The calculator estimates task-tier model selection, documented batch discounts for supported Claude/Groq models, and a clearly labelled 20% committed-capacity scenario applied sequentially. Prompt caching is calculated for Groq GPT-OSS 20B/120B and DeepSeek using an observed cache-hit rate supplied by the user; other providers' cache-write semantics remain unmodelled. DeepSeek prices assume off-peak traffic; peak-hour surcharges are not modelled. Routing savings apply only to a user-entered traffic share explicitly marked as quality-validated for the cheapest task-tier model; no split is guessed.
- AI intake requires the Vercel environment variables below and fails closed to local/manual input if unavailable.
- Editable workloads are stored in browser localStorage. When Supabase is configured, share links store approved workload/model/volume fields server-side; anyone with the bearer link can view them.
- Lead submission stores the email, optional company, role, spend band and report URL in a private Supabase table, then sends a confirmation via Resend when configured. Without the required secrets it returns an explicit unavailable message and does not claim success.
- Lead capture and confirmation email have serverless endpoints and a Supabase schema, but are not active until external services and credentials are configured. Authentication, dynamic Open Graph cards, live provider billing integration and dynamic price refresh remain unimplemented. Share links store only workload/model/volume data in Supabase; the public URL is a bearer link.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Run `npm run dev`.
4. Run checks: `npm test`, `npm run typecheck`, `npm run build`.

## Deployment
The frontend is deployed as a static Vite app on Vercel. Build command: `npm run build`; output directory: `dist`. Configure these server-side Vercel environment variables to enable AI intake: `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Share links and lead storage require `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for rate limiting, plus `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Lead email additionally requires `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. Run `supabase/meterwise_leads.sql` and `supabase/meterwise_reports.sql` in Supabase before enabling lead capture and share links. The service-role key must remain server-side. AI intake uses a 10-call/IP/day and 100-call/global/day cap, 4,000-character input limit, 700-token output limit and 12-second timeout. Report creation is limited to 20/IP/day; lead submissions to 5/IP/day. IP addresses are SHA-256 hashed before being used in Redis keys. Without these variables, intake falls back to the local parser. Never put provider API keys in Vite client-side variables.

## Architecture and product decisions

Five explicit trade-offs:
1. **Serverless backend:** keep the frontend static while isolating LLM extraction, report persistence and lead capture in Vercel functions; external credentials and database setup remain deployment prerequisites.
2. **Deterministic calculator:** keep pricing arithmetic explainable and testable; do not let an LLM invent costs or savings.
3. **Manual/local intake fallback:** preserve usability if the LLM provider or rate limiter is unavailable; only configured deployments use server-side structured extraction.
4. **Sequential savings:** model selection is calculated first, verified batch discounts apply only to the declared eligible share, measured Groq/DeepSeek cache hits apply only to repeated-prefix tokens outside batch traffic, and routing applies only to the user-declared quality-validated share. The assignment's hypothetical 20% commitment assumption applies last.
5. **Provisional quality tiers:** provide a useful shortlist while clearly labelling it unvalidated; do not claim benchmark equivalence.

See [ARCHITECTURE.md](ARCHITECTURE.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PROMPTS.md](PROMPTS.md), [TESTS.md](TESTS.md), and [BUILD_LOG.md](BUILD_LOG.md).

## Submission integrity
Customer interviews, personal retrospective, actual hours worked and day-by-day progress must be completed by the author using genuine evidence. Do not invent quotes, hours, experiments or customer outcomes. Compare the repository with the original assignment brief before submission.

## Evidence still required before submission
- Add at least three genuine product screenshots and a short demo video to this README.
- Complete all six build-log days with actual dates, hours and work; repository history must independently reflect the assignment's required distinct commit days.
- Complete the five retrospective answers from your own experience.
- Conduct and document three genuine 10–15 minute interviews with LLM API spenders, including permissioned verbatim quotes.
- Finish pricing/API-ID reconciliation and benchmark-backed task tiers. Current tiers are explicitly provisional.
- Run a deployed smoke test after configuring OpenAI, Upstash, Supabase and Resend. CI alone does not verify those external integrations.