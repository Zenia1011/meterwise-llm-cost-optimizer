# Landing copy

## Hero
**Headline:** Understand your LLM API spend.
**Subheadline:** Model your workloads, compare standard token prices, and estimate model-selection savings with transparent assumptions.
**Primary CTA:** Analyse my LLM spend

## Social proof
> **Mocked placeholder — not a real testimonial:** “We finally had one place to compare model costs and explain the trade-offs to the team.”
> This is illustrative copy only. Replace it with a permissioned customer quote after a real user provides one. No customer validation is claimed.

## FAQ

### Is my data stored?
Editable workload details are stored in your browser's localStorage. If the deployment has Supabase configured, choosing Share creates a server-side report containing workload, model and volume fields only. Anyone with the bearer link can view that report, so do not include confidential workload details. Lead email and company information are stored separately in a private table when lead capture is configured.

### How accurate is this?
It is an illustrative estimate, not a bill prediction. It uses the standard input/output prices in the local catalogue. It does not fully model context bands, cache writes/reads, batch, regional pricing, modalities, tools, contract terms or provider-specific eligibility. Model tiers are provisional heuristics; test candidates on your own evaluation set.

### Does this send my prompts to an AI model?
When the server-side intake is configured, your plain-English workload description is sent to the OpenAI API for structured extraction. The request is configured with `store:false`; review and correct every inferred field. If the service is unavailable or unconfigured, use the manual form.

### Can I compare multiple workloads?
Yes. Add separate lines for different models, tasks or workloads and review their individual estimates.

### Do I need to sign up?
No login is needed to use the calculator. Email save requires configured Supabase and Resend services; without them, the form reports that it is unavailable and does not claim to save your details.
