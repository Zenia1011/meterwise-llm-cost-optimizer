# Architecture

## System diagram
```mermaid
flowchart TD
 U[Visitor] --> UI[React + TypeScript UI]
 UI --> LS[localStorage draft persistence]
 UI --> IN[Validated workload object]
 IN --> CE[Deterministic cost engine]
 CE --> R[Results + lever breakdown]
 R --> SH[Prototype share URL]
 UI -. future .-> API[Serverless API]
 API -. future .-> LLM[Structured-output LLM]
 API -. future .-> DB[(Supabase/Postgres)]
 API -. future .-> MAIL[Resend]
```

## Data flow
The current prototype captures workload lines in React state, persists them in localStorage, validates share payloads with Zod, then calls a pure deterministic TypeScript cost engine. The free-text box uses a deliberately limited local parser and asks users to review its draft; it is not a model call. The production design should send bounded free text to a serverless endpoint, request JSON matching the Zod schema, validate on the server and return inferred fields with confidence/source annotations for user review before calculation.

## Stack choice
React, TypeScript and Vite keep the prototype small and quick to deploy as static assets. Zod validates untrusted structured data. Vitest tests pure calculation and schema behavior. A production backend should use Supabase Postgres for reports/leads, a serverless function for LLM calls, and Resend for transactional email.

## Cost and latency bounds (production plan)
Enforce a 4,000-character intake limit, 10 workload lines, per-IP rate limiting, request timeout, one extraction call per user action, JSON schema validation, and a hard daily LLM spend ceiling below $5. Keep the provider key server-side. Reject calls once the cap is reached and show manual entry instead. Cache no personal intake by default.

## Scaling to 10,000 reports/day
Move calculations to a versioned server-side pricing catalogue; use a queue for email; add idempotent report creation, database indexes, short-lived caching, abuse monitoring, provider-price update jobs and load tests. Use object storage/CDN for generated OG images and instrument queue depth, API latency, error rate and spend.
