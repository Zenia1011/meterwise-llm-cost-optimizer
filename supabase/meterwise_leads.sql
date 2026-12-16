-- Run in the Supabase SQL editor before enabling /api/leads.
create table if not exists public.meterwise_leads (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) <= 254),
  company text check (company is null or char_length(company) <= 120),
  role text not null check (role in ('founder','engineering','product','finance','other')),
  spend_band text not null check (spend_band in ('under-50','50-250','250-1000','1000-5000','5000-20000','over-20000','unknown')),
  report_url text,
  source text not null default 'meterwise',
  created_at timestamptz not null default now()
);

alter table public.meterwise_leads enable row level security;
-- Do not create an anon/authenticated INSERT or SELECT policy.
-- The serverless endpoint uses the service-role key; never expose it to the browser.
