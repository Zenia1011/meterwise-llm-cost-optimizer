# Meterwise — LLM Cost Optimizer

Meterwise is a React + TypeScript prototype for engineers and founders who want to understand their LLM API spend. It captures multiple workload lines and estimates the impact of model selection, prompt caching, batch processing, routing and a hypothetical committed-capacity discount.

> **Important prototype disclosure:** this repository is a starter implementation, not a production-ready or fully compliant submission. Catalogue prices and quality tiers are illustrative starting assumptions and must be verified against official sources. AI extraction, persistent backend lead storage, transactional email, dynamic Open Graph images, IP rate limiting and a hosted deployment are not wired up yet. Do not collect real customer emails or rely on the estimates for purchasing decisions until those pieces are implemented and reviewed.

## Screenshots and demo
- Add at least three genuine screenshots to `docs/screenshots/` before submission.
- Add a real deployed demo video URL here after recording it: **TODO — record and insert your own demo**.
- Deployed URL: **TODO — deploy and insert public URL**.

## Quick start
1. Install Node.js 20+.
2. `npm install`
3. `npm run dev`
4. Open the local URL printed by Vite.
5. Run `npm test`, `npm run typecheck`, and `npm run build`.

## Deploy
Deploy the Vite project to Vercel, Netlify or Cloudflare Pages with build command `npm run build` and output directory `dist`. No environment variables are required for this local-only prototype. A production version will require server-side `LLM_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`/server secret, `RESEND_API_KEY`, and a server-side daily spend cap; never expose secrets in Vite client variables.

## Decisions
1. React + TypeScript + Vite: fast iteration and typed domain logic without a server framework overhead for the local prototype.
2. Deterministic cost engine: arithmetic and recommendation selection stay in code; an LLM should only structure free-text input.
3. Browser localStorage: makes the form persist across reloads without pretending a database is configured.
4. Explicit assumptions: batch discount and routing split are labeled assumptions rather than presented as guaranteed provider terms.
5. No fabricated customer evidence: customer interviews, production pricing verification, screenshots and deployment details remain clearly marked as work the author must complete.

## Known limitations / next steps
See `BUILD_LOG.md` and `ARCHITECTURE.md`. The share URL is a prototype payload encoded in the URL, not a server-persisted report. The plain-English parser is deterministic and intentionally not described as an LLM feature.
