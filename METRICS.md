# Product metrics

**North Star: qualified savings reports generated per month.** A report is qualified when a visitor completes at least one workload line, receives an estimate based on a verified price catalogue, and has enough workload volume to be relevant to Meterline's committed-capacity offer. This is more useful than daily active users because the tool is intended for occasional, high-intent use.

## Three input metrics
1. Workload completion rate: visitors who finish a valid workload divided by visitors who start.
2. Share/save intent rate: completed reports where a user copies a share URL or voluntarily requests an email save.
3. Qualified report rate: completed reports whose estimated spend/savings and workload volume meet a sales-defined qualification threshold.

## First instrumentation
Instrument page view, workload started, line added/removed, intake draft generated, validation failure, calculation completed, report shared, lead form submitted, email delivered, call CTA clicked, and server-side extraction cost/error. Avoid logging raw prompts, email addresses or company names in analytics. Use a consent-aware analytics setup and retention policy.

## Direction-change threshold
If fewer than 15% of visitors who start a workload complete a report after 200 qualified visits, conduct usability interviews before adding features. If reports are completed but fewer than 2% produce a qualified lead after 100 reports, revisit the target segment and the sales CTA. These are proposed decision thresholds, not observed results.
