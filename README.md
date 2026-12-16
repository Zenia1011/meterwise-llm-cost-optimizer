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
- Plain-English draft parser that runs locally; it is not an LLM integration.
- Zod validation for shared workload payloads.
- Automated unit tests, TypeScript checks and production build.

## Important limitations
- Prices are dated standard text-token list rates checked on 2026-12-16, not a live provider quote or a full invoice estimate. Context-length bands, cached tokens, batch/priority processing, region, modalities, tools and contract terms are not fully modelled.
- The recommendation tier is a provisional heuristic, not evidence that models are quality-equivalent. Run task-specific evaluations before switching.
- The calculator estimates model selection only. It does not claim savings from caching, batch processing, routing or committed-use discounts.
- The free-text intake is deterministic local parsing, not an LLM call.
- Workloads are stored in browser localStorage. The share URL encodes workload data in the URL; it is not server-side report storage.
- Email save is demo-only. No email is transmitted or persisted.
- There is no backend, authentication, live provider billing integration, server-side lead capture, or dynamic price refresh.

## Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Run `npm run dev`.
4. Run checks: `npm test`, `npm run typecheck`, `npm run build`.

## Deployment
The frontend is deployed as a static Vite app on Vercel. Build command: `npm run build`; output directory: `dist`. No secret environment variables are required for the current demo. Never put provider API keys in Vite client-side variables.

## Architecture and product decisions
See [ARCHITECTURE.md](ARCHITECTURE.md), [PRICING_SOURCES.md](PRICING_SOURCES.md), [MODEL_TIERS.md](MODEL_TIERS.md), [PROMPTS.md](PROMPTS.md), [TESTS.md](TESTS.md), and [BUILD_LOG.md](BUILD_LOG.md).

## Submission integrity
Customer interviews, personal retrospective, actual hours worked and day-by-day progress must be completed by the author using genuine evidence. Do not invent quotes, hours, experiments or customer outcomes. Compare the repository with the original assignment brief before submission.
