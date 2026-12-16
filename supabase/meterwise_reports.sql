-- Run in the Supabase SQL editor before enabling /api/reports.
create table if not exists public.meterwise_reports (
  id uuid primary key,
  workloads jsonb not null check (jsonb_typeof(workloads) = 'array'),
  created_at timestamptz not null default now()
);

alter table public.meterwise_reports enable row level security;
-- No anon/authenticated policies: public access is mediated by the serverless API.
-- Reports contain workload/model/volume data only; never store lead email/company here.
