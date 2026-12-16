# Product metrics

**North Star: qualified savings reports generated per month.** A report is qualified when a visitor completes at least one workload line, receives an estimate based on a verified price catalogue, and has enough workload volume to be relevant to Meterline's committed-capacity offer. This is more useful than daily active users because the tool is intended for occasional, high-intent use rather than daily engagement. Until the catalogue is fully validated and backend qualification exists, treat this as a proposed metric, not a measured KPI.

## Three input metrics
1. **Workload completion rate:** visitors who finish a valid workload divided by visitors who start. Segment by device and whether the visitor uses manual entry or the text intake.
2. **Share/save intent rate:** completed reports where a user copies a share URL or voluntarily requests an email save. Separate copy-link clicks from successful server-side saves; the current build supports server-side report creation when Supabase is configured.
3. **Qualified report rate:** completed reports whose estimated spend and workload volume meet a sales-defined qualification threshold. Define that threshold with Meterline sales before instrumenting it.

## First instrumentation
Instrument page view, workload started, line added/removed, intake draft generated, validation failure, calculation completed, report shared, lead form submitted, email delivered, call CTA clicked, and server-side extraction cost/error when an LLM endpoint exists. Avoid logging raw prompts, email addresses or company names in analytics. Use consent-aware analytics, a documented retention policy, and an event schema version. Record catalogue version and pricing checked-at date with each report so estimates can be reproduced.

## Direction-change thresholds
If fewer than 15% of visitors who start a workload complete a report after 200 qualified visits, conduct usability interviews before adding features. If reports are completed but fewer than 2% produce a qualified lead after 100 reports, revisit the target segment and sales CTA. If more than 5% of completed reports contain a pricing/model mismatch found during spot checks, pause acquisition and prioritise catalogue accuracy. These are proposed decision thresholds, not observed results. Review them after the first 30 days of real traffic and revise them using actual funnel data.
