# Automated tests

Run with `npm install && npm test`.

| File | Coverage |
|---|---|
| `src/engine.test.ts` | Baseline cost positive; optimized estimate not above baseline; zero-cache behavior; eligible-share batch discount and unsupported-model batch exclusion; measured Groq, DeepSeek and Mistral cache-hit discounts and no-hit behavior; cross-provider and same-provider alternative selection; quality-validated routing share savings; higher-cost quality-tier upgrade handling; sequential 20% commitment scenario; zero-volume handling; top-three option limit; task-fit filtering. |
| `api/api.test.js` | Rejects invalid report payloads, verifies saved report fields are whitelisted, checks unconfigured lead capture fails closed, rejects external report URLs and unsafe schemes, verifies share-report retrieval returns workload-only data, checks request-size limits, and tests dynamic report Open Graph HTML/SVG output. |
| `src/validate.test.ts` | Valid workload accepted; negative volume, invalid task, unknown fields, >10 lines and non-finite values rejected; JSON parsing and malformed JSON; nullable AI extraction; ratio, confidence and task constraints. |

There are **47 automated tests** across the cost engine (including task-specific tier filtering), structured-input schemas and serverless API validation (payload-size and share-link checks)/privacy checks. The validation suite tests both complete workload objects and nullable AI extraction drafts. The current GitHub Actions run also verifies ESLint, TypeScript and the Vite production build.

The serverless tests mock Redis, Supabase and Resend responses; they are not live OpenAI, Upstash, Supabase or Resend integration tests. The serverless endpoint requires deployment secrets and durable Redis configuration; its external provider behavior must be smoke-tested after those are configured. CI runs lint, type-check, tests and production build. A green CI run does not verify external service credentials, provider pricing or real model quality.
