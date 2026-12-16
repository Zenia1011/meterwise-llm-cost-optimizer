# Architecture

## System diagram
```mermaid
flowchart TD
 U[Visitor] --> UI[React + TypeScript UI]
 UI --> LS[localStorage drafts]
 UI --> IN[Zod-validated workload state]
 IN --> CE[Deterministic cost engine]
 CE --> R[Results + savings levers]
 UI --> API[POST /api/intake]
 API --> RL[Upstash Redis daily limits]
 API --> LLM[OpenAI Responses API structured output]
 API --> VALID[Server-side response validation]
 VALID --> UI
 UI -. future .-> DB[(Supabase/Postgres reports and leads)]
 UI -. future .-> MAIL[Resend transactional email]
```

## Data flow
The React client stores draft workloads in localStorage and validates public report payloads with Zod before calculating costs. Cost arithmetic and recommendations are deterministic; no model is asked to estimate prices or savings.

The optional Vercel serverless endpoint accepts at most 4,000 characters, applies a per-IP and global daily request limit through Upstash Redis, and calls the OpenAI Responses API with a strict JSON Schema. Unknown facts remain null; inferred fields and clarification questions are returned for review. The client validates the extraction again, maps missing values to editable defaults, and keeps the local parser as a fallback. The endpoint uses `store:false`, a 12-second timeout and a 700-token output ceiling.

The endpoint is not active until the deployment owner configures `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel. If Redis is unavailable, the function fails closed and the manual/local fallback remains available.

## Stack choice
React, TypeScript and Vite keep the interface lightweight. Vercel Functions provide a small server-side boundary without exposing provider credentials. Zod validates untrusted extraction and share payloads. Vitest covers deterministic calculations and schema behavior. A production lead/report backend should use Supabase Postgres and Resend for transactional email.

## Cost, abuse and latency bounds
- Intake text: maximum 4,000 characters.
- Workloads per extraction: maximum 10.
- Per-IP ceiling: 10 calls/day.
- Global ceiling: 100 calls/day.
- Model output ceiling: 700 tokens; one provider call; 12-second timeout.
- Provider key is server-side only; no client-side Vite secret.
- Redis is mandatory for endpoint requests; no fail-open rate limiting.
- The global 100-call ceiling and bounded input/output are a conservative request budget intended to keep daily API spend well below $5 for the configured small extraction model. Verify the model's live rate card and set a lower ceiling if pricing changes. This is a token-budget guard, not provider-side billing enforcement.

## Scaling to 10,000 reports/day
Move calculations to a versioned server-side pricing catalogue; use durable report/lead storage, idempotent report creation, a queue for email, database indexes, short-lived caching, provider-price update jobs and load tests. Replace the simple Redis counters with monitored quotas and per-tenant budgets. Use object storage/CDN for generated OG images and instrument queue depth, API latency, error rate and spend.
