# Model tiers by task type

**Status: provisional shortlist, not benchmark-validated.** The numeric `tier` field is a product heuristic for filtering candidates. It is not a benchmark score, a guarantee of quality, or proof that models are interchangeable. A real recommendation requires a workload-specific evaluation set and dated measurements.

## Tier rubric

- **Tier 3 — frontier candidate:** shortlist for difficult reasoning, complex coding and multi-step/agentic workloads. Higher price is not proof of better task performance.
- **Tier 2 — capable candidate:** shortlist for general chat, summarisation, RAG and routine code tasks after an acceptance test.
- **Tier 1 — economy candidate:** shortlist for constrained classification, extraction and simple transformations with deterministic validation and a human-reviewed error budget.

## Task-specific shortlist (heuristic)

| Task | Tier 3 candidates | Tier 2 candidates | Tier 1 candidates | Required validation |
|---|---|---|---|---|
| Chat | GPT-5.6 Sol; Claude Opus 5.5; Gemini 3.6 Flash; Mistral Large 4 | GPT-5.6 Terra; Claude Sonnet 5.5; Gemini 3.5 Flash; Mistral Small 4; GPT-OSS 120B on Groq | GPT-5.6 Luna; DeepSeek V4.1 Flash; Gemini Flash-Lite; Ministral 3 3B; GPT-OSS 20B on Groq | Pairwise preference and factuality on representative prompts; latency and refusal checks |
| Classification / extraction | GPT-5.6 Sol; Claude Sonnet 5.5; Gemini 3.6 Flash; Mistral Large 4 | GPT-5.6 Terra; DeepSeek V4 Pro; Claude Haiku 5.5; Mistral Small 4; Gemini 3.5 Flash | GPT-5.6 Luna; Gemini Flash-Lite; Ministral 3 3B; GPT-OSS 20B on Groq; DeepSeek V4.1 Flash | Precision, recall, exact schema validity, abstention and false-positive cost |
| Summarisation | GPT-5.6 Sol; Claude Opus 5.5; Gemini 3.6 Flash | GPT-5.6 Terra; Claude Sonnet 5.5; Gemini 3.5 Flash; Mistral Small 4 | Gemini Flash-Lite; Ministral 3 3B; DeepSeek V4.1 Flash; GPT-OSS 20B on Groq | Coverage, factual consistency, citation/attribution preservation and length |
| Code generation | GPT-5.6 Sol; Claude Opus 5.5; Claude Sonnet 5.5; Gemini 3.6 Flash; Mistral Large 4 | GPT-5.6 Terra; GPT-OSS 120B on Groq; Mistral Small 4 | No default tier-1 recommendation | Run unit/integration tests and a task-specific coding benchmark; security review |
| RAG / Q&A | GPT-5.6 Sol; Claude Opus 5.5; Gemini 3.6 Flash | GPT-5.6 Terra; Claude Sonnet 5.5; Gemini 3.5 Flash; Mistral Small 4 | Gemini Flash-Lite; Ministral 3 3B; DeepSeek V4.1 Flash; GPT-OSS 20B on Groq | Answer correctness against source, citation precision/recall, groundedness and abstention |
| Agentic / multi-step | Claude Opus 5.5; GPT-5.6 Sol; Gemini 3.6 Flash; Mistral Large 4 | Claude Sonnet 5.5; GPT-5.6 Terra; GPT-OSS 120B on Groq | No default tier-1 recommendation | End-to-end task success, tool-call correctness, retries, recovery, latency and total run cost |

**Important:** these candidate groupings are initial product hypotheses informed by model positioning and capability documentation, not comparative test results. Models shown in the same tier have not been proven equivalent. The app now uses a provisional task-specific tier map derived from this shortlist. A model without a listed tier for a task is excluded from recommendations for that task. These assignments remain hypotheses, not benchmark results.

## Primary references to use when building an evaluation

- OpenAI model and pricing documentation: https://developers.openai.com/api/docs/pricing
- Anthropic model overview and pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Google Gemini model/pricing documentation: https://ai.google.dev/gemini-api/docs/pricing
- Mistral model catalogue and lifecycle: https://docs.mistral.ai/models and https://docs.mistral.ai/inference/model-lifecycle
- Groq supported models: https://console.groq.com/docs/models
- LMSYS Chatbot Arena: https://lmarena.ai/
- Artificial Analysis: https://artificialanalysis.ai/
- SWE-bench (software engineering tasks): https://www.swebench.com/
- MTEB (embedding tasks; not a general chat quality ranking): https://huggingface.co/spaces/mteb/leaderboard

A general leaderboard does not establish performance for this app's task mix. Record the exact benchmark version, model/API identifier, date, prompting setup, sample size and metric before turning a candidate hypothesis into a production tier.

## Promotion rule

Before changing a model's tier, run the same frozen task set across candidate models. Record task success/quality, latency, token usage and total cost. Set a minimum quality threshold first; among models that pass it, compare cost. If no reproducible evaluation exists, retain the provisional label and do not claim quality-equivalent savings.
