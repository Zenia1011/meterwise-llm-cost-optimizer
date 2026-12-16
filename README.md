# Meterwise — LLM Cost Optimizer

Meterwise is a React + TypeScript prototype that estimates monthly text-token API spend across multiple LLM workloads and compares standard list prices across selected providers.

## Live demo and source
- **Production demo:** https://meterwise-llm-cost-optimizer.vercel.app/
- **GitHub:** https://github.com/Zenia1011/meterwise-llm-cost-optimizer

## What works
- Multiple workload lines with provider, model, request volume and average input/output tokens.
- Deterministic monthly token-cost calculation and price-based alternatives.
- Provisional quality-tier filter (heuristic only; not benchmark validated).
- Local browser persistence and URL-encoded share payloads.
- Plain-English intake calls a rate-limited Vercel serverless endpoint for strict structured extraction when server secrets are configured; local parser fallback remains available.
- Zod validation for shared workload payloads.
- Automated unit tests, TypeScript checks and production build.

## Important limitations
- Prices are dated standard text-token list rates checked on 2026-12-16, not a live provider quote or a full invoice estimate. Context-length bands, cached tokens, batch/priority processing, region, modalities, tools and contract terms are not fully modelled.
- The recommendation tier is a provisional heuristic, not evidence that models are quality-equivalent. Run task-specific evaluations before switching.
- The calculator estimates model selection only. It does not claim savings from caching, batch processing, routing or committed-use discounts.
- AI intake requires the Vercel environment variables below and fails closed to local/manual input if unavailable.
- Workloads are stored in browser localStorage. The share URL encodes workload data in the URL; it is not server-side report storage.
- Email save is demo-only. No email is transmitted or persisted.
- Lead capture and confirmation email have serverless endpoints and a Supabase schema, but are not active until external services and credentials are configured. Authentication, dynamic Open Graph cards, live provider billing integration and dynamic price refresh remain unimplemented. Share links store only workload/model/volume data in Supabase; the public URL is a bearer link.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Run `npm run dev`.
4. Run checks: `npm test`, `npm run typecheck`, `npm run build`.

## Deployment
The frontend is deployed as a static Vite app on Vercel. Build command: `npm run build`; output directory: `dist`. Configure these server-side Vercel environment variables to enable AI intake: `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. Lead storage/email requires `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, and a verified `RESEND_FROM_EMAIL`. Run `supabase/meterwise_leads.sql` and `supabase/meterwise_reports.sql` in Supabase before enabling lead capture and share links. The service-role key must remain server-side. The endpoint uses a 10-call/IP/day and 100-call/global/day cap, 4,000-character input limit, 700-token output limit and 12-second timeout. Without these variables, intake falls back to the local parser. Never put provider API keys in Vite client-side variables.

## Architecture and product decisions

Five explicit trade-offs:
1. **Static frontend before backend:** ship a deployable prototype quickly; accept that lead capture, server-side reports and real LLM intake remain incomplete.
2. **Deterministic calculator:** keep pricing arithmetic explainable and testable; do not let an LLM invent costs or savings.
3. **Manual/local intake fallback:** avoid exposing an API key or creating unbounded spend; this does not satisfy the required live LLM intake yet.
4. **Conservative savings:** only model-selection savings are calculated. Caching, batch, routing and commitments remain zero until provider terms and input data are represented accurately.
5. **Provisional quality tiers:** provide a useful shortlist while clearly labelling it unvalidated; do not claim benchmark equivalence.

See [ARCHITECTURE.md](ARCHITECTURE.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PROMPTS.md](PROMPTS.md), [TESTS.md](TESTS.md), and [BUILD_LOG.md](BUILD_LOG.md).

## Submission integrity
Customer interviews, personal retrospective, actual hours worked and day-by-day progress must be completed by the author using genuine evidence. Do not invent quotes, hours, experiments or customer outcomes. Compare the repository with the original assignment brief before submission.
