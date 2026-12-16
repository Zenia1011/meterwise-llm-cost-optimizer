# Automated tests

Run with `npm install && npm test`.

| File | Coverage |
|---|---|
| `src/engine.test.ts` | Baseline cost positive; optimized estimate not above baseline; zero-cache behavior; zero-batch behavior; zero-routing savings; zero committed-use savings; zero-volume handling; top-three option limit; task-fit filtering. |
| `src/validate.test.ts` | Valid workload accepted; negative volume, invalid task, unknown fields, >10 lines and non-finite values rejected; JSON parsing and malformed JSON; nullable AI extraction; ratio, confidence and task constraints. |

There are **20 automated tests** across the cost engine and structured-input schemas. The validation suite tests both complete workload objects and nullable AI extraction drafts.

These are schema/unit tests, not a live OpenAI or Upstash integration test. The serverless endpoint requires deployment secrets and durable Redis configuration; its external provider behavior must be smoke-tested after those are configured. CI runs lint, type-check, tests and production build. A green CI run does not verify external service credentials, provider pricing or real model quality.
