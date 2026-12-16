# Production deployment checklist

This checklist activates optional serverless services. The static calculator remains usable without them. Never commit secrets or paste them into GitHub issues, source files or this repository.

## 1. Create Supabase storage
1. Create a Supabase project.
2. Open SQL Editor and run supabase/meterwise_reports.sql and supabase/meterwise_leads.sql.
3. In Project Settings → API, copy the project URL and service_role key. Keep the service-role key private; it belongs only in Vercel server-side environment variables.
4. Confirm public.meterwise_reports and public.meterwise_leads exist. Keep RLS enabled and do not add anonymous/authenticated policies.

## 2. Create Upstash Redis
1. Create an Upstash Redis database.
2. Copy its REST URL and REST token. Do not expose either value in a VITE_ variable.
3. Redis is required for intake, report creation and lead submission rate limits. These endpoints fail closed if Redis is unavailable.

## 3. Configure Resend
1. Create a Resend account and verify a sending domain you control.
2. Create an API key and choose a sender address on that verified domain.

## 4. Configure Vercel
Open the Meterwise Vercel project → Settings → Environment Variables. Add these for Production (and Preview only if you intend to test there):

| Variable | Value source | Used by |
|---|---|---|
| OPENAI_API_KEY | OpenAI API key | Plain-English intake |
| UPSTASH_REDIS_REST_URL | Upstash REST URL | Rate limiting |
| UPSTASH_REDIS_REST_TOKEN | Upstash REST token | Rate limiting |
| SUPABASE_URL | Supabase project URL | Report and lead storage |
| SUPABASE_SERVICE_ROLE_KEY | Supabase service-role key | Server-side database access |
| RESEND_API_KEY | Resend API key | Confirmation email |
| RESEND_FROM_EMAIL | Verified sender address | Confirmation email |

Save the variables and trigger a new Production deployment. Do not put secrets in client-side variables or commit them.

## 5. Smoke-test safely
Use a disposable workload with synthetic values. Do not use real customer prompts or confidential token profiles.
- [ ] Open the production app; the calculator should load without login.
- [ ] Edit a workload and reload; browser-local draft values should persist.
- [ ] Try plain-English intake with a synthetic description. Confirm extracted values are editable and unknowns are not silently treated as facts.
- [ ] Create a share link. Open it in a private browser window and confirm the sanitized workload loads.
- [ ] Inspect share HTML metadata and the /api/og?report=UUID response. Confirm no email or company data appears.
- [ ] Submit a test lead using an address you control. Confirm the lead row appears in Supabase and check Resend delivery status.
- [ ] Verify rate limits return a clear error when exceeded; confirm the manual calculator still works.
- [ ] Delete test lead/report rows from Supabase when finished, if no longer needed.

## 6. Spend and privacy guardrails
- Intake allows at most 10 calls per IP per day and 100 calls globally per day, up to 4,000 input characters, 700 output tokens and a 12-second timeout. This is a request-budget guard, not provider-side billing enforcement. Set a provider-side budget/alert in OpenAI as an additional safeguard.
- Reports are bearer links: anyone who obtains a link can view its workload data. Do not share confidential workloads.
- Lead email/company data is stored separately from public report workloads.
- Confirm sender domain, retention policy, Supabase access controls and privacy notice before inviting real users.

## 7. Assignment evidence
Capture genuine screenshots of (1) workload input, (2) results/model comparisons and savings breakdown, and (3) a sanitized share preview. Record a short screen demo showing a synthetic workload from entry through results and sharing. Do not present mocked data as customer validation or claim external integration tests passed until the smoke tests above have actually succeeded.