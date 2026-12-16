# Automated tests

Run with `npm install && npm test`.

| File | Coverage |
|---|---|
| `src/engine.test.ts` | Baseline cost positive; optimized estimate not above baseline; zero-cache behavior; zero-batch behavior; zero-volume routing; repeated-input bounds; lever reconciliation/no double counting; top-three option limit. |
| `src/validate.test.ts` | Valid structured workload accepted; negative volume rejected; unsupported task enum rejected; unknown model-output fields rejected; more than ten lines rejected; non-finite numbers rejected; valid JSON parsed and schema-validated; malformed JSON fails closed. |

There are **16 automated tests** across these two files (8 cost-engine tests and 8 structured-intake validation tests).

The intake tests exercise the same strict Zod contract intended for untrusted model output, including JSON parsing failure. They do **not** constitute a live provider integration test: the application still has no server-side LLM endpoint or provider credentials. CI runs lint, type-check, tests and production build. A green CI run verifies repository checks, not external service integrations or the accuracy of provider pricing.
