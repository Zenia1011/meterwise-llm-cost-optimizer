# Model tiers by task type

**Status: provisional heuristic, not benchmark-validated.** The numeric tier field in `src/data.ts` is a coarse comparison filter. It is not a claim that models are equivalent or interchangeable. In particular, provider model families and model IDs change; validate exact SKUs and dated benchmark results before submission.

## Provisional rubric
- Tier 3 — frontier: tasks where complex reasoning, high-stakes correctness or difficult coding justify stronger models.
- Tier 2 — capable: ordinary chat, summarisation, RAG/Q&A and code assistance where an evaluation set shows acceptable quality.
- Tier 1 — economy: constrained classification/extraction and simple transformations with deterministic validation.

## Task-specific judgement to complete
For each of chat, classification/extraction, summarisation, code generation, RAG/Q&A and agentic/multi-step, add a table with exact model ID, tier, benchmark/leaderboard or provider documentation URL, date checked, and a short rationale. Useful primary/benchmark references to investigate include:
- LMSYS Chatbot Arena: https://lmarena.ai/
- Artificial Analysis: https://artificialanalysis.ai/
- SWE-bench: https://www.swebench.com/
- MTEB: https://huggingface.co/spaces/mteb/leaderboard
- Provider model cards and API documentation (link exact model docs).

Do not infer that a model's general leaderboard position guarantees performance on a particular workload. Recommend production swaps only after task-specific evals.
