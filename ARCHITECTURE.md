# Architecture

## System diagram
```mermaid
flowchart TD
 U[Visitor] --> UI[React + TypeScript UI]
 UI --> LS[localStorage drafts]
 UI --> CE[Deterministic cost engine]
 CE --> REC[Task-tier model selection]
 REC --> BAT[Verified batch discount on eligible share]
 BAT --> COM[Illustrative 20 percent commitment scenario]
 COM --> R[Results, contribution chart and spend alerts]
 UI --> IN[POST api/intake]
 IN --> RL[Upstash Redis rate limits]
 IN --> LLM[OpenAI structured extraction]
 UI --> REPORTS[POST and GET api/reports]
 REPORTS --> DB[(Supabase reports)]
 UI --> LEADS[POST api/leads]
 LEADS --> DB2[(Supabase leads)]
 LEADS --> MAIL[Resend confirmation email]
```

## Data flow
The React client stores draft workloads in localStorage, validates public report payloads with Zod before calculating costs, and loads share links through `GET /api/reports?id=...`. The API returns only the report UUID, creation time and sanitized workload fields; the client validates the response before displaying it. Cost arithmetic and recommendations are deterministic; no model is asked to estimate prices or savings. The engine first selects the lowest-priced candidate in the provisional task tier, applies a documented 50% batch discount only to the declared eligible share for supported Claude/Groq models, then applies provider-specific cache-hit discounts for Groq GPT-OSS, DeepSeek and supported Mistral models only to observed cache hits on repeated-prefix tokens outside batch traffic, then applies quality-validated routing to the explicitly declared share, and finally applies the assignment's hypothetical flat 20% commitment discount to the remaining spend. This order prevents double counting. OpenAI, Anthropic and Gemini cache write/storage semantics remain unmodelled. Routing uses only a user-entered quality-validated traffic share and a provisional task-tier economy candidate.

The optional Vercel serverless endpoint accepts at most 4,000 characters, applies a per-IP and global daily request limit through Upstash Redis, and calls the OpenAI Responses API with a strict JSON Schema. Unknown facts remain null; inferred fields and clarification questions are returned for review. The client validates the extraction again, maps missing values to editable defaults, and keeps the local parser as a fallback. The endpoint uses `store:false`, a 12-second timeout and a 700-token output ceiling.

AI intake is not active until the deployment owner configures `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel. Lead storage additionally requires Supabase URL/service-role key, Resend API key and verified sender address. Run both SQL files in `supabase/` first. If Redis is unavailable, the function fails closed and the manual/local fallback remains available.

## Stack choice
React, TypeScript and Vite keep the interface lightweight. Vercel Functions provide a small server-side boundary without exposing provider credentials. Zod validates untrusted extraction and share payloads. Vitest covers deterministic calculations (including batch eligibility, measured cache-hit rates, cross-provider selection, routing and sequential commitment assumptions), serverless API validation, dynamic share previews and schema behavior. Lead capture uses a serverless endpoint, Supabase Postgres and Resend; public report links use a separate table containing workload data only. Report creation is limited to 20 requests per IP per day and lead submissions to 5 per IP per day. IPs are SHA-256 hashed before becoming Redis keys. Submitted lead report URLs are restricted to the deployed Meterwise host (or localhost for development) and must contain a UUID. Public links are bearer URLs and should not contain sensitive workloads. The `/api/share` endpoint emits report-specific Open Graph/Twitter metadata and points to `/api/og` for a generated SVG preview image.

## Cost, abuse and latency bounds
- Intake text: maximum 4,000 characters.
- Workloads per extraction: maximum 10.
- AI intake per-IP ceiling: 10 calls/day.
- Report creation per-IP ceiling: 20 calls/day; lead submissions: 5 calls/day.
- Global ceiling: 100 calls/day.
- Model output ceiling: 700 tokens; one provider call; 12-second timeout.
- Provider key is server-side only; no client-side Vite secret.
- Redis is mandatory for endpoint requests; no fail-open rate limiting.
- The global 100-call ceiling and bounded input/output are a conservative request budget intended to keep daily API spend well below $5 for the configured small extraction model. Verify the model's live rate card and set a lower ceiling if pricing changes. This is a token-budget guard, not provider-side billing enforcement.

## Scaling to 10,000 reports/day
Move calculations to a versioned server-side pricing catalogue; use durable report/lead storage, idempotent report creation, a queue for email, database indexes, short-lived caching, provider-price update jobs and load tests. Replace the simple Redis counters with monitored quotas and per-tenant budgets. Use object storage/CDN for generated OG images and instrument queue depth, API latency, error rate and spend.
