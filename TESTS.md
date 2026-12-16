# Automated tests

Run with `npm install && npm test`.

| File | Coverage |
|---|---|
| `src/engine.test.ts` | Baseline cost positive; optimized estimate not above baseline; zero-cache behavior; zero-batch behavior; zero-volume routing; repeated input bounds; lever reconciliation/no double counting; top-three option limit. |
| `src/validate.test.ts` | Valid structured workload accepted; negative volume rejected; unsupported task enum rejected. |

There are 11 assertions/tests across these two files. The LLM-output tests currently validate the shared Zod schema with representative structured input; a real provider response integration test must be added when the server endpoint exists. CI also runs lint, type-check and tests; resolve any toolchain warnings/errors before relying on a green check.
