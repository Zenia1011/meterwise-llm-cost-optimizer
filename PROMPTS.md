# Prompts and structured intake

## Current implementation
No LLM prompt is active in this starter. The free-text box uses a small deterministic parser and labels its result as a draft requiring review. This keeps the prototype usable without an API key but does not satisfy the required AI intake feature.

## Proposed system prompt (implement server-side)
You convert a user's description of LLM API usage into a structured draft. Extract only facts stated or strongly implied. Never invent a provider, exact model, request count, token count, cache ratio, batch eligibility, or quality requirement. If unknown, use null and add a clarification question. Return JSON only, matching the supplied schema. Include an `inferred` array identifying each inferred field and a `confidence` value. Do not calculate prices, savings, model rankings, or recommendations.

## Proposed user prompt template
Workload description:
`{{user_description}}`

Return up to 10 workload lines. Allowed task values: chat, classification, summarisation, code, rag, agentic. Allowed quality values: frontier, good, cheapest. Ratios must be between 0 and 1. Counts must be non-negative integers. Unknown values must be null rather than guessed.

## Output schema (conceptual)
```json
{
  "workloads": [{
    "provider": "string|null",
    "modelId": "string|null",
    "requests": "number|null",
    "inputTokens": "number|null",
    "outputTokens": "number|null",
    "task": "chat|classification|summarisation|code|rag|agentic|null",
    "quality": "frontier|good|cheapest|null",
    "repeated": "number|null",
    "batch": "number|null",
    "inferred": ["field names"],
    "confidence": "number from 0 to 1"
  }],
  "clarifyingQuestions": ["string"]
}
```

## Validation and failure
Validate on the server with Zod; reject unknown enums, negative counts, ratios outside 0–1, empty or oversized arrays, and malformed JSON. On timeout, provider error, invalid output or spend-cap hit, return a clear fallback state and keep manual form usable. Never pass LLM output directly to the calculator without validation and user confirmation.

## Experiments
[Record actual prompt versions, inputs that failed, output diffs, and what you changed. Do not fabricate prompt experiments.]
